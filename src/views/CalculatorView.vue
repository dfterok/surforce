<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useParametersStore } from '../stores/parameters'
import { useChartStore } from '../stores/chart'
import { useCalculator } from '../composables/useCalculator'
import { sweepMultiConcentration } from '../engine/sweep'
import { ION_GAMMA } from '../engine/types'
import { exportSweepToXlsx, exportSweepToCsv } from '../composables/useExport'
import ParameterPanel from '../components/input/ParameterPanel.vue'
import SingleResultPanel from '../components/results/SingleResultPanel.vue'
import ForceDistanceChart from '../components/charts/ForceDistanceChart.vue'
import StabilityPanel from '../components/charts/StabilityPanel.vue'
import ChartTypeSelector from '../components/charts/ChartTypeSelector.vue'
import ChartRangeControls from '../components/charts/ChartRangeControls.vue'
import ConcentrationEditor from '../components/charts/ConcentrationEditor.vue'
import BatchControlPanel from '../components/batch/BatchControlPanel.vue'
import BatchResultTable from '../components/batch/BatchResultTable.vue'
import ExportButton from '../components/batch/ExportButton.vue'
import TheoryReference from '../components/TheoryReference.vue'

const { t } = useI18n()
const params = useParametersStore()
const chartStore = useChartStore()

params.loadFromStorage()

const { runCalculation } = useCalculator()

function resetDefaults() {
  localStorage.removeItem('surforce-parameters')
  location.reload()
}

function buildInput() {
  return {
    R: params.gasConstant,
    T: params.temperature,
    F: params.faradayConstant,
    CEC: params.cec,
    S: params.specificSurface,
    epsilon: params.permittivity(),
    A: params.hamakerConstant(),
    c: params.concentration(),
    d: params.distanceInternal(),
    Z: ION_GAMMA[params.ionType],
    psi0_manual: params.manualPsi0,
    elect: params.electrolyteType,
    calcMode: params.calcMode,
    geometry: params.geometry,
    sphereRadius1: params.sphereRadius1,
    sphereRadius2: params.sphereRadius2,
    ionType: params.ionType,
    K_hydrophobic: params.enableHydrophobic ? params.KHydrophobic() : 0,
    lambdaHydrophobic: params.lambdaHydrophobic * 1e-9,
    K_acidBase: params.enableAcidBase ? params.KAcidBaseComputed() : 0,
    lambdaAcidBase: params.lambdaAcidBase * 1e-9,
  }
}

function exportCurveCsv() {
  const baseParams = buildInput()
  const concs = chartStore.multiConc && chartStore.concentrations.length > 0
    ? chartStore.concentrations
    : [params.concentration()]
  const data = sweepMultiConcentration(baseParams, concs, chartStore.xMin, chartStore.xMax, chartStore.nPoints)
  exportSweepToCsv(data, baseParams)
}

function exportCurveXlsx() {
  const baseParams = buildInput()
  const concs = chartStore.multiConc && chartStore.concentrations.length > 0
    ? chartStore.concentrations
    : [params.concentration()]
  const data = sweepMultiConcentration(baseParams, concs, chartStore.xMin, chartStore.xMax, chartStore.nPoints)
  exportSweepToXlsx(data, baseParams)
}
</script>

<template>
  <!-- Section 1: Single-point calculator -->
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
    <ParameterPanel />
    <div class="lg:sticky lg:top-4 flex flex-col h-full">
      <SingleResultPanel />
      <div class="mt-auto pt-3 space-y-2">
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
        <div class="flex gap-2">
          <button @click="exportCurveXlsx"
            class="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs rounded-lg transition-colors">
            {{ t('chart.exportXlsx') }}
          </button>
          <button @click="exportCurveCsv"
            class="px-3 py-1.5 border border-gray-300 text-gray-600 hover:bg-gray-100 text-xs rounded-lg transition-colors">
            {{ t('chart.exportCsv') }}
          </button>
        </div>
      </div>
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

  <!-- Section 4: Stability Analysis -->
  <section class="mt-8 border-t pt-6">
    <StabilityPanel />
  </section>

  <!-- Section 4: Theory & References -->
  <TheoryReference />
</template>
