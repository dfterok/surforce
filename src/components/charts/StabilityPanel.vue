<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useParametersStore } from '../../stores/parameters'
import { ION_GAMMA } from '../../engine/types'
import { analyzeStability, findCCC, buildEnergyCurve } from '../../engine/stability'
import type { InputParameters, StabilityMetrics } from '../../engine/types'
import { exportStabilityToXlsx, exportStabilityToCsv } from '../../composables/useExport'

const { t } = useI18n()
const paramsStore = useParametersStore()
const metrics = ref<StabilityMetrics | null>(null)
const ccc = ref<number | null>(null)
const computingCCC = ref(false)
const computing = ref(false)

const isPlatePlate = computed(() => paramsStore.geometry === 'plate-plate')
const energyUnit = computed(() => isPlatePlate.value ? 'J/m²' : 'J')

function buildInput(): InputParameters {
  return {
    R: paramsStore.gasConstant,
    T: paramsStore.temperature,
    F: paramsStore.faradayConstant,
    CEC: paramsStore.cec,
    S: paramsStore.specificSurface,
    epsilon: paramsStore.permittivity(),
    A: paramsStore.hamakerConstant(),
    c: paramsStore.concentration(),
    d: paramsStore.distanceInternal(),
    Z: ION_GAMMA[paramsStore.ionType],
    psi0_manual: paramsStore.manualPsi0,
    elect: paramsStore.electrolyteType,
    calcMode: paramsStore.calcMode,
    geometry: paramsStore.geometry,
    sphereRadius1: paramsStore.sphereRadius1,
    sphereRadius2: paramsStore.sphereRadius2,
    ionType: paramsStore.ionType,
    K_hydrophobic: paramsStore.enableHydrophobic ? paramsStore.KHydrophobic() : 0,
    lambdaHydrophobic: paramsStore.lambdaHydrophobic * 1e-9,
    K_acidBase: paramsStore.enableAcidBase ? paramsStore.KAcidBaseComputed() : 0,
    lambdaAcidBase: paramsStore.lambdaAcidBase * 1e-9,
  }
}

let timer: ReturnType<typeof setTimeout> | null = null

function update() {
  computing.value = true
  try {
    const baseParams = buildInput()
    const result = analyzeStability(baseParams)
    metrics.value = result

    // Compute CCC in background (expensive bisection search)
    if (result.energyBarrier !== null) {
      computingCCC.value = true
      setTimeout(() => {
        try {
          const cccResult = findCCC(baseParams)
          ccc.value = cccResult
        } catch {
          ccc.value = null
        } finally {
          computingCCC.value = false
        }
      }, 0)
    } else {
      ccc.value = null
      computingCCC.value = false
    }
  } catch (e) {
    console.error('[StabilityPanel] analyzeStability failed:', e)
    metrics.value = null
  } finally {
    computing.value = false
  }
}

function debouncedUpdate() {
  if (timer) clearTimeout(timer)
  timer = setTimeout(update, 300)
}

watch(
  () => ({
    c: paramsStore.concentration(),
    A: paramsStore.hamakerConstant(),
    epsilon: paramsStore.permittivity(),
    CEC: paramsStore.cec,
    S: paramsStore.specificSurface,
    T: paramsStore.temperature,
    ionType: paramsStore.ionType,
    elect: paramsStore.electrolyteType,
    calcMode: paramsStore.calcMode,
    psi0: paramsStore.manualPsi0,
    geometry: paramsStore.geometry,
    R1: paramsStore.sphereRadius1,
    R2: paramsStore.sphereRadius2,
    enableHydrophobic: paramsStore.enableHydrophobic,
    KHydrophobic: paramsStore.KHydrophobic(),
    enableAcidBase: paramsStore.enableAcidBase,
    KAcidBase: paramsStore.KAcidBaseComputed(),
  }),
  debouncedUpdate,
  { immediate: true, deep: true },
)

function fmt(v: number | null, digits = 2): string {
  if (v === null) return '—'
  return v.toExponential(digits)
}

function fmtDist(v: number | null): string {
  if (v === null) return '—'
  return v.toFixed(1) + ' nm'
}

function fmtW(v: number | null): string {
  if (v === null) return '—'
  if (v > 1e10) return '> 10¹⁰'
  if (v < 0.01) return '< 0.01'
  return v.toExponential(2)
}

function fmtCCC(v: number | null): string {
  if (v === null) return '—'
  if (v >= 1) return v.toFixed(2) + ' mol/L'
  if (v >= 0.001) return (v * 1e3).toFixed(1) + ' mmol/L'
  return v.toExponential(2) + ' mol/L'
}

