<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useParametersStore } from '../stores/parameters'
import { useCalculator } from '../composables/useCalculator'
import ParameterPanel from '../components/input/ParameterPanel.vue'
import SingleResultPanel from '../components/results/SingleResultPanel.vue'
import ForceDistanceChart from '../components/charts/ForceDistanceChart.vue'
import ChartTypeSelector from '../components/charts/ChartTypeSelector.vue'
import ChartRangeControls from '../components/charts/ChartRangeControls.vue'
import ConcentrationEditor from '../components/charts/ConcentrationEditor.vue'
import BatchControlPanel from '../components/batch/BatchControlPanel.vue'
import BatchResultTable from '../components/batch/BatchResultTable.vue'
import ExportButton from '../components/batch/ExportButton.vue'
import TheoryReference from '../components/TheoryReference.vue'

const { t } = useI18n()
const params = useParametersStore()

params.loadFromStorage()

const { runCalculation } = useCalculator()

function resetDefaults() {
  localStorage.removeItem('surforce-parameters')
  location.reload()
}
</script>

<template>
  <!-- Section 1: Single-point calculator -->
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
    <div class="space-y-4">
      <ParameterPanel />
      <div class="flex gap-2">
        <button
          @click="runCalculation"
          class="flex-1 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors text-sm"
        >
          {{ t('input.calculate') }}
        </button>
        <button
          @click="resetDefaults"
          class="py-2 px-4 border border-gray-300 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors text-sm"
        >
          {{ t('input.reset') }}
        </button>
      </div>
    </div>
    <div>
      <SingleResultPanel />
    </div>
  </div>

  <!-- Section 2: Force–Distance Chart -->
  <section class="mt-8 border-t pt-6">
    <h2 class="text-lg font-semibold text-gray-800 mb-3">{{ t('chart.title') }}</h2>
    <div class="grid grid-cols-1 lg:grid-cols-4 gap-4">
      <div class="flex lg:flex-col flex-wrap gap-4">
        <ChartTypeSelector />
        <ChartRangeControls />
        <ConcentrationEditor />
      </div>
      <div class="lg:col-span-3 min-w-0">
        <ForceDistanceChart />
      </div>
    </div>
  </section>

  <!-- Section 3: Batch Calculation -->
  <section class="mt-8 border-t pt-6">
    <h2 class="text-lg font-semibold text-gray-800 mb-3">{{ t('batch.title') }}</h2>
    <BatchControlPanel />
    <div class="mt-4">
      <BatchResultTable />
    </div>
    <ExportButton />
  </section>

  <!-- Section 4: Theory & References -->
  <TheoryReference />
</template>
