<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePhStore } from '../../stores/ph'
import { useParametersStore } from '../../stores/parameters'
import { ION_GAMMA } from '../../engine/types'
import type { InputParameters } from '../../engine/types'
import { scmSweep, phRange } from '../../engine/scm-sweep'
import SciNotationInput from '../input/SciNotationInput.vue'
import PhSpeciationChart from './PhSpeciationChart.vue'
import PhChargeChart from './PhChargeChart.vue'

const { t } = useI18n()
const phStore = usePhStore()
const params = useParametersStore()

// Model parameter dependencies
const needsDiffuse = computed(() => phStore.scmModel !== 'ccm') // DLM, TLM
const needsC1 = computed(() => phStore.scmModel !== 'dlm')      // CCM, TLM
const needsTlm = computed(() => phStore.scmModel === 'tlm')     // TLM only

const disOff = 'opacity-40 pointer-events-none'

function runScmAnalysis() {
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
  <section class="border border-gray-200 rounded-lg p-4 bg-white mb-6">
    <h2 class="text-lg font-semibold text-gray-800 mb-3">{{ t('ph.scmAnalysis') }}</h2>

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
        <label class="text-gray-600 shrink-0">{{ t('input.specificSurface') }}</label>
        <div class="flex items-center gap-1">
          <input v-model.number="params.specificSurface" type="number" step="any"
            class="w-20 sm:w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.m2g') }}</span>
        </div>
      </div>
      <!-- ε — DLM/TLM only (CCM: no diffuse layer) -->
      <div :class="[disOff, { 'opacity-100 pointer-events-auto': needsDiffuse }]" class="flex items-center justify-between gap-2 transition-opacity">
        <label class="text-gray-600 shrink-0">{{ t('input.permittivity') }}</label>
        <div class="flex items-center gap-1">
          <SciNotationInput v-model:mantissa="params.epsilonMantissa" v-model:exponent="params.epsilonExponent" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.c2jdm') }}</span>
        </div>
      </div>
      <!-- c — DLM/TLM only -->
      <div :class="[disOff, { 'opacity-100 pointer-events-auto': needsDiffuse }]" class="flex items-center justify-between gap-2 transition-opacity">
        <label class="text-gray-600 shrink-0">{{ t('input.concentration') }}</label>
        <div class="flex items-center gap-1">
          <SciNotationInput v-model:mantissa="params.concMantissa" v-model:exponent="params.concExponent" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.molL') }}</span>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('ph.solidConcentration') }}</label>
        <div class="flex items-center gap-1">
          <SciNotationInput v-model:mantissa="phStore.solidConcMantissa" v-model:exponent="phStore.solidConcExponent" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.gl') }}</span>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('ph.adsorbateConcentration') }}</label>
        <div class="flex items-center gap-1">
          <SciNotationInput v-model:mantissa="phStore.adsorbateConcMantissa" v-model:exponent="phStore.adsorbateConcExponent" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.molL') }}</span>
        </div>
      </div>
    </div>

    <!-- Ion & electrolyte — DLM/TLM only -->
    <div :class="[disOff, { 'opacity-100 pointer-events-auto': needsDiffuse }]" class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm mb-3 pt-2 border-t border-gray-100 transition-opacity">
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

    <!-- SCM model selector -->
    <div class="flex flex-wrap items-center gap-3 mb-3 pt-2 border-t border-gray-100">
      <span class="text-xs text-gray-600">{{ t('ph.scmModel') }}</span>
      <label v-for="model in ['dlm', 'ccm', 'tlm']" :key="model" class="flex items-center gap-1 text-xs">
        <input type="radio" v-model="phStore.scmModel" :value="model" />
        {{ t('ph.model' + model.charAt(0).toUpperCase() + model.slice(1)) }}
      </label>
    </div>

    <!-- Row 1: Ns, pKa1, pKa2, C1 + Calculate button -->
    <div class="flex items-end gap-3 pt-2 border-t border-gray-100">
      <div class="flex-1">
        <label class="text-xs text-gray-600">{{ t('ph.siteDensity') }}</label>
        <input v-model.number="phStore.siteDensity" type="number" step="0.1" min="0"
          class="w-full border rounded px-2 py-1.5 text-xs" />
      </div>
      <div class="flex-1">
        <label class="text-xs text-gray-600">{{ t('ph.pKa1') }}</label>
        <input v-model.number="phStore.pKa1" type="number" step="0.1"
          class="w-full border rounded px-2 py-1.5 text-xs" />
      </div>
      <div class="flex-1">
        <label class="text-xs text-gray-600">{{ t('ph.pKa2') }}</label>
        <input v-model.number="phStore.pKa2" type="number" step="0.1"
          class="w-full border rounded px-2 py-1.5 text-xs" />
      </div>
      <div :class="[disOff, { 'opacity-100 pointer-events-auto': needsC1 }]" class="flex-1 transition-opacity">
        <label class="text-xs text-gray-600">{{ t('ph.C1') }}</label>
        <input v-model.number="phStore.C1" type="number" step="0.1" min="0.01"
          class="w-full border rounded px-2 py-1.5 text-xs" />
      </div>
      <button
        @click="runScmAnalysis"
        class="shrink-0 py-2.5 px-6 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors"
      >
        {{ t('input.calculate') }}
      </button>
    </div>

    <!-- Row 2: C2, logK+, logK- + Reset button -->
    <div class="flex items-end gap-3 mt-3">
      <div :class="[disOff, { 'opacity-100 pointer-events-auto': needsTlm }]" class="flex-1 transition-opacity">
        <label class="text-xs text-gray-600">{{ t('ph.C2') }}</label>
        <input v-model.number="phStore.C2" type="number" step="0.01" min="0.01"
          class="w-full border rounded px-2 py-1.5 text-xs" />
      </div>
      <div :class="[disOff, { 'opacity-100 pointer-events-auto': needsTlm }]" class="flex-1 transition-opacity">
        <label class="text-xs text-gray-600">{{ t('ph.logKPlus') }}</label>
        <input v-model.number="phStore.logKPlus" type="number" step="0.1"
          class="w-full border rounded px-2 py-1.5 text-xs" />
      </div>
      <div :class="[disOff, { 'opacity-100 pointer-events-auto': needsTlm }]" class="flex-1 transition-opacity">
        <label class="text-xs text-gray-600">{{ t('ph.logKMinus') }}</label>
        <input v-model.number="phStore.logKMinus" type="number" step="0.1"
          class="w-full border rounded px-2 py-1.5 text-xs" />
      </div>
      <button
        @click="phStore.scmResults = []"
        class="shrink-0 py-2.5 px-4 border border-gray-300 text-gray-600 hover:bg-gray-100 text-sm rounded-lg transition-colors"
      >
        {{ t('input.reset') }}
      </button>
    </div>

    <!-- SCM Charts -->
    <PhSpeciationChart />
    <PhChargeChart />
  </section>
</template>
