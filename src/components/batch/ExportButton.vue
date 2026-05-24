<script setup lang="ts">
import { useBatchStore } from '../../stores/batch'
import { exportToXlsx, exportToCsv } from '../../composables/useExport'

const batchStore = useBatchStore()
</script>

<template>
  <div v-if="batchStore.results.length" class="flex gap-2 mt-3">
    <button
      @click="exportToXlsx(batchStore.results)"
      class="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs rounded-lg transition-colors"
    >
      导出 XLSX
    </button>
    <button
      @click="exportToCsv(batchStore.results)"
      class="px-3 py-1.5 border border-gray-300 text-gray-600 hover:bg-gray-100 text-xs rounded-lg transition-colors"
    >
      导出 CSV
    </button>
    <button
      @click="batchStore.clearResults()"
      class="px-3 py-1.5 border border-red-300 text-red-600 hover:bg-red-50 text-xs rounded-lg transition-colors"
    >
      清空
    </button>
  </div>
</template>
