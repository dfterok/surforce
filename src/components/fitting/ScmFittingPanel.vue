<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useFittingStore } from '../../stores/fitting'
import SciNotationInput from '../input/SciNotationInput.vue'
import FittingChart from './FittingChart.vue'

const { t } = useI18n()
const fit = useFittingStore()

const fileInput = ref<HTMLInputElement>()
const importMessage = ref('')

onMounted(() => {
  fit.loadFromStorage()
  fit.rebuildFittableParams()
})

// Rebuild fittable params when model/dataType/ions change
watch([() => fit.scmModel, () => fit.dataType, () => fit.competitiveIons.length], () => {
  fit.rebuildFittableParams()
})

function triggerImport() {
  fileInput.value?.click()
}

async function handleFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const result = await fit.importFile(file)
  importMessage.value = result.message
  input.value = ''
  setTimeout(() => { importMessage.value = '' }, 3000)
}

function runOrClear() {
  if (fit.fittingResult) {
    fit.clearResults()
  } else {
    fit.runFittingAction()
  }
}
</script>

<template>
  <section class="border border-gray-200 rounded-lg p-4 bg-white mb-6">
    <h2 class="text-lg font-semibold text-gray-800 mb-3">{{ t('fitting.title') }}</h2>

    <!-- Section 0: Data type -->
    <div class="flex flex-wrap items-center gap-3 mb-3">
      <span class="text-xs text-gray-600">{{ t('fitting.dataType') }}</span>
      <label class="flex items-center gap-1 text-xs">
        <input type="radio" v-model="fit.dataType" value="adsorption" />
        {{ t('fitting.adsorption') }}
      </label>
      <label class="flex items-center gap-1 text-xs">
        <input type="radio" v-model="fit.dataType" value="surfaceCharge" />
        {{ t('fitting.surfaceCharge') }}
      </label>
    </div>

    <!-- Section 1: Experimental data -->
    <div class="mb-3 pt-2 border-t border-gray-100">
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs font-medium text-gray-600">{{ t('fitting.dataImport') }}</span>
        <div class="flex gap-2">
          <button @click="triggerImport"
            class="px-3 py-1 text-xs bg-green-50 hover:bg-green-100 text-green-700 rounded border border-green-200 transition-colors">
            {{ t('fitting.importCsv') }} / Excel
          </button>
          <button @click="fit.addDataRow"
            class="px-3 py-1 text-xs bg-blue-50 hover:bg-blue-100 text-blue-600 rounded border border-blue-200 transition-colors">
            + {{ t('fitting.addRow') }}
          </button>
          <button v-if="fit.experimentalData.length > 0" @click="fit.clearData"
            class="px-3 py-1 text-xs bg-red-50 hover:bg-red-100 text-red-600 rounded border border-red-200 transition-colors">
            {{ t('fitting.clearData') }}
          </button>
        </div>
      </div>
      <input ref="fileInput" type="file" accept=".csv,.xlsx,.xls" class="hidden" @change="handleFile" />
      <p v-if="importMessage" class="text-xs text-blue-600 mb-1">{{ importMessage }}</p>

      <div v-if="fit.experimentalData.length === 0" class="text-xs text-gray-400 py-2">
        {{ t('fitting.noData') }}
      </div>

      <div v-if="fit.experimentalData.length > 0" class="max-h-48 overflow-y-auto">
        <table class="w-full text-xs border-collapse">
          <thead class="sticky top-0 bg-gray-50">
            <tr>
              <th class="px-2 py-1 text-left text-gray-500 border-b">#</th>
              <th class="px-2 py-1 text-left text-gray-500 border-b">pH</th>
              <th class="px-2 py-1 text-left text-gray-500 border-b">
                {{ fit.dataType === 'adsorption' ? '% ' + t('fitting.adsorption') : 'σ (C/m²)' }}
              </th>
              <th class="px-2 py-1 border-b"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, i) in fit.experimentalData" :key="i" class="hover:bg-gray-50">
              <td class="px-2 py-0.5 text-gray-400">{{ i + 1 }}</td>
              <td class="px-2 py-0.5">
                <input v-model.number="row.pH" type="number" step="0.1" min="0" max="14"
                  class="w-16 border rounded px-1 py-0.5 text-xs" />
              </td>
              <td class="px-2 py-0.5">
                <input v-model.number="row.value" type="number" step="any"
                  class="w-24 border rounded px-1 py-0.5 text-xs" />
              </td>
              <td class="px-2 py-0.5">
                <button @click="fit.removeDataRow(i)" class="text-red-400 hover:text-red-600 text-xs">✕</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Section 2: Model & fittable parameters -->
    <div class="mb-3 pt-2 border-t border-gray-100">
      <div class="flex flex-wrap items-center gap-3 mb-2">
        <span class="text-xs text-gray-600">{{ t('ph.scmModel') }}</span>
        <label v-for="model in ['dlm', 'ccm', 'tlm']" :key="model" class="flex items-center gap-1 text-xs">
          <input type="radio" v-model="fit.scmModel" :value="model" />
          {{ t('ph.model' + model.charAt(0).toUpperCase() + model.slice(1)) }}
        </label>
      </div>

      <span class="text-xs font-medium text-gray-600">{{ t('fitting.fittableParams') }}</span>
      <div v-if="fit.fittableParams.length > 0" class="mt-1">
        <table class="w-full text-xs border-collapse">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-2 py-1 text-left border-b">{{ t('fitting.fit') }}</th>
              <th class="px-2 py-1 text-left border-b">{{ t('fitting.parameter') }}</th>
              <th class="px-2 py-1 text-left border-b">{{ t('fitting.initialValue') }}</th>
              <th class="px-2 py-1 text-left border-b">{{ t('fitting.lowerBound') }}</th>
              <th class="px-2 py-1 text-left border-b">{{ t('fitting.upperBound') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in fit.fittableParams" :key="p.key" class="hover:bg-gray-50">
              <td class="px-2 py-0.5"><input type="checkbox" v-model="p.isFitted" /></td>
              <td class="px-2 py-0.5 text-gray-700">{{ p.label }}</td>
              <td class="px-2 py-0.5">
                <input v-model.number="p.initialValue" type="number" step="any"
                  class="w-16 border rounded px-1 py-0.5 text-xs" />
              </td>
              <td class="px-2 py-0.5">
                <input v-model.number="p.lowerBound" type="number" step="any"
                  class="w-16 border rounded px-1 py-0.5 text-xs" />
              </td>
              <td class="px-2 py-0.5">
                <input v-model.number="p.upperBound" type="number" step="any"
                  class="w-16 border rounded px-1 py-0.5 text-xs" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Section 3: Fixed parameters -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm mb-3 pt-2 border-t border-gray-100">
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.gasConstant') }}</label>
        <div class="flex items-center gap-1">
          <input v-model.number="fit.gasConstant" type="number" step="any"
            class="w-20 sm:w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.jKmol') }}</span>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.temperature') }}</label>
        <div class="flex items-center gap-1">
          <input v-model.number="fit.temperature" type="number" step="any"
            class="w-20 sm:w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.K') }}</span>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.faradayConstant') }}</label>
        <div class="flex items-center gap-1">
          <input v-model.number="fit.faradayConstant" type="number" step="any"
            class="w-20 sm:w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.Cmol') }}</span>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.specificSurface') }}</label>
        <div class="flex items-center gap-1">
          <input v-model.number="fit.specificSurface" type="number" step="any"
            class="w-20 sm:w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.m2g') }}</span>
        </div>
      </div>
      <!-- ε — DLM/TLM -->
      <div :class="fit.disCls(fit.needsDiffuse)" class="flex items-center justify-between gap-2 transition-opacity">
        <label class="text-gray-600 shrink-0">{{ t('input.permittivity') }}</label>
        <div class="flex items-center gap-1">
          <SciNotationInput v-model:mantissa="fit.epsilonMantissa" v-model:exponent="fit.epsilonExponent" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.c2jdm') }}</span>
        </div>
      </div>
      <!-- c — DLM/TLM -->
      <div :class="fit.disCls(fit.needsDiffuse)" class="flex items-center justify-between gap-2 transition-opacity">
        <label class="text-gray-600 shrink-0">{{ t('input.concentration') }}</label>
        <div class="flex items-center gap-1">
          <SciNotationInput v-model:mantissa="fit.concMantissa" v-model:exponent="fit.concExponent" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.molL') }}</span>
        </div>
      </div>
      <!-- Solid concentration — adsorption only -->
      <div :class="fit.disCls(fit.isAdsorption)" class="flex items-center justify-between gap-2 transition-opacity">
        <label class="text-gray-600 shrink-0">{{ t('ph.solidConcentration') }}</label>
        <div class="flex items-center gap-1">
          <SciNotationInput v-model:mantissa="fit.solidConcMantissa" v-model:exponent="fit.solidConcExponent" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.gl') }}</span>
        </div>
      </div>
    </div>

    <!-- Ion & electrolyte — DLM/TLM -->
    <div :class="fit.disCls(fit.needsDiffuse)" class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm mb-3 pt-2 border-t border-gray-100 transition-opacity">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span class="text-gray-600">{{ t('input.ionType') }}</span>
        <label v-for="ion in ['Li', 'Na', 'K', 'Cs']" :key="ion" class="flex items-center gap-1">
          <input type="radio" v-model="fit.ionType" :value="ion" />
          {{ ion }}
        </label>
      </div>
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span class="text-gray-600">{{ t('input.electrolyte') }}</span>
        <label class="flex items-center gap-1"><input type="radio" v-model="fit.electrolyteType" :value="11" /> 1:1</label>
        <label class="flex items-center gap-1"><input type="radio" v-model="fit.electrolyteType" :value="12" /> 1:2</label>
        <label class="flex items-center gap-1"><input type="radio" v-model="fit.electrolyteType" :value="21" /> 2:1</label>
      </div>
    </div>

    <!-- CCM/TLM capacitance and binding constants -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2 text-sm mb-3 pt-2 border-t border-gray-100">
      <div :class="fit.disCls(fit.scmModel !== 'dlm')" class="flex items-center justify-between gap-1 transition-opacity">
        <label class="text-gray-600 shrink-0">C₁</label>
        <div class="flex items-center gap-1">
          <input v-model.number="fit.C1" type="number" step="0.1" min="0.01"
            class="w-20 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400">F/m²</span>
        </div>
      </div>
      <div :class="fit.disCls(fit.needsTlm)" class="flex items-center justify-between gap-1 transition-opacity">
        <label class="text-gray-600 shrink-0">C₂</label>
        <div class="flex items-center gap-1">
          <input v-model.number="fit.C2" type="number" step="0.1" min="0.01"
            class="w-20 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400">F/m²</span>
        </div>
      </div>
      <div :class="fit.disCls(fit.needsTlm)" class="flex items-center justify-between gap-1 transition-opacity">
        <label class="text-gray-600 shrink-0">log K₊</label>
        <input v-model.number="fit.logKPlus" type="number" step="0.5"
          class="w-20 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
      </div>
      <div :class="fit.disCls(fit.needsTlm)" class="flex items-center justify-between gap-1 transition-opacity">
        <label class="text-gray-600 shrink-0">log K₋</label>
        <input v-model.number="fit.logKMinus" type="number" step="0.5"
          class="w-20 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
      </div>
    </div>

    <!-- Competitive ions list — adsorption only -->
    <div v-if="fit.isAdsorption" class="mb-3 pt-2 border-t border-gray-100">
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs font-medium text-gray-600">{{ t('ph.competitiveIons') }}</span>
        <button @click="fit.addIon()"
          class="px-3 py-1 text-xs bg-blue-50 hover:bg-blue-100 text-blue-600 rounded border border-blue-200 transition-colors">
          + {{ t('ph.addIon') }}
        </button>
      </div>
      <div v-if="fit.competitiveIons.length === 0" class="text-xs text-gray-400 py-2">{{ t('ph.noIons') }}</div>
      <div v-for="ion in fit.competitiveIons" :key="ion.id"
        class="grid grid-cols-5 gap-2 items-end mb-2 bg-gray-50 rounded p-2">
        <div>
          <label class="text-xs text-gray-500">{{ t('ph.ionName') }}</label>
          <input v-model="ion.name" type="text" class="w-full border rounded px-1.5 py-1 text-xs" />
        </div>
        <div>
          <label class="text-xs text-gray-500">z</label>
          <input v-model.number="ion.charge" type="number" step="1" class="w-full border rounded px-1.5 py-1 text-xs" />
        </div>
        <div>
          <label class="text-xs text-gray-500">c (mol/L)</label>
          <SciNotationInput v-model:mantissa="ion.concMantissa" v-model:exponent="ion.concExponent" />
        </div>
        <div>
          <label class="text-xs text-gray-500">log K</label>
          <input v-model.number="ion.logK" type="number" step="0.1" class="w-full border rounded px-1.5 py-1 text-xs" />
        </div>
        <div class="flex items-center justify-center">
          <button @click="fit.removeIon(ion.id)" class="text-red-400 hover:text-red-600 text-xs">✕</button>
        </div>
      </div>
    </div>

    <!-- Section 4: Optimization controls + results -->
    <div class="pt-2 border-t border-gray-100">
      <div class="flex flex-wrap items-end gap-3 mb-3">
        <div class="flex-1 min-w-[80px]">
          <label class="text-xs text-gray-600">{{ t('fitting.maxIterations') }}</label>
          <input v-model.number="fit.maxIterations" type="number" step="100" min="50"
            class="w-full border rounded px-2 py-1.5 text-xs" />
        </div>
        <div class="flex-1 min-w-[80px]">
          <label class="text-xs text-gray-600">{{ t('fitting.restarts') }}</label>
          <input v-model.number="fit.restarts" type="number" step="1" min="1" max="20"
            class="w-full border rounded px-2 py-1.5 text-xs" />
        </div>
        <button
          @click="runOrClear"
          :disabled="fit.computing || fit.experimentalData.length < 2 || !fit.fittableParams.some(p => p.isFitted)"
          class="shrink-0 py-2.5 px-6 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors disabled:opacity-50"
        >
          {{ fit.fittingResult ? t('input.reset') : t('fitting.runFitting') }}
        </button>
      </div>

      <!-- Results -->
      <div v-if="fit.fittingResult" class="bg-gray-50 rounded-lg p-3 space-y-2">
        <div class="flex flex-wrap gap-4 text-sm">
          <div>
            <span class="text-gray-500">{{ t('fitting.rSquared') }}:</span>
            <span class="font-mono font-semibold ml-1">{{ fit.fittingResult.rSquared.toFixed(4) }}</span>
          </div>
          <div>
            <span class="text-gray-500">{{ t('fitting.rmse') }}:</span>
            <span class="font-mono font-semibold ml-1">{{ fit.fittingResult.rmse.toFixed(4) }}</span>
          </div>
          <div>
            <span class="text-gray-500">{{ t('fitting.iterations') }}:</span>
            <span class="font-mono ml-1">{{ fit.fittingResult.iterations }}</span>
          </div>
          <div>
            <span :class="fit.fittingResult.converged ? 'text-green-600' : 'text-orange-500'">
              {{ fit.fittingResult.converged ? t('fitting.converged') : t('fitting.notConverged') }}
            </span>
          </div>
        </div>

        <!-- Best-fit parameter table -->
        <table class="w-full text-xs border-collapse">
          <thead class="bg-white">
            <tr>
              <th class="px-2 py-1 text-left border-b">{{ t('fitting.parameter') }}</th>
              <th class="px-2 py-1 text-left border-b">{{ t('fitting.initialValue') }}</th>
              <th class="px-2 py-1 text-left border-b font-semibold">{{ t('fitting.bestFit') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in fit.fittableParams.filter(p => p.isFitted)" :key="p.key" class="hover:bg-white">
              <td class="px-2 py-0.5 text-gray-700">{{ p.label }}</td>
              <td class="px-2 py-0.5 text-gray-400">{{ p.initialValue.toFixed(3) }}</td>
              <td class="px-2 py-0.5 font-mono font-semibold text-blue-700">
                {{ fit.fittingResult.bestParams[p.key]?.toFixed(4) ?? '—' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Section 5: Comparison chart -->
    <FittingChart />
  </section>
</template>
