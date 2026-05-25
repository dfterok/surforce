<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePhStore } from '../../stores/ph'
import { useParametersStore } from '../../stores/parameters'
import { ION_GAMMA } from '../../engine/types'
import type { InputParameters } from '../../engine/types'
import PhResultTable from './PhResultTable.vue'
import PhForceChart from './PhForceChart.vue'
import PhExportButton from './PhExportButton.vue'

const { t } = useI18n()
const phStore = usePhStore()
const paramsStore = useParametersStore()

function runPhSweep() {
  const ionGamma = ION_GAMMA[paramsStore.ionType as keyof typeof ION_GAMMA]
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
    calcMode: 'equation',
    geometry: 'plate-plate',
    sphereRadius1: 0,
    sphereRadius2: 0,
    ionType: paramsStore.ionType,
    Ns: phStore.siteDensity,
    pKa1: phStore.pKa1,
    pKa2: phStore.pKa2,
  }

  phStore.runPhSweep(baseParams)
}
</script>

<template>
  <section class="mt-8 border-t pt-6">
    <h2 class="text-lg font-semibold text-gray-800 mb-3">{{ t('ph.title') }}</h2>

    <!-- Model params + pH values + calculate -->
    <div class="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3 items-end">
      <div>
        <label class="text-xs text-gray-600">{{ t('ph.siteDensity') }}</label>
        <input
          v-model.number="phStore.siteDensity"
          type="number"
          step="0.1"
          min="0"
          class="w-full border rounded px-2 py-1.5 text-xs"
        />
      </div>
      <div>
        <label class="text-xs text-gray-600">{{ t('ph.pKa1') }}</label>
        <input
          v-model.number="phStore.pKa1"
          type="number"
          step="0.1"
          class="w-full border rounded px-2 py-1.5 text-xs"
        />
      </div>
      <div>
        <label class="text-xs text-gray-600">{{ t('ph.pKa2') }}</label>
        <input
          v-model.number="phStore.pKa2"
          type="number"
          step="0.1"
          class="w-full border rounded px-2 py-1.5 text-xs"
        />
      </div>
      <div>
        <label class="text-xs text-gray-600">{{ t('ph.pHValues') }}</label>
        <input
          v-model="phStore.pHText"
          type="text"
          placeholder="3, 5, 7, 9, 11"
          class="w-full border rounded px-2 py-1.5 text-xs"
        />
      </div>
      <div class="flex gap-2 lg:col-span-2">
        <button
          @click="runPhSweep"
          :disabled="phStore.computing"
          class="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors disabled:opacity-50"
        >
          {{ phStore.computing ? t('ph.computing') : t('input.calculate') }}
        </button>
        <button
          @click="phStore.clearResults()"
          class="shrink-0 py-2.5 px-4 border border-gray-300 text-gray-600 hover:bg-gray-100 text-sm rounded-lg transition-colors"
        >
          {{ t('input.reset') }}
        </button>
      </div>
    </div>

    <!-- Results (shown after calculation) -->
    <div class="mt-4">
      <PhResultTable />
    </div>
    <PhForceChart />
    <PhExportButton />
  </section>
</template>
