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

interface NewsMeta {
  page: number
  pageSize: number
  total: number
  hasMore: boolean
}

interface NewsResponse {
  items: NewsItem[]
  meta: NewsMeta
}

export function useNews() {
  const items = ref<NewsItem[]>([])
  const meta = ref<NewsMeta>({ page: 1, pageSize: 20, total: 0, hasMore: false })
  const loading = ref(false)
  const error = ref<string | null>(null)

  const activeTab = ref('all')
  const activeCategory = ref('')
  const currentPage = ref(1)

  async function fetchPage(page: number, replace = false) {
    loading.value = true
    error.value = null
    try {
      const params = new URLSearchParams({
        tab: activeTab.value,
        page: String(page),
        ...(activeCategory.value ? { category: activeCategory.value } : {}),
      })

      const data = await $fetch<NewsResponse>(`/api/news?${params}`)

      if (replace) {
        items.value = data.items
      } else {
        items.value = [...items.value, ...data.items]
      }
      meta.value = data.meta
      currentPage.value = page
    } catch (e: any) {
      error.value = e?.data?.message ?? 'Failed to load news. Please try again.'
    } finally {
      loading.value = false
    }
  }

  function refresh() {
    currentPage.value = 1
    fetchPage(1, true)
  }

  function loadMore() {
    if (!meta.value.hasMore || loading.value) return
    fetchPage(currentPage.value + 1, false)
  }

  function setTab(tab: string) {
    activeTab.value = tab
    refresh()
  }

  function setCategory(category: string) {
    activeCategory.value = category
    refresh()
  }

  onMounted(() => refresh())

  return {
    items: readonly(items),
    meta: readonly(meta),
    loading: readonly(loading),
    error: readonly(error),
    activeTab,
    activeCategory,
    refresh,
    loadMore,
    setTab,
    setCategory,
  }
}
