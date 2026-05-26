import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { phSweep } from '../engine/ph-sweep'
import { DEFAULTS, sciNotation } from '../engine/constants'
import type { InputParameters, PhSweepRow, ScmSweepRow, ScmModel, ScmMode, CompetitiveIon, CompetitiveSweepRow } from '../engine/types'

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
  // Physical constants
  const gasConstant = ref(DEFAULTS.R)
  const temperature = ref(DEFAULTS.T)
  const faradayConstant = ref(DEFAULTS.F)

  // Surface / material properties
  const cec = ref(0)                     // cmol/kg — 0 for oxides in SCM
  const specificSurface = ref(DEFAULTS.S)

  // Scientific notation inputs
  const epsilonMantissa = ref(DEFAULTS.epsilonMantissa)
  const epsilonExponent = ref(DEFAULTS.epsilonExponent)
  const hamakerMantissa = ref(DEFAULTS.aeffMantissa)
  const hamakerExponent = ref(DEFAULTS.aeffExponent)
  const concMantissa = ref(DEFAULTS.cMantissa)
  const concExponent = ref(DEFAULTS.cExponent)

  // Distance (nm)
  const distance = ref(1)

  // Ion & electrolyte
  const ionType = ref('Na')
  const electrolyteType = ref(11)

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

  // SCM analysis mode
  const scmMode = ref<ScmMode>('protonation')
  const competitiveIons = ref<CompetitiveIon[]>([])
  const competitiveResults = ref<CompetitiveSweepRow[]>([])

  function addIon() {
    const id = 'ion_' + Date.now()
    competitiveIons.value.push({
      id,
      name: 'M²⁺',
      charge: 2,
      logK: 0,
      concMantissa: 1,
      concExponent: -5,
    })
  }

  function removeIon(id: string) {
    competitiveIons.value = competitiveIons.value.filter(ion => ion.id !== id)
  }

  const pHValues = computed(() => parseNumberList(pHText.value))

  // Derived values
  const permittivity = () => sciNotation(epsilonMantissa.value, epsilonExponent.value)  // F/m
  const hamakerConstant = () => sciNotation(hamakerMantissa.value, hamakerExponent.value)  // J
  const concentration = () => sciNotation(concMantissa.value, concExponent.value)  // mol/L
  const distanceInternal = () => distance.value * 1e-9  // nm → m
  const solidConcentration = () => solidConcMantissa.value * Math.pow(10, solidConcExponent.value) // g/L
  const adsorbateConcentration = () => adsorbateConcMantissa.value * Math.pow(10, adsorbateConcExponent.value) // mol/L

  // pH-force results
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
      gasConstant: gasConstant.value,
      temperature: temperature.value,
      faradayConstant: faradayConstant.value,
      cec: cec.value,
      specificSurface: specificSurface.value,
      epsilonMantissa: epsilonMantissa.value,
      epsilonExponent: epsilonExponent.value,
      hamakerMantissa: hamakerMantissa.value,
      hamakerExponent: hamakerExponent.value,
      concMantissa: concMantissa.value,
      concExponent: concExponent.value,
      distance: distance.value,
      ionType: ionType.value,
      electrolyteType: electrolyteType.value,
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
      scmMode: scmMode.value,
      competitiveIons: competitiveIons.value,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }

  function loadFromStorage() {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    try {
      const data = JSON.parse(raw)
      if (data.gasConstant != null) gasConstant.value = data.gasConstant
      if (data.temperature != null) temperature.value = data.temperature
      if (data.faradayConstant != null) faradayConstant.value = data.faradayConstant
      if (data.cec != null) cec.value = data.cec
      if (data.specificSurface != null) specificSurface.value = data.specificSurface
      if (data.epsilonMantissa != null) epsilonMantissa.value = data.epsilonMantissa
      if (data.epsilonExponent != null) epsilonExponent.value = data.epsilonExponent
      if (data.hamakerMantissa != null) hamakerMantissa.value = data.hamakerMantissa
      if (data.hamakerExponent != null) hamakerExponent.value = data.hamakerExponent
      if (data.concMantissa != null) concMantissa.value = data.concMantissa
      if (data.concExponent != null) concExponent.value = data.concExponent
      if (data.distance != null) distance.value = data.distance
      if (data.ionType) ionType.value = data.ionType
      if (data.electrolyteType != null) electrolyteType.value = data.electrolyteType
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
      if (data.scmMode) scmMode.value = data.scmMode
      if (data.competitiveIons) competitiveIons.value = data.competitiveIons
    } catch { /* ignore corrupt data */ }
  }

  watch([
    gasConstant, temperature, faradayConstant, cec, specificSurface,
    epsilonMantissa, epsilonExponent, hamakerMantissa, hamakerExponent,
    concMantissa, concExponent, distance, ionType, electrolyteType,
    siteDensity, pKa1, pKa2, pHText, scmModel, C1, C2, logKPlus, logKMinus,
    solidConcMantissa, solidConcExponent, adsorbateConcMantissa, adsorbateConcExponent,
    scmMode, competitiveIons,
  ], saveToStorage)

  return {
    // Physical constants
    gasConstant, temperature, faradayConstant,
    // Surface / material
    cec, specificSurface,
    // Scientific notation
    epsilonMantissa, epsilonExponent, hamakerMantissa, hamakerExponent,
    concMantissa, concExponent,
    // Distance
    distance,
    // Ion & electrolyte
    ionType, electrolyteType,
    // Surface chemistry
    siteDensity, pKa1, pKa2, pHText, pHValues,
    scmModel, C1, C2, logKPlus, logKMinus,
    solidConcMantissa, solidConcExponent, adsorbateConcMantissa, adsorbateConcExponent,
    // Derived
    permittivity, hamakerConstant, concentration, distanceInternal,
    solidConcentration, adsorbateConcentration,
    // Results
    results, scmResults, computing,
    competitiveIons, competitiveResults, scmMode,
    // Actions
    runPhSweep, clearResults, loadFromStorage,
    addIon, removeIon,
  }
})
