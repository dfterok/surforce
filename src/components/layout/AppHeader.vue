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
    <div class="max-w-7xl mx-auto px-4 flex items-center justify-between py-3">
      <div class="flex items-center gap-4 sm:gap-6">
        <router-link to="/" class="shrink-0">
          <h1 class="text-lg sm:text-xl font-bold text-gray-800">Surforce</h1>
          <p class="text-xs text-gray-500 hidden sm:block">{{ t('app.subtitle') }}</p>
        </router-link>
        <nav class="flex gap-1">
          <router-link
            to="/"
            class="px-2 sm:px-3 py-1.5 text-xs sm:text-sm rounded-lg transition-colors"
            :class="route.path === '/' ? 'bg-blue-100 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-100'"
          >
            {{ t('nav.calculator') }}
          </router-link>
          <router-link
            to="/scm"
            class="px-2 sm:px-3 py-1.5 text-xs sm:text-sm rounded-lg transition-colors"
            :class="route.path === '/scm' ? 'bg-blue-100 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-100'"
          >
            {{ t('nav.scm') }}
          </router-link>
          <router-link
            to="/fitting"
            class="px-2 sm:px-3 py-1.5 text-xs sm:text-sm rounded-lg transition-colors"
            :class="route.path === '/fitting' ? 'bg-blue-100 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-100'"
          >
            {{ t('nav.fitting') }}
          </router-link>
        </nav>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-xs text-amber-600 font-medium">测试中 (under testing...)</span>
        <a
          href="https://github.com/dfterok/surforce"
          target="_blank"
          rel="noopener noreferrer"
          class="p-1.5 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded transition-colors"
          title="GitHub"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
          </svg>
        </a>
        <button
          @click="toggleLang"
          class="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-100 transition-colors"
        >
          {{ locale === 'zh-CN' ? 'EN' : '中文' }}
        </button>
      </div>
    </div>
  </header>
</template>
