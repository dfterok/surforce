<script setup lang="ts">
import { useI18n } from 'vue-i18n'
const { t, locale } = useI18n()

function toggleLang() {
  locale.value = locale.value === 'zh-CN' ? 'en' : 'zh-CN'
}
</script>

<template>
  <header class="bg-white border-b border-gray-200 shadow-sm">
    <div class="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
      <div>
        <h1 class="text-xl font-bold text-gray-800">
          Surforce
        </h1>
        <p class="text-xs text-gray-500">
          {{ t('app.subtitle') }}
        </p>
      </div>
      <button
        @click="toggleLang"
        class="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-100 transition-colors"
      >
        {{ locale === 'zh-CN' ? 'EN' : '中文' }}
      </button>
    </div>
  </header>
</template>
