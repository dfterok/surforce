<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePhStore } from '../../stores/ph'
import { exportScmToXlsx, exportScmToCsv } from '../../composables/useExport'

const { t } = useI18n()
const phStore = usePhStore()
</script>

<template>
  <div v-if="phStore.scmResults.length" class="flex gap-2 mt-3">
    <button
      @click="exportScmToXlsx(phStore.scmResults)"
      class="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs rounded-lg transition-colors"
    >
      {{ t('batch.exportXlsx') }}
    </button>
    <button
      @click="exportScmToCsv(phStore.scmResults)"
      class="px-3 py-1.5 border border-gray-300 text-gray-600 hover:bg-gray-100 text-xs rounded-lg transition-colors"
    >
      {{ t('batch.exportCsv') }}
    </button>
  </div>
</template>
