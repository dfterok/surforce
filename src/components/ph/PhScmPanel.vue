<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePhStore } from '../../stores/ph'
import { ION_GAMMA } from '../../engine/types'
import type { InputParameters } from '../../engine/types'
import { scmSweep, phRange } from '../../engine/scm-sweep'
import SciNotationInput from '../input/SciNotationInput.vue'
import PhSpeciationChart from './PhSpeciationChart.vue'
import PhChargeChart from './PhChargeChart.vue'
import ScmExportButton from './ScmExportButton.vue'

const { t } = useI18n()
const ph = usePhStore()

// Model parameter dependencies
const needsDiffuse = computed(() => ph.scmModel !== 'ccm') // DLM, TLM
const needsC1 = computed(() => ph.scmModel !== 'dlm')      // CCM, TLM
const needsTlm = computed(() => ph.scmModel === 'tlm')     // TLM only

const disOff = 'opacity-40 pointer-events-none'

function runScmAnalysis() {
  const ionGamma = ION_GAMMA[ph.ionType as keyof typeof ION_GAMMA]
  const baseParams: InputParameters = {
    R: ph.gasConstant,
    T: ph.temperature,
    F: ph.faradayConstant,
    CEC: 0,  // SCM for oxides: no permanent charge
    S: ph.specificSurface,
    epsilon: ph.permittivity(),
    A: 0,
    c: ph.concentration(),
    d: 0,
    Z: ionGamma,
    psi0_manual: 0,
    elect: ph.electrolyteType,
    calcMode: 'equation',
    geometry: 'plate-plate',
    sphereRadius1: 0,
    sphereRadius2: 0,
    ionType: ph.ionType,
    scmModel: ph.scmModel,
    Ns: ph.siteDensity,
    pKa1: ph.pKa1,
    pKa2: ph.pKa2,
    C1: ph.C1,
    C2: ph.C2,
    logKPlus: ph.logKPlus,
    logKMinus: ph.logKMinus,
  }

  const continuousPH = phRange(2, 12, 200)
  ph.scmResults = scmSweep(baseParams, continuousPH)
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
          <input v-model.number="ph.gasConstant" type="number" step="any"
            class="w-20 sm:w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.jKmol') }}</span>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.temperature') }}</label>
        <div class="flex items-center gap-1">
          <input v-model.number="ph.temperature" type="number" step="any"
            class="w-20 sm:w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.K') }}</span>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.faradayConstant') }}</label>
        <div class="flex items-center gap-1">
          <input v-model.number="ph.faradayConstant" type="number" step="any"
            class="w-20 sm:w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.Cmol') }}</span>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.specificSurface') }}</label>
        <div class="flex items-center gap-1">
          <input v-model.number="ph.specificSurface" type="number" step="any"
            class="w-20 sm:w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.m2g') }}</span>
        </div>
      </div>
      <!-- ε — DLM/TLM only (CCM: no diffuse layer) -->
      <div :class="[disOff, { 'opacity-100 pointer-events-auto': needsDiffuse }]" class="flex items-center justify-between gap-2 transition-opacity">
        <label class="text-gray-600 shrink-0">{{ t('input.permittivity') }}</label>
        <div class="flex items-center gap-1">
          <SciNotationInput v-model:mantissa="ph.epsilonMantissa" v-model:exponent="ph.epsilonExponent" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.c2jdm') }}</span>
        </div>
      </div>
      <!-- c — DLM/TLM only -->
      <div :class="[disOff, { 'opacity-100 pointer-events-auto': needsDiffuse }]" class="flex items-center justify-between gap-2 transition-opacity">
        <label class="text-gray-600 shrink-0">{{ t('input.concentration') }}</label>
        <div class="flex items-center gap-1">
          <SciNotationInput v-model:mantissa="ph.concMantissa" v-model:exponent="ph.concExponent" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.molL') }}</span>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('ph.solidConcentration') }}</label>
        <div class="flex items-center gap-1">
          <SciNotationInput v-model:mantissa="ph.solidConcMantissa" v-model:exponent="ph.solidConcExponent" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.gl') }}</span>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('ph.adsorbateConcentration') }}</label>
        <div class="flex items-center gap-1">
          <SciNotationInput v-model:mantissa="ph.adsorbateConcMantissa" v-model:exponent="ph.adsorbateConcExponent" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.molL') }}</span>
        </div>
      </div>
    </div>

    <!-- Ion & electrolyte — DLM/TLM only -->
    <div :class="[disOff, { 'opacity-100 pointer-events-auto': needsDiffuse }]" class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm mb-3 pt-2 border-t border-gray-100 transition-opacity">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span class="text-gray-600">{{ t('input.ionType') }}</span>
        <label v-for="ion in ['Li', 'Na', 'K', 'Cs']" :key="ion" class="flex items-center gap-1">
          <input type="radio" v-model="ph.ionType" :value="ion" />
          {{ ion }}
        </label>
      </div>
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span class="text-gray-600">{{ t('input.electrolyte') }}</span>
        <label class="flex items-center gap-1">
          <input type="radio" v-model="ph.electrolyteType" :value="11" />
          1:1
        </label>
        <label class="flex items-center gap-1">
          <input type="radio" v-model="ph.electrolyteType" :value="21" />
          1:2
        </label>
        <label class="flex items-center gap-1">
          <input type="radio" v-model="ph.electrolyteType" :value="12" />
          2:1
        </label>
      </div>
    </div>

    <!-- SCM model selector -->
    <div class="flex flex-wrap items-center gap-3 mb-3 pt-2 border-t border-gray-100">
      <span class="text-xs text-gray-600">{{ t('ph.scmModel') }}</span>
      <label v-for="model in ['dlm', 'ccm', 'tlm']" :key="model" class="flex items-center gap-1 text-xs">
        <input type="radio" v-model="ph.scmModel" :value="model" />
        {{ t('ph.model' + model.charAt(0).toUpperCase() + model.slice(1)) }}
      </label>
    </div>

    <!-- Row 1: Ns, pKa1, pKa2, C1 + Calculate button -->
    <div class="flex items-end gap-3 pt-2 border-t border-gray-100">
      <div class="flex-1">
        <label class="text-xs text-gray-600">{{ t('ph.siteDensity') }}</label>
        <input v-model.number="ph.siteDensity" type="number" step="0.1" min="0"
          class="w-full border rounded px-2 py-1.5 text-xs" />
      </div>
      <div class="flex-1">
        <label class="text-xs text-gray-600">{{ t('ph.pKa1') }}</label>
        <input v-model.number="ph.pKa1" type="number" step="0.1"
          class="w-full border rounded px-2 py-1.5 text-xs" />
      </div>
      <div class="flex-1">
        <label class="text-xs text-gray-600">{{ t('ph.pKa2') }}</label>
        <input v-model.number="ph.pKa2" type="number" step="0.1"
          class="w-full border rounded px-2 py-1.5 text-xs" />
      </div>
      <div :class="[disOff, { 'opacity-100 pointer-events-auto': needsC1 }]" class="flex-1 transition-opacity">
        <label class="text-xs text-gray-600">{{ t('ph.C1') }}</label>
        <input v-model.number="ph.C1" type="number" step="0.1" min="0.01"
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
        <input v-model.number="ph.C2" type="number" step="0.01" min="0.01"
          class="w-full border rounded px-2 py-1.5 text-xs" />
      </div>
      <div :class="[disOff, { 'opacity-100 pointer-events-auto': needsTlm }]" class="flex-1 transition-opacity">
        <label class="text-xs text-gray-600">{{ t('ph.logKPlus') }}</label>
        <input v-model.number="ph.logKPlus" type="number" step="0.1"
          class="w-full border rounded px-2 py-1.5 text-xs" />
      </div>
      <div :class="[disOff, { 'opacity-100 pointer-events-auto': needsTlm }]" class="flex-1 transition-opacity">
        <label class="text-xs text-gray-600">{{ t('ph.logKMinus') }}</label>
        <input v-model.number="ph.logKMinus" type="number" step="0.1"
          class="w-full border rounded px-2 py-1.5 text-xs" />
      </div>
      <button
        @click="ph.scmResults = []"
        class="shrink-0 py-2.5 px-4 border border-gray-300 text-gray-600 hover:bg-gray-100 text-sm rounded-lg transition-colors"
      >
        {{ t('input.reset') }}
      </button>
    </div>

    <!-- SCM Charts -->
    <PhSpeciationChart />
    <PhChargeChart />
    <ScmExportButton />
  </section>
</template>