const regimeColors: Record<string, string> = {
  stable: 'bg-green-100 text-green-800 border-green-300',
  slow: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  fast: 'bg-red-100 text-red-800 border-red-300',
  'no-barrier': 'bg-gray-100 text-gray-600 border-gray-300',
}

const regimeLabels: Record<string, string> = {
  stable: 'chart.stable',
  slow: 'chart.slowCoag',
  fast: 'chart.fastCoag',
  'no-barrier': 'chart.noBarrier',
}

function doExportCsv() {
  if (!metrics.value) return
  const baseParams = buildInput()
  const energyCurve = buildEnergyCurve(baseParams)
  exportStabilityToCsv(metrics.value, energyCurve, ccc.value, baseParams)
}

function doExportXlsx() {
  if (!metrics.value) return
  const baseParams = buildInput()
  const energyCurve = buildEnergyCurve(baseParams)
  exportStabilityToXlsx(metrics.value, energyCurve, ccc.value, baseParams)
}
</script>

<template>
  <div class="bg-white rounded-lg border border-gray-200 p-4">
    <div class="flex items-center justify-between mb-3">
      <div class="flex items-center gap-3">
        <h3 class="text-sm font-semibold text-gray-700">{{ t('chart.stabilityTitle') }}</h3>
        <span v-if="computing" class="text-xs text-gray-400">{{ t('chart.computing') }}</span>
        <span v-else-if="metrics" class="text-xs px-2 py-0.5 rounded-full border text-sm font-medium"
          :class="regimeColors[metrics.regime]">
          {{ t(regimeLabels[metrics.regime]) }}
        </span>
      </div>
      <div v-if="metrics" class="flex gap-2">
        <button @click="doExportCsv"
          class="text-xs px-2 py-1 border border-gray-300 rounded text-gray-600 hover:bg-gray-100 transition-colors">
          {{ t('chart.exportCsv') }}
        </button>
        <button @click="doExportXlsx"
          class="text-xs px-2 py-1 border border-gray-300 rounded text-gray-600 hover:bg-gray-100 transition-colors">
          {{ t('chart.exportXlsx') }}
        </button>
      </div>
    </div>

    <div v-if="metrics" class="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
      <!-- Energy Barrier -->
      <div class="bg-gray-50 rounded p-2">
        <div class="text-xs text-gray-500">{{ t('chart.energyBarrier') }}</div>
        <div class="font-mono text-gray-800">{{ fmt(metrics.energyBarrier) }} {{ energyUnit }}</div>
        <div v-if="metrics.barrierDistance" class="text-xs text-gray-400">at {{ fmtDist(metrics.barrierDistance) }}</div>
      </div>

      <!-- Primary Minimum -->
      <div class="bg-gray-50 rounded p-2">
        <div class="text-xs text-gray-500">{{ t('chart.primaryMin') }}</div>
        <div class="font-mono text-gray-800">{{ fmt(metrics.primaryMinimum) }} {{ energyUnit }}</div>
      </div>

      <!-- Secondary Minimum -->
      <div class="bg-gray-50 rounded p-2">
        <div class="text-xs text-gray-500">{{ t('chart.secondaryMin') }}</div>
        <div class="font-mono text-gray-800">{{ fmt(metrics.secondaryMinimum) }} {{ energyUnit }}</div>
        <div v-if="metrics.secondaryMinDistance" class="text-xs text-gray-400">at {{ fmtDist(metrics.secondaryMinDistance) }}</div>
      </div>

      <!-- Stability Ratio -->
      <div class="bg-gray-50 rounded p-2">
        <div class="text-xs text-gray-500">{{ t('chart.stabilityRatio') }}</div>
        <div class="font-mono text-gray-800">{{ fmtW(metrics.stabilityRatio) }}</div>
      </div>

      <!-- V_max / kBT -->
      <div class="bg-gray-50 rounded p-2">
        <div class="text-xs text-gray-500">{{ t('chart.vkbt') }}</div>
        <div class="font-mono text-gray-800">
          {{ metrics.energyBarrier !== null ? (metrics.energyBarrier / (1.380649e-23 * paramsStore.temperature)).toFixed(1) : '—' }}
        </div>
      </div>

      <!-- CCC -->
      <div class="bg-gray-50 rounded p-2">
        <div class="text-xs text-gray-500">{{ t('chart.ccc') }}</div>
        <div v-if="computingCCC" class="font-mono text-gray-400 text-xs">computing...</div>
        <div v-else class="font-mono text-gray-800">{{ fmtCCC(ccc) }}</div>
      </div>
    </div>

    <div v-else class="text-sm text-gray-400 text-center py-4">
      No stability data available
    </div>
  </div>
</template>
