<template>
  <article
    class="group bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-md transition-all duration-200 animate-slide-up"
  >
    <!-- Top row: source + badges | time -->
    <div class="flex items-center justify-between mb-2 gap-2">
      <div class="flex items-center gap-1.5 min-w-0 flex-wrap">
        <span class="text-xs font-semibold text-gray-500 dark:text-gray-400 truncate max-w-[120px]">
          {{ item.source }}
        </span>
        <span
          :class="[
            'flex-shrink-0 px-1.5 py-0.5 rounded-md text-xs font-bold',
            item.country === 'ID'
              ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
              : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
          ]"
        >
          {{ item.country === 'ID' ? '🇮🇩 ID' : '🇺🇸 US' }}
        </span>
        <span class="flex-shrink-0 px-1.5 py-0.5 rounded-md text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
          {{ categoryIcon }} {{ item.category }}
        </span>
      </div>
      <span class="flex-shrink-0 text-xs text-gray-400 dark:text-gray-500">
        {{ timeAgo }}
      </span>
    </div>

    <!-- Headline -->
    <a
      :href="item.url"
      target="_blank"
      rel="noopener noreferrer"
      class="block"
    >
      <h2 class="text-sm font-semibold text-gray-900 dark:text-white leading-snug line-clamp-2 mb-1.5 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-150">
        {{ item.title }}
      </h2>
    </a>

    <!-- Summary -->
    <p v-if="item.summary" class="text-xs text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-2">
      {{ item.summary }}
    </p>
  </article>
</template>

<script setup lang="ts">
import type { NewsItem } from '../composables/useNews'

const props = defineProps<{ item: NewsItem }>()

const CATEGORY_ICONS: Record<string, string> = {
  Markets: '📈',
  Crypto:  '₿',
  Economy: '🏦',
  Banking: '💳',
  Tech:    '💡',
}

const categoryIcon = computed(() => CATEGORY_ICONS[props.item.category] ?? '📰')

const timeAgo = computed(() => {
  const now = Date.now()
  const pub = new Date(props.item.publishedAt).getTime()
  const diff = Math.max(0, now - pub)
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
})
</script>
