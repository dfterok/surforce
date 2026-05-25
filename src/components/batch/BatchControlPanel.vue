<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useBatchStore } from '../../stores/batch'
import { useParametersStore } from '../../stores/parameters'
import { ION_GAMMA } from '../../engine/types'
import type { InputParameters } from '../../engine/types'

const { t } = useI18n()
const batchStore = useBatchStore()
const paramsStore = useParametersStore()

const concText = ref('1e-4, 1e-3, 0.01, 0.1')
const distText = ref('1, 2, 5, 10, 20')

function runBatch() {
  batchStore.setConcentrations(concText.value)
  batchStore.setDistances(distText.value)

  const ionGamma = ION_GAMMA[paramsStore.ionType]
  const baseParams: InputParameters = {
    R: paramsStore.gasConstant,
    T: paramsStore.temperature,
    F: paramsStore.faradayConstant,
    CEC: paramsStore.cec,
    S: paramsStore.specificSurface,
    epsilon: paramsStore.permittivity(),
    A: paramsStore.hamakerConstant(),
    c: paramsStore.concentration(),
    d: paramsStore.distanceInternal(),
    Z: ionGamma,
    psi0_manual: paramsStore.manualPsi0,
    elect: paramsStore.electrolyteType,
    calcMode: paramsStore.calcMode,
    geometry: 'plate-plate',
    sphereRadius1: 0,
    sphereRadius2: 0,
    ionType: paramsStore.ionType,
  }

  batchStore.runBatch(baseParams)
}
</script>

<template>
  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
    <div>
      <label class="text-xs text-gray-600">{{ t('chart.concentration') }}</label>
      <input
        v-model="concText"
        type="text"
        placeholder="1e-4, 1e-3, 0.01, 0.1"
        class="w-full border rounded px-2 py-1.5 text-xs"
      />
    </div>
    <div>
      <label class="text-xs text-gray-600">{{ t('chart.distance') }}</label>
      <input
        v-model="distText"
        type="text"
        placeholder="1, 2, 5, 10, 20"
        class="w-full border rounded px-2 py-1.5 text-xs"
      />
    </div>
    <div class="flex gap-2">
      <button
        @click="runBatch"
        :disabled="batchStore.computing"
        class="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors disabled:opacity-50"
      >
        {{ batchStore.computing ? t('batch.computing') : t('input.calculate') }}
      </button>
      <button
        @click="batchStore.clearResults()"
        class="shrink-0 py-2.5 px-4 border border-gray-300 text-gray-600 hover:bg-gray-100 text-sm rounded-lg transition-colors"
      >
        {{ t('input.reset') }}
      </button>
    </div>
  </div>
</template>
