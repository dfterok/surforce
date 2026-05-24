<script setup lang="ts">
import { ref } from 'vue'
import { useBatchStore } from '../../stores/batch'
import { useParametersStore } from '../../stores/parameters'
import { ION_GAMMA } from '../../engine/types'
import type { InputParameters } from '../../engine/types'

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
      <label class="text-xs text-gray-600">浓度 (mol/L)</label>
      <input
        v-model="concText"
        type="text"
        placeholder="1e-4, 1e-3, 0.01, 0.1"
        class="w-full border rounded px-2 py-1.5 text-xs"
      />
    </div>
    <div>
      <label class="text-xs text-gray-600">距离 (nm)</label>
      <input
        v-model="distText"
        type="text"
        placeholder="1, 2, 5, 10, 20"
        class="w-full border rounded px-2 py-1.5 text-xs"
      />
    </div>
    <button
      @click="runBatch"
      :disabled="batchStore.computing"
      class="py-1.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors disabled:opacity-50"
    >
      {{ batchStore.computing ? '计算中...' : '批量计算' }}
    </button>
  </div>
</template>
