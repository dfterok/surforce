<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useBatchStore } from '../../stores/batch'
import { useParametersStore } from '../../stores/parameters'
import { ION_GAMMA } from '../../engine/types'
import { exportToXlsx, exportToCsv } from '../../composables/useExport'

const { t } = useI18n()
const batchStore = useBatchStore()
const params = useParametersStore()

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
</script>

<template>
  <div v-if="batchStore.results.length" class="flex gap-2 mt-3">
    <button
      @click="exportToXlsx(batchStore.results, buildInput())"
      class="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs rounded-lg transition-colors"
    >
      {{ t('batch.exportXlsx') }}
    </button>
    <button
      @click="exportToCsv(batchStore.results, buildInput())"
      class="px-3 py-1.5 border border-gray-300 text-gray-600 hover:bg-gray-100 text-xs rounded-lg transition-colors"
    >
      {{ t('batch.exportCsv') }}
    </button>
    <button
      @click="batchStore.clearResults()"
      class="px-3 py-1.5 border border-red-300 text-red-600 hover:bg-red-50 text-xs rounded-lg transition-colors"
    >
      {{ t('batch.clear') }}
    </button>
  </div>
</template>
