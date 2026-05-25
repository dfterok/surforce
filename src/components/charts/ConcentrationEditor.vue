<script setup lang="ts">
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useChartStore } from '../../stores/chart'

const { t } = useI18n()
const chartStore = useChartStore()
const inputText = ref(chartStore.concentrations.join(', '))

watch(inputText, (val) => {
  chartStore.setConcentrations(val)
})

function removeConc(idx: number) {
  const updated = [...chartStore.concentrations]
  updated.splice(idx, 1)
  chartStore.concentrations = updated
  inputText.value = updated.join(', ')
}
</script>

<template>
  <div class="space-y-2">
    <label class="text-xs text-gray-600">
      {{ t('chart.concentrations') }}
    </label>
    <input
      v-model="inputText"
      type="text"
      placeholder="e.g. 1e-4, 1e-3, 0.01, 0.1"
      class="w-full border rounded px-2 py-1 text-xs"
    />
    <div v-if="chartStore.concentrations.length" class="flex flex-wrap gap-1.5">
      <span
        v-for="(c, i) in chartStore.concentrations"
        :key="i"
        class="inline-flex items-center gap-1 bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full"
      >
        {{ c }}
        <button @click="removeConc(i)" class="hover:text-red-500">&times;</button>
      </span>
    </div>
  </div>
</template>
