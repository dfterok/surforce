<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePhStore } from '../../stores/ph'
import { ION_GAMMA } from '../../engine/types'
import { exportScmToXlsx, exportScmToCsv } from '../../composables/useExport'

const { t } = useI18n()
const phStore = usePhStore()

function buildInput() {
  return {
    R: phStore.gasConstant,
    T: phStore.temperature,
    F: phStore.faradayConstant,
    CEC: phStore.cec,
    S: phStore.specificSurface,
    epsilon: phStore.permittivity(),
    A: phStore.hamakerConstant(),
    c: phStore.concentration(),
    d: phStore.distanceInternal(),
    Z: ION_GAMMA[phStore.ionType as keyof typeof ION_GAMMA],
    psi0_manual: 0,
    elect: phStore.electrolyteType,
    calcMode: 'equation',
    geometry: 'plate-plate' as const,
    sphereRadius1: 0,
    sphereRadius2: 0,
    ionType: phStore.ionType,
    Ns: phStore.siteDensity,
    pKa1: phStore.pKa1,
    pKa2: phStore.pKa2,
    scmModel: phStore.scmModel,
    C1: phStore.C1,
    C2: phStore.C2,
  }
}
</script>

<template>
  <div v-if="phStore.scmResults.length" class="flex gap-2 mt-3">
    <button
      @click="exportScmToXlsx(phStore.scmResults, buildInput())"
      class="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs rounded-lg transition-colors"
    >
      {{ t('batch.exportXlsx') }}
    </button>
    <button
      @click="exportScmToCsv(phStore.scmResults, buildInput())"
      class="px-3 py-1.5 border border-gray-300 text-gray-600 hover:bg-gray-100 text-xs rounded-lg transition-colors"
    >
      {{ t('batch.exportCsv') }}
    </button>
  </div>
</template>
