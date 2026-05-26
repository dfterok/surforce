<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import ScmFittingPanel from '../components/fitting/ScmFittingPanel.vue'
import TheoryReference from '../components/TheoryReference.vue'

const { t } = useI18n()
</script>

<template>
  <div class="max-w-5xl mx-auto">
    <h1 class="text-2xl font-bold text-gray-800 mb-1">{{ t('fitting.title') }}</h1>
    <p class="text-gray-500 text-sm mb-6">{{ t('fitting.subtitle') }}</p>

    <ScmFittingPanel />

    <TheoryReference />
  </div>
</template>
