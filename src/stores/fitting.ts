import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import * as XLSX from 'xlsx'
import { ION_GAMMA } from '../engine/types'
import { DEFAULTS, sciNotation } from '../engine/constants'
import { runFitting } from '../engine/scm-fitting'
import type {
  FittingDataType, ExperimentalDataPoint, FittableParam,
  FittingConfig, FittingResult, ScmModel, ScmMode, CompetitiveIon,
} from '../engine/types'

const STORAGE_KEY = 'surforce-fitting'

export const useFittingStore = defineStore('fitting', () => {
  // Data type
  const dataType = ref<FittingDataType>('adsorption')

  // Experimental data
  const experimentalData = ref<ExperimentalDataPoint[]>([])

  // Model selection
  const scmModel = ref<ScmModel>('dlm')

  // Fixed physical parameters
  const gasConstant = ref(DEFAULTS.R)
  const temperature = ref(DEFAULTS.T)
  const faradayConstant = ref(DEFAULTS.F)
  const specificSurface = ref(DEFAULTS.S)
  const epsilonMantissa = ref(DEFAULTS.epsilonMantissa)
  const epsilonExponent = ref(DEFAULTS.epsilonExponent)
  const concMantissa = ref(DEFAULTS.cMantissa)
  const concExponent = ref(DEFAULTS.cExponent)
  const ionType = ref('Na')
  const electrolyteType = ref(11)
  const solidConcMantissa = ref(10)
  const solidConcExponent = ref(0)

  // SCM model params (initial values for fitting)
  const siteDensity = ref(10)
  const pKa1 = ref(4.0)
  const pKa2 = ref(8.0)
  const C1 = ref(1.0)
  const C2 = ref(0.2)
  const logKPlus = ref(-1.0)
  const logKMinus = ref(-5.0)

  // Competitive ions (for adsorption fitting)
  const competitiveIons = ref<CompetitiveIon[]>([])

  // Fittable parameters
  const fittableParams = ref<FittableParam[]>([])

  // Optimization settings
  const maxIterations = ref(500)
  const tolerance = ref(1e-8)
  const restarts = ref(3)

  // State
  const fittingResult = ref<FittingResult | null>(null)
  const computing = ref(false)

  // Derived
  const permittivity = () => sciNotation(epsilonMantissa.value, epsilonExponent.value)
  const concentration = () => sciNotation(concMantissa.value, concExponent.value)
  const solidConcentration = () => solidConcMantissa.value * Math.pow(10, solidConcExponent.value)

  const needsDiffuse = computed(() => scmModel.value !== 'ccm')
  const needsTlm = computed(() => scmModel.value === 'tlm')
  const isAdsorption = computed(() => dataType.value === 'adsorption')

  function disCls(active: boolean) {
    return active ? '' : 'opacity-40 pointer-events-none'
  }

  // Data management
  function addDataRow() {
    experimentalData.value.push({ pH: 7, value: 50 })
  }

  function removeDataRow(index: number) {
    experimentalData.value.splice(index, 1)
  }

  async function importFile(file: File): Promise<{ success: boolean; message: string }> {
    try {
      const buffer = await file.arrayBuffer()
      const workbook = XLSX.read(new Uint8Array(buffer), { type: 'array' })
      const sheet = workbook.Sheets[workbook.SheetNames[0]]
      const json = XLSX.utils.sheet_to_json<Record<string, any>>(sheet)

      if (json.length === 0) return { success: false, message: 'File is empty' }

      const points: ExperimentalDataPoint[] = []
      for (const row of json) {
        const keys = Object.keys(row)
        const phKey = keys.find(k => /^(ph|pH|PH)$/i.test(k.trim())) ?? keys[0]
        const valKey = keys.find(k => /^(value|adsorption|charge|sigma|percent|%)$/i.test(k.trim())) ?? keys[1] ?? keys[0]

        const pH = Number(row[phKey])
        const value = Number(row[valKey])
        if (!isNaN(pH) && !isNaN(value) && pH >= 0 && pH <= 14) {
          points.push({ pH, value })
        }
      }

      if (points.length === 0) return { success: false, message: 'No valid data found. Use columns: pH, value' }

      experimentalData.value = points
      return { success: true, message: `Imported ${points.length} data points` }
    } catch (e) {
      return { success: false, message: `Parse error: ${(e as Error).message}` }
    }
  }

  // Ion management
  function addIon() {
    competitiveIons.value.push({
      id: 'ion_' + Date.now(),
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

  // Build default fittable params based on model and data type
  function rebuildFittableParams() {
    const prev: Record<string, FittableParam> = {}
    for (const p of fittableParams.value) prev[p.key] = p

    const params: FittableParam[] = [
      makeParam(prev, 'pKa1', 'pKa₁', pKa1.value, 0, 14),
      makeParam(prev, 'pKa2', 'pKa₂', pKa2.value, 0, 14),
      makeParam(prev, 'Ns', 'Ns — surface site density (μmol/m²)', siteDensity.value, 0.1, 100),
    ]

    if (scmModel.value !== 'dlm') {
      params.push(makeParam(prev, 'C1', 'C₁ (F/m²)', C1.value, 0.01, 10))
    }
    if (scmModel.value === 'tlm') {
      params.push(
        makeParam(prev, 'C2', 'C₂ (F/m²)', C2.value, 0.01, 10),
        makeParam(prev, 'logKPlus', 'log K₊', logKPlus.value, -10, 10),
        makeParam(prev, 'logKMinus', 'log K₋', logKMinus.value, -10, 10),
      )
    }

    // For adsorption fitting, add logK for each ion
    if (isAdsorption.value) {
      for (const ion of competitiveIons.value) {
        params.push(makeParam(prev, `logK_${ion.id}`, `log K (${ion.name})`, ion.logK, -10, 10))
      }
    }

    fittableParams.value = params
  }

  function makeParam(
    prev: Record<string, FittableParam>,
    key: string, label: string,
    defaultValue: number, lo: number, hi: number,
  ): FittableParam {
    const existing = prev[key]
    return {
      key, label,
      initialValue: existing?.initialValue ?? defaultValue,
      lowerBound: lo, upperBound: hi,
      isFitted: existing?.isFitted ?? false,
    }
  }

  // Build config for engine
  function buildConfig(): FittingConfig {
    const ionGamma = ION_GAMMA[ionType.value as keyof typeof ION_GAMMA] ?? 1.11

    // For adsorption, substitute ion logK from fittable params
    const ions = isAdsorption.value ? competitiveIons.value.map(ion => {
      const logKParam = fittableParams.value.find(p => p.key === `logK_${ion.id}`)
      return { ...ion, logK: logKParam?.initialValue ?? ion.logK }
    }) : []

    return {
      dataType: dataType.value,
      model: scmModel.value,
      mode: isAdsorption.value ? 'competitive' : 'protonation',
      R: gasConstant.value, T: temperature.value, F: faradayConstant.value,
      CEC: 0, S: specificSurface.value,
      epsilon: permittivity(), c: concentration(),
      Z: ionGamma, elect: electrolyteType.value as any,
      ionType: ionType.value,
      Ns: siteDensity.value, pKa1: pKa1.value, pKa2: pKa2.value,
      C1: C1.value, C2: C2.value,
      logKPlus: logKPlus.value, logKMinus: logKMinus.value,
      ions, solidConc: solidConcentration(),
      params: fittableParams.value,
      maxIterations: maxIterations.value,
      tolerance: tolerance.value,
      restarts: restarts.value,
    }
  }

  // Run fitting
  function runFittingAction() {
    if (experimentalData.value.length < 2) return
    if (!fittableParams.value.some(p => p.isFitted)) return
    if (isAdsorption.value && competitiveIons.value.length === 0) return

    computing.value = true
    try {
      const config = buildConfig()
      fittingResult.value = runFitting(config, experimentalData.value)

      // Update store params from best fit
      for (const p of fittableParams.value) {
        const fitted = fittingResult.value.bestParams[p.key]
        if (fitted !== undefined) p.initialValue = fitted
      }
    } finally {
      computing.value = false
    }
  }

  function clearResults() {
    fittingResult.value = null
  }

  function clearData() {
    experimentalData.value = []
    fittingResult.value = null
  }

  // Persistence
  function saveToStorage() {
    const data = {
      dataType: dataType.value,
      experimentalData: experimentalData.value,
      scmModel: scmModel.value,
      gasConstant: gasConstant.value, temperature: temperature.value, faradayConstant: faradayConstant.value,
      specificSurface: specificSurface.value,
      epsilonMantissa: epsilonMantissa.value, epsilonExponent: epsilonExponent.value,
      concMantissa: concMantissa.value, concExponent: concExponent.value,
      ionType: ionType.value, electrolyteType: electrolyteType.value,
      solidConcMantissa: solidConcMantissa.value, solidConcExponent: solidConcExponent.value,
      siteDensity: siteDensity.value, pKa1: pKa1.value, pKa2: pKa2.value,
      C1: C1.value, C2: C2.value, logKPlus: logKPlus.value, logKMinus: logKMinus.value,
      competitiveIons: competitiveIons.value,
      fittableParams: fittableParams.value,
      maxIterations: maxIterations.value, tolerance: tolerance.value, restarts: restarts.value,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }

  function loadFromStorage() {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    try {
      const d = JSON.parse(raw)
      if (d.dataType) dataType.value = d.dataType
      if (d.experimentalData) experimentalData.value = d.experimentalData
      if (d.scmModel) scmModel.value = d.scmModel
      if (d.gasConstant != null) gasConstant.value = d.gasConstant
      if (d.temperature != null) temperature.value = d.temperature
      if (d.faradayConstant != null) faradayConstant.value = d.faradayConstant
      if (d.specificSurface != null) specificSurface.value = d.specificSurface
      if (d.epsilonMantissa != null) epsilonMantissa.value = d.epsilonMantissa
      if (d.epsilonExponent != null) epsilonExponent.value = d.epsilonExponent
      if (d.concMantissa != null) concMantissa.value = d.concMantissa
      if (d.concExponent != null) concExponent.value = d.concExponent
      if (d.ionType) ionType.value = d.ionType
      if (d.electrolyteType != null) electrolyteType.value = d.electrolyteType
      if (d.solidConcMantissa != null) solidConcMantissa.value = d.solidConcMantissa
      if (d.solidConcExponent != null) solidConcExponent.value = d.solidConcExponent
      if (d.siteDensity != null) siteDensity.value = d.siteDensity
      if (d.pKa1 != null) pKa1.value = d.pKa1
      if (d.pKa2 != null) pKa2.value = d.pKa2
      if (d.C1 != null) C1.value = d.C1
      if (d.C2 != null) C2.value = d.C2
      if (d.logKPlus != null) logKPlus.value = d.logKPlus
      if (d.logKMinus != null) logKMinus.value = d.logKMinus
      if (d.competitiveIons) competitiveIons.value = d.competitiveIons
      if (d.fittableParams) fittableParams.value = d.fittableParams
      if (d.maxIterations != null) maxIterations.value = d.maxIterations
      if (d.tolerance != null) tolerance.value = d.tolerance
      if (d.restarts != null) restarts.value = d.restarts
    } catch { /* ignore corrupt data */ }
  }

  watch([
    dataType, scmModel,
    gasConstant, temperature, faradayConstant, specificSurface,
    epsilonMantissa, epsilonExponent, concMantissa, concExponent,
    ionType, electrolyteType, solidConcMantissa, solidConcExponent,
    siteDensity, pKa1, pKa2, C1, C2, logKPlus, logKMinus,
    competitiveIons, fittableParams,
    maxIterations, tolerance, restarts, experimentalData,
  ], saveToStorage)

  return {
    dataType, experimentalData, scmModel,
    gasConstant, temperature, faradayConstant, specificSurface,
    epsilonMantissa, epsilonExponent, concMantissa, concExponent,
    ionType, electrolyteType, solidConcMantissa, solidConcExponent,
    siteDensity, pKa1, pKa2, C1, C2, logKPlus, logKMinus,
    competitiveIons, fittableParams,
    maxIterations, tolerance, restarts,
    fittingResult, computing,
    needsDiffuse, needsTlm, isAdsorption, disCls,
    permittivity, concentration, solidConcentration,
    addDataRow, removeDataRow, importFile,
    addIon, removeIon,
    rebuildFittableParams, runFittingAction,
    clearResults, clearData, loadFromStorage,
  }
})
