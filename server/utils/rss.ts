import { XMLParser } from 'fast-xml-parser'

export interface RssItem {
  title: string
  link: string
  description: string
  pubDate: string
  source: string
  country: 'ID' | 'US'
  category: string
}

interface RssFeedConfig {
  url: string
  source: string
  country: 'ID' | 'US'
}

export const RSS_FEEDS: RssFeedConfig[] = [
  // Indonesian
  { url: 'https://www.kontan.co.id/rss/news.rss',                                           source: 'Kontan',           country: 'ID' },
  { url: 'https://www.cnbcindonesia.com/rss',                                                source: 'CNBC Indonesia',   country: 'ID' },
  { url: 'https://finance.detik.com/indeks.rss',                                             source: 'Detik Finance',    country: 'ID' },
  { url: 'https://ekonomi.bisnis.com/rss',                                                   source: 'Bisnis Indonesia', country: 'ID' },
  // US
  { url: 'https://feeds.reuters.com/reuters/businessNews',                                   source: 'Reuters',          country: 'US' },
  { url: 'https://finance.yahoo.com/rss/topstories',                                         source: 'Yahoo Finance',    country: 'US' },
  { url: 'https://feeds.content.dowjones.io/public/rss/mw_realtimeheadlines',               source: 'MarketWatch',      country: 'US' },
  { url: 'https://www.cnbc.com/id/100003114/device/rss/rss.html',                           source: 'CNBC',             country: 'US' },
]

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  Crypto:  ['bitcoin', 'crypto', 'blockchain', 'ethereum', 'btc', 'eth', 'kripto', 'defi', 'nft', 'web3', 'altcoin'],
  Economy: ['gdp', 'inflasi', 'inflation', 'interest rate', 'fed ', 'federal reserve', 'bi rate',
            'ekonomi', 'recession', 'pertumbuhan', 'pdb', 'monetary', 'fiscal'],
  Banking: ['bank', 'perbankan', 'ojk', 'kredit', 'loan', 'fintech', 'lending', 'deposit',
            'bri', 'bca', 'mandiri', 'bni', 'mortgage'],
  Tech:    ['teknologi', 'startup', 'ipo', ' ai ', 'artificial intelligence', 'digital',
            'e-commerce', 'tokopedia', 'gojek', 'grab', 'software', 'silicon valley'],
  Markets: ['stock', 'saham', 'ihsg', 'dow', 's&p', 'nasdaq', 'bursa', 'indeks', 'market',
            'equity', 'bond', 'yield', 'commodity', 'komoditas', 'oil', 'emas', 'gold', 'forex'],
}

export function classifyCategory(text: string): string {
  const lower = text.toLowerCase()
  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some(kw => lower.includes(kw))) return cat
  }
  return 'Markets'
}

function cleanText(text: string | undefined): string {
  if (!text) return ''
  return text
    .replace(/<!\[CDATA\[(.*?)]]>/gs, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#\d+;/g, '')
    .trim()
}

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  cdataPropName: '__cdata',
  allowBooleanAttributes: true,
})

async function fetchOneFeed(feed: RssFeedConfig): Promise<RssItem[]> {
  const res = await fetch(feed.url, {
    headers: { 'User-Agent': 'FiNews/1.0' },
    signal: AbortSignal.timeout(7000),
  })
  if (!res.ok) return []

  const xml = await res.text()
  const parsed = parser.parse(xml)
  const channel = parsed?.rss?.channel ?? parsed?.feed
  if (!channel) return []

  const rawItems: any[] = Array.isArray(channel.item)
    ? channel.item
    : channel.item
    ? [channel.item]
    : []

  return rawItems.slice(0, 20).map((item): RssItem => {
    const title = cleanText(item.title?.__cdata ?? item.title ?? '')
    const description = cleanText(
      item.description?.__cdata ??
      item.description ??
      item['content:encoded']?.__cdata ??
      item['content:encoded'] ??
      ''
    )
    const rawLink = item.link ?? item.guid ?? ''
    const link = typeof rawLink === 'string' ? rawLink : (rawLink?.['#text'] ?? rawLink?.['__cdata'] ?? '')
    const pubDate = item.pubDate ?? item.published ?? item.updated ?? new Date().toISOString()

    return {
      title,
      link,
      description: description.slice(0, 350),
      pubDate,
      source: feed.source,
      country: feed.country,
      category: classifyCategory(`${title} ${description}`),
    }
  })
}

export async function fetchAllRssFeeds(filterCountry?: 'ID' | 'US'): Promise<RssItem[]> {
  const feeds = filterCountry
    ? RSS_FEEDS.filter(f => f.country === filterCountry)
    : RSS_FEEDS

  const results = await Promise.allSettled(feeds.map(fetchOneFeed))
  const items: RssItem[] = []

  for (const result of results) {
    if (result.status === 'fulfilled') {
      items.push(...result.value)
    } else {
      console.warn('[FiNews RSS] Feed failed:', result.reason?.message ?? result.reason)
    }
  }
  return items
}
