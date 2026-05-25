<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePhStore } from '../../stores/ph'
import { useParametersStore } from '../../stores/parameters'
import { ION_GAMMA } from '../../engine/types'
import type { InputParameters } from '../../engine/types'
import SciNotationInput from '../input/SciNotationInput.vue'
import PhResultTable from './PhResultTable.vue'
import PhForceChart from './PhForceChart.vue'
import PhExportButton from './PhExportButton.vue'

const { t } = useI18n()
const phStore = usePhStore()
const params = useParametersStore()

function runPhSweep() {
  const ionGamma = ION_GAMMA[params.ionType as keyof typeof ION_GAMMA]
  const baseParams: InputParameters = {
    R: params.gasConstant,
    T: params.temperature,
    F: params.faradayConstant,
    CEC: params.cec,
    S: params.specificSurface,
    epsilon: params.permittivity(),
    A: params.hamakerConstant(),
    c: params.concentration(),
    d: params.distanceInternal(),
    Z: ionGamma,
    psi0_manual: params.manualPsi0,
    elect: params.electrolyteType,
    calcMode: 'equation',
    geometry: 'plate-plate',
    sphereRadius1: 0,
    sphereRadius2: 0,
    ionType: params.ionType,
    Ns: phStore.siteDensity,
    pKa1: phStore.pKa1,
    pKa2: phStore.pKa2,
  }

  phStore.runPhSweep(baseParams)
}
</script>

<template>
  <section class="border border-gray-200 rounded-lg p-4 bg-white">
    <h2 class="text-lg font-semibold text-gray-800 mb-3">{{ t('ph.title') }}</h2>

    <!-- Physical parameters -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm mb-3">
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.gasConstant') }}</label>
        <div class="flex items-center gap-1">
          <input v-model.number="params.gasConstant" type="number" step="any"
            class="w-20 sm:w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.jKmol') }}</span>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.temperature') }}</label>
        <div class="flex items-center gap-1">
          <input v-model.number="params.temperature" type="number" step="any"
            class="w-20 sm:w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.K') }}</span>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.faradayConstant') }}</label>
        <div class="flex items-center gap-1">
          <input v-model.number="params.faradayConstant" type="number" step="any"
            class="w-20 sm:w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.Cmol') }}</span>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.cec') }}</label>
        <div class="flex items-center gap-1">
          <input v-model.number="params.cec" type="number" step="any"
            class="w-20 sm:w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.cmolkg') }}</span>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.specificSurface') }}</label>
        <div class="flex items-center gap-1">
          <input v-model.number="params.specificSurface" type="number" step="any"
            class="w-20 sm:w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.m2g') }}</span>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.distance') }}</label>
        <div class="flex items-center gap-1">
          <input v-model.number="params.distance" type="number" step="any"
            class="w-20 sm:w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.nm') }}</span>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.permittivity') }}</label>
        <div class="flex items-center gap-1">
          <SciNotationInput v-model:mantissa="params.epsilonMantissa" v-model:exponent="params.epsilonExponent" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.c2jdm') }}</span>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.hamakerConstant') }}</label>
        <div class="flex items-center gap-1">
          <SciNotationInput v-model:mantissa="params.hamakerMantissa" v-model:exponent="params.hamakerExponent" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.j') }}</span>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.concentration') }}</label>
        <div class="flex items-center gap-1">
          <SciNotationInput v-model:mantissa="params.concMantissa" v-model:exponent="params.concExponent" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.molL') }}</span>
        </div>
      </div>
    </div>

    <!-- Ion & electrolyte -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm mb-3 pt-2 border-t border-gray-100">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span class="text-gray-600">{{ t('input.ionType') }}</span>
        <label v-for="ion in ['Li', 'Na', 'K', 'Cs']" :key="ion" class="flex items-center gap-1">
          <input type="radio" v-model="params.ionType" :value="ion" />
          {{ ion }}
        </label>
      </div>
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span class="text-gray-600">{{ t('input.electrolyte') }}</span>
        <label class="flex items-center gap-1">
          <input type="radio" v-model="params.electrolyteType" :value="11" />
          1:1
        </label>
        <label class="flex items-center gap-1">
          <input type="radio" v-model="params.electrolyteType" :value="21" />
          1:2
        </label>
        <label class="flex items-center gap-1">
          <input type="radio" v-model="params.electrolyteType" :value="12" />
          2:1
        </label>
      </div>
    </div>

    <!-- Surface parameters: Ns, pKa1, pKa2 -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end pt-2 border-t border-gray-100">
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

    <!-- pH values + calculate -->
    <div class="flex flex-wrap items-end gap-3 mt-3">
      <div class="flex-1 min-w-[160px]">
        <label class="text-xs text-gray-600">{{ t('ph.pHValues') }}</label>
        <input
          v-model="phStore.pHText"
          type="text"
          placeholder="3, 5, 7, 9, 11"
          class="w-full border rounded px-2 py-1.5 text-xs"
        />
      </div>
      <div class="flex gap-2">
        <button
          @click="runPhSweep"
          :disabled="phStore.computing"
          class="py-2.5 px-6 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors disabled:opacity-50"
        >
          {{ phStore.computing ? t('ph.computing') : t('input.calculate') }}
        </button>
        <button
          @click="phStore.results = []"
          class="py-2.5 px-4 border border-gray-300 text-gray-600 hover:bg-gray-100 text-sm rounded-lg transition-colors"
        >
          {{ t('input.reset') }}
        </button>
      </div>
    </div>

    <!-- Force results -->
    <div class="mt-4">
      <PhResultTable />
    </div>
    <PhForceChart />
    <PhExportButton />
  </section>
</template>
