import { defineEventHandler, getQuery } from 'h3'
import { fetchAllRssFeeds, classifyCategory } from '../utils/rss'

export interface NewsItem {
  id: string
  title: string
  url: string
  summary: string
  publishedAt: string
  source: string
  country: 'ID' | 'US'
  category: string
}

async function fetchNewsApi(apiKey: string, country: 'ID' | 'US'): Promise<NewsItem[]> {
  if (!apiKey) return []

  const endpoint = country === 'US'
    ? `https://newsapi.org/v2/top-headlines?sources=reuters,cnbc,associated-press,the-verge&pageSize=20&apiKey=${apiKey}`
    : `https://newsapi.org/v2/everything?q=keuangan+Indonesia&language=id&sortBy=publishedAt&pageSize=10&apiKey=${apiKey}`

  try {
    const res = await fetch(endpoint, {
      headers: { 'User-Agent': 'FiNews/1.0' },
      signal: AbortSignal.timeout(8000),
    })

    if (res.status === 429) {
      console.warn('[FiNews] NewsAPI rate limit hit')
      return []
    }
    if (!res.ok) return []

    const data = await res.json() as { articles?: any[], status: string }
    if (data.status !== 'ok' || !data.articles) return []

    return data.articles
      .filter((a: any) => a.title && a.title !== '[Removed]')
      .map((a: any): NewsItem => ({
        id: `newsapi-${country}-${Buffer.from(a.url ?? a.title ?? Math.random().toString()).toString('base64').slice(0, 16)}`,
        title: a.title ?? '',
        url: a.url ?? '',
        summary: (a.description ?? '').slice(0, 350),
        publishedAt: a.publishedAt ?? new Date().toISOString(),
        source: a.source?.name ?? (country === 'US' ? 'NewsAPI' : 'NewsAPI ID'),
        country,
        category: classifyCategory(`${a.title} ${a.description ?? ''}`),
      }))
  } catch (err: any) {
    console.warn('[FiNews] NewsAPI fetch failed:', err?.message)
    return []
  }
}

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const tab = (query.tab as string) ?? 'all'
  const category = (query.category as string) ?? ''
  const page = Math.max(1, parseInt((query.page as string) ?? '1', 10))
  const pageSize = 20

  const config = useRuntimeConfig(event)
  const apiKey = config.newsApiKey as string

  const fetchId = tab === 'all' || tab === 'id'
  const fetchUs = tab === 'all' || tab === 'us'

  const [rssItems, newsApiId, newsApiUs] = await Promise.all([
    fetchAllRssFeeds(tab === 'id' ? 'ID' : tab === 'us' ? 'US' : undefined),
    fetchId ? fetchNewsApi(apiKey, 'ID') : Promise.resolve([]),
    fetchUs ? fetchNewsApi(apiKey, 'US') : Promise.resolve([]),
  ])

  const rssNormalized: NewsItem[] = rssItems.map(item => ({
    id: `rss-${item.source}-${Buffer.from(item.link || item.title).toString('base64').slice(0, 16)}`,
    title: item.title,
    url: item.link,
    summary: item.description,
    publishedAt: (() => {
      try { return new Date(item.pubDate).toISOString() } catch { return new Date().toISOString() }
    })(),
    source: item.source,
    country: item.country,
    category: item.category,
  }))

  let merged = [...rssNormalized, ...newsApiId, ...newsApiUs]

  // Deduplicate by normalized title prefix
  const seen = new Set<string>()
  merged = merged.filter(item => {
    const key = item.title.toLowerCase().replace(/[^a-z0-9À-ɏ]/g, '').slice(0, 50)
    if (!key || seen.has(key)) return false
    seen.add(key)
    return true
  })

  // Filter by category
  if (category) {
    merged = merged.filter(item => item.category === category)
  }

  // Sort by date descending
  merged.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())

  const total = merged.length
  const start = (page - 1) * pageSize
  const items = merged.slice(start, start + pageSize)
  const hasMore = start + pageSize < total

  return {
    items,
    meta: { page, pageSize, total, hasMore },
  }
})
