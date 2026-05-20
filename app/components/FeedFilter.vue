<template>
  <div class="space-y-3 mb-5">
    <!-- Country / tab filter -->
    <div class="flex gap-2">
      <button
        v-for="t in tabs"
        :key="t.value"
        @click="emit('tab-change', t.value)"
        :class="[
          'px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-150',
          activeTab === t.value
            ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 shadow-sm'
            : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
        ]"
      >
        {{ t.label }}
      </button>
    </div>

    <!-- Category chips -->
    <div class="flex gap-2 flex-wrap">
      <button
        v-for="cat in categories"
        :key="cat.value"
        @click="emit('category-change', activeCategory === cat.value ? '' : cat.value)"
        :class="[
          'px-3 py-1 rounded-full text-xs font-medium transition-all duration-150',
          activeCategory === cat.value
            ? cat.activeClass
            : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
        ]"
      >
        {{ cat.icon }} {{ cat.label }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  activeTab: string
  activeCategory: string
}>()

const emit = defineEmits<{
  (e: 'tab-change', value: string): void
  (e: 'category-change', value: string): void
}>()

const tabs = [
  { value: 'all', label: '🌐 All' },
  { value: 'id',  label: '🇮🇩 Indonesia' },
  { value: 'us',  label: '🇺🇸 US' },
]

const categories = [
  { value: 'Markets',  label: 'Markets',  icon: '📈', activeClass: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300' },
  { value: 'Crypto',   label: 'Crypto',   icon: '₿',  activeClass: 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300' },
  { value: 'Economy',  label: 'Economy',  icon: '🏦', activeClass: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300' },
  { value: 'Banking',  label: 'Banking',  icon: '💳', activeClass: 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300' },
  { value: 'Tech',     label: 'Tech',     icon: '💡', activeClass: 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300' },
]
</script>
