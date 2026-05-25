import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { scmSweep, phRange } from '../engine/scm-sweep'
import { phSweep } from '../engine/ph-sweep'
import type { InputParameters, PhSweepRow, ScmSweepRow, ScmModel } from '../engine/types'

const STORAGE_KEY = 'surforce-ph'

function parseNumberList(text: string): number[] {
  return text
    .split(/[,;\s]+/)
    .map(s => s.trim())
    .filter(s => s.length > 0)
    .map(Number)
    .filter(n => !isNaN(n) && n > 0)
}

export const usePhStore = defineStore('ph', () => {
  // Surface chemistry parameters
  const siteDensity = ref(10)     // Ns, μmol/m²
  const pKa1 = ref(4.0)
  const pKa2 = ref(8.0)
  const pHText = ref('3, 5, 7, 9, 11')
  const scmModel = ref<ScmModel>('dlm')

  // SCM concentration parameters
  const solidConcMantissa = ref(10)    // 固相浓度 mantissa (g/L)
  const solidConcExponent = ref(0)     // 固相浓度 exponent
  const adsorbateConcMantissa = ref(1) // 被吸附物浓度 mantissa (mol/L)
  const adsorbateConcExponent = ref(-4)// 被吸附物浓度 exponent

  // CCM / TLM parameters
  const C1 = ref(1.0)            // F/m²
  const C2 = ref(0.2)            // F/m²
  const logKPlus = ref(-1.0)     // cation binding constant
  const logKMinus = ref(-5.0)    // anion binding constant

  const pHValues = computed(() => parseNumberList(pHText.value))

  // Derived concentration values
  const solidConcentration = () => solidConcMantissa.value * Math.pow(10, solidConcExponent.value) // g/L
  const adsorbateConcentration = () => adsorbateConcMantissa.value * Math.pow(10, adsorbateConcExponent.value) // mol/L

  // pH-force results (from pipeline)
  const results = ref<PhSweepRow[]>([])
  const computing = ref(false)

  // SCM results (speciation + charge curves)
  const scmResults = ref<ScmSweepRow[]>([])

  function runPhSweep(baseParams: InputParameters) {
    if (pHValues.value.length === 0) return
    computing.value = true
    try {
      const params: InputParameters = {
        ...baseParams,
        calcMode: 'equation',
        Ns: siteDensity.value,
        pKa1: pKa1.value,
        pKa2: pKa2.value,
      }
      results.value = phSweep(params, pHValues.value)

      // Also run SCM sweep for speciation/charge curves (dense pH range)
      const continuousPH = phRange(2, 12, 200)
      const scmParams: InputParameters = {
        ...baseParams,
        calcMode: 'equation',
        scmModel: scmModel.value,
        Ns: siteDensity.value,
        pKa1: pKa1.value,
        pKa2: pKa2.value,
        C1: C1.value,
        C2: C2.value,
        logKPlus: logKPlus.value,
        logKMinus: logKMinus.value,
      }
      scmResults.value = scmSweep(scmParams, continuousPH)
    } finally {
      computing.value = false
    }
  }

  function clearResults() {
    results.value = []
    scmResults.value = []
  }

  function saveToStorage() {
    const data = {
      siteDensity: siteDensity.value,
      pKa1: pKa1.value,
      pKa2: pKa2.value,
      pHText: pHText.value,
      scmModel: scmModel.value,
      C1: C1.value,
      C2: C2.value,
      logKPlus: logKPlus.value,
      logKMinus: logKMinus.value,
      solidConcMantissa: solidConcMantissa.value,
      solidConcExponent: solidConcExponent.value,
      adsorbateConcMantissa: adsorbateConcMantissa.value,
      adsorbateConcExponent: adsorbateConcExponent.value,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }

  function loadFromStorage() {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    try {
      const data = JSON.parse(raw)
      if (data.siteDensity != null) siteDensity.value = data.siteDensity
      if (data.pKa1 != null) pKa1.value = data.pKa1
      if (data.pKa2 != null) pKa2.value = data.pKa2
      if (data.pHText) pHText.value = data.pHText
      if (data.scmModel) scmModel.value = data.scmModel
      if (data.C1 != null) C1.value = data.C1
      if (data.C2 != null) C2.value = data.C2
      if (data.logKPlus != null) logKPlus.value = data.logKPlus
      if (data.logKMinus != null) logKMinus.value = data.logKMinus
      if (data.solidConcMantissa != null) solidConcMantissa.value = data.solidConcMantissa
      if (data.solidConcExponent != null) solidConcExponent.value = data.solidConcExponent
      if (data.adsorbateConcMantissa != null) adsorbateConcMantissa.value = data.adsorbateConcMantissa
      if (data.adsorbateConcExponent != null) adsorbateConcExponent.value = data.adsorbateConcExponent
    } catch { /* ignore corrupt data */ }
  }

  watch([siteDensity, pKa1, pKa2, pHText, scmModel, C1, C2, logKPlus, logKMinus,
    solidConcMantissa, solidConcExponent, adsorbateConcMantissa, adsorbateConcExponent], saveToStorage)

  return {
    siteDensity, pKa1, pKa2, pHText, pHValues,
    scmModel, C1, C2, logKPlus, logKMinus,
    solidConcMantissa, solidConcExponent, adsorbateConcMantissa, adsorbateConcExponent,
    solidConcentration, adsorbateConcentration,
    results, scmResults, computing,
    runPhSweep, clearResults, loadFromStorage,
  }
})
