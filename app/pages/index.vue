<template>
  <div>
    <FeedFilter
      :active-tab="activeTab"
      :active-category="activeCategory"
      @tab-change="setTab"
      @category-change="setCategory"
    />

    <!-- Loading skeleton (initial load only) -->
    <div v-if="loading && items.length === 0" class="space-y-3">
      <div
        v-for="n in 6"
        :key="n"
        class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 animate-pulse"
      >
        <div class="flex gap-2 mb-3">
          <div class="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded-full" />
          <div class="h-4 w-10 bg-gray-200 dark:bg-gray-700 rounded-full" />
          <div class="h-4 w-14 bg-gray-100 dark:bg-gray-800 rounded-full" />
        </div>
        <div class="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded-full mb-2" />
        <div class="h-4 w-3/4 bg-gray-200 dark:bg-gray-700 rounded-full mb-3" />
        <div class="h-3 w-full bg-gray-100 dark:bg-gray-800 rounded-full mb-1.5" />
        <div class="h-3 w-5/6 bg-gray-100 dark:bg-gray-800 rounded-full" />
      </div>
    </div>

    <!-- Error state -->
    <div v-else-if="error && items.length === 0" class="text-center py-16">
      <p class="text-5xl mb-4">📡</p>
      <p class="text-gray-600 dark:text-gray-400 font-medium mb-1">Couldn't reach news sources</p>
      <p class="text-sm text-gray-400 dark:text-gray-500 mb-5">{{ error }}</p>
      <button
        @click="refresh"
        class="px-5 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-xl transition-colors duration-150"
      >
        Try Again
      </button>
    </div>

    <!-- Empty state -->
    <div v-else-if="!loading && items.length === 0" class="text-center py-16">
      <p class="text-5xl mb-4">🔍</p>
      <p class="text-gray-500 dark:text-gray-400">No news found for this filter.</p>
    </div>

    <!-- News feed -->
    <div v-else class="space-y-3">
      <TransitionGroup name="fade" tag="div" class="space-y-3">
        <NewsCard
          v-for="item in items"
          :key="item.id"
          :item="item"
        />
      </TransitionGroup>

      <!-- Load more / end of feed -->
      <div class="pt-3 pb-10 text-center">
        <button
          v-if="meta.hasMore"
          @click="loadMore"
          :disabled="loading"
          class="px-6 py-2.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 shadow-sm"
        >
          <span v-if="loading">Loading...</span>
          <span v-else>Load more</span>
        </button>
        <p v-else-if="items.length > 0" class="text-xs text-gray-400 dark:text-gray-600">
          You've reached the end &middot; {{ items.length }} articles
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { items, meta, loading, error, activeTab, activeCategory, refresh, loadMore, setTab, setCategory } = useNews()

useHead({
  title: 'FiNews – Financial News',
  meta: [
    {
      name: 'description',
      content: 'Real-time financial news from Indonesia and the US — Kontan, CNBC Indonesia, Reuters, Yahoo Finance, and more.',
    },
  ],
})
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.fade-enter-from {
  opacity: 0;
  transform: translateY(6px);
}
.fade-leave-to {
  opacity: 0;
}
</style>
