<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePhStore } from '../../stores/ph'
import { useParametersStore } from '../../stores/parameters'
import { ION_GAMMA } from '../../engine/types'
import type { InputParameters } from '../../engine/types'
import { scmSweep, phRange } from '../../engine/scm-sweep'
import PhSpeciationChart from './PhSpeciationChart.vue'
import PhChargeChart from './PhChargeChart.vue'

const { t } = useI18n()
const phStore = usePhStore()
const paramsStore = useParametersStore()

function runScmAnalysis() {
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
    scmModel: phStore.scmModel,
    Ns: phStore.siteDensity,
    pKa1: phStore.pKa1,
    pKa2: phStore.pKa2,
    C1: phStore.C1,
    C2: phStore.C2,
    logKPlus: phStore.logKPlus,
    logKMinus: phStore.logKMinus,
  }

  const continuousPH = phRange(2, 12, 200)
  phStore.scmResults = scmSweep(baseParams, continuousPH)
}
</script>

<template>
  <section class="border border-gray-200 rounded-lg p-4 bg-white">
    <h2 class="text-lg font-semibold text-gray-800 mb-3">{{ t('ph.scmAnalysis') }}</h2>

    <!-- SCM model selector -->
    <div class="flex flex-wrap items-center gap-3 mb-3">
      <span class="text-xs text-gray-600">{{ t('ph.scmModel') }}</span>
      <label v-for="model in ['dlm', 'ccm', 'tlm']" :key="model" class="flex items-center gap-1 text-xs">
        <input type="radio" v-model="phStore.scmModel" :value="model" />
        {{ t('ph.model' + model.charAt(0).toUpperCase() + model.slice(1)) }}
      </label>
    </div>

    <!-- Shared parameters -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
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
    </div>

    <!-- CCM / TLM extra parameters -->
    <div v-if="phStore.scmModel !== 'dlm'" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
      <div v-if="phStore.scmModel === 'ccm' || phStore.scmModel === 'tlm'">
        <label class="text-xs text-gray-600">{{ t('ph.C1') }}</label>
        <input v-model.number="phStore.C1" type="number" step="0.1" min="0.01" class="w-full border rounded px-2 py-1.5 text-xs" />
      </div>
      <template v-if="phStore.scmModel === 'tlm'">
        <div>
          <label class="text-xs text-gray-600">{{ t('ph.C2') }}</label>
          <input v-model.number="phStore.C2" type="number" step="0.01" min="0.01" class="w-full border rounded px-2 py-1.5 text-xs" />
        </div>
        <div>
          <label class="text-xs text-gray-600">{{ t('ph.logKPlus') }}</label>
          <input v-model.number="phStore.logKPlus" type="number" step="0.1" class="w-full border rounded px-2 py-1.5 text-xs" />
        </div>
        <div>
          <label class="text-xs text-gray-600">{{ t('ph.logKMinus') }}</label>
          <input v-model.number="phStore.logKMinus" type="number" step="0.1" class="w-full border rounded px-2 py-1.5 text-xs" />
        </div>
      </template>
    </div>

    <!-- Calculate button -->
    <div class="flex gap-2 mt-3">
      <button
        @click="runScmAnalysis"
        class="py-2.5 px-6 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg transition-colors"
      >
        {{ t('input.calculate') }}
      </button>
      <button
        @click="phStore.scmResults = []"
        class="py-2.5 px-4 border border-gray-300 text-gray-600 hover:bg-gray-100 text-sm rounded-lg transition-colors"
      >
        {{ t('input.reset') }}
      </button>
    </div>

    <!-- SCM Charts -->
    <PhSpeciationChart />
    <PhChargeChart />
  </section>
</template>
