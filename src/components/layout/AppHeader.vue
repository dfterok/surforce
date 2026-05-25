<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

const { t, locale } = useI18n()
const route = useRoute()

function toggleLang() {
  locale.value = locale.value === 'zh-CN' ? 'en' : 'zh-CN'
  localStorage.setItem('surforce-locale', locale.value)
}
</script>

<template>
  <header class="bg-white border-b border-gray-200 shadow-sm">
    <div class="max-w-7xl mx-auto px-4 flex items-center justify-between">
      <div class="flex items-center gap-6 py-3">
        <router-link to="/" class="shrink-0">
          <h1 class="text-xl font-bold text-gray-800">Surforce</h1>
          <p class="text-xs text-gray-500">{{ t('app.subtitle') }}</p>
        </router-link>
        <nav class="flex gap-1">
          <router-link
            to="/"
            class="px-3 py-1.5 text-sm rounded-lg transition-colors"
            :class="route.path === '/' ? 'bg-blue-100 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-100'"
          >
            {{ t('nav.calculator') }}
          </router-link>
          <router-link
            to="/scm"
            class="px-3 py-1.5 text-sm rounded-lg transition-colors"
            :class="route.path === '/scm' ? 'bg-blue-100 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-100'"
          >
            {{ t('nav.scm') }}
          </router-link>
          <router-link
            to="/fitting"
            class="px-3 py-1.5 text-sm rounded-lg transition-colors"
            :class="route.path === '/fitting' ? 'bg-blue-100 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-100'"
          >
            {{ t('nav.fitting') }}
          </router-link>
        </nav>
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
