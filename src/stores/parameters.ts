import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import type { ElectrolyteType, IonType, CalcMode } from '../engine/types'
import { ElectrolyteType as ET, IonType as IT, CalcMode as CM } from '../engine/types'
import { DEFAULTS, sciNotation } from '../engine/constants'

export const useParametersStore = defineStore('parameters', () => {
  // Physical constants
  const gasConstant = ref(DEFAULTS.R)
  const temperature = ref(DEFAULTS.T)
  const faradayConstant = ref(DEFAULTS.F)
  const cec = ref(DEFAULTS.CEC)
  const specificSurface = ref(DEFAULTS.S)

  // Scientific notation inputs
  const epsilonMantissa = ref(DEFAULTS.epsilonMantissa)
  const epsilonExponent = ref(DEFAULTS.epsilonExponent)
  const hamakerMantissa = ref(DEFAULTS.aeffMantissa)
  const hamakerExponent = ref(DEFAULTS.aeffExponent)
  const concMantissa = ref(DEFAULTS.cMantissa)
  const concExponent = ref(DEFAULTS.cExponent)

  // Distance (nm, converted to meters in calculation)
  const distance = ref(DEFAULTS.x) // nm

  // Mode & type selections
  const calcMode = ref<CalcMode>(CM.Equation)
  const ionType = ref<IonType>(IT.Na)
  const electrolyteType = ref<ElectrolyteType>(ET.E11)

  // Manual surface potential
  const manualPsi0 = ref(DEFAULTS.psi0_manual)

  // Derived values
  const permittivity = () => sciNotation(epsilonMantissa.value, epsilonExponent.value)
  const hamakerConstant = () => sciNotation(hamakerMantissa.value, hamakerExponent.value)
  const concentration = () => sciNotation(concMantissa.value, concExponent.value) // mol/L
  const concentrationSI = () => concentration() * 1000 // mol/m³
  const distanceInternal = () => distance.value * 1e-9 // nm → m

  // Persistence
  const STORAGE_KEY = 'surforce-parameters'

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
      calcMode: calcMode.value,
      ionType: ionType.value,
      electrolyteType: electrolyteType.value,
      manualPsi0: manualPsi0.value,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }

  function loadFromStorage() {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    try {
      const data = JSON.parse(raw)
      if (data.gasConstant !== undefined) gasConstant.value = data.gasConstant
      if (data.temperature !== undefined) temperature.value = data.temperature
      if (data.faradayConstant !== undefined) faradayConstant.value = data.faradayConstant
      if (data.cec !== undefined) cec.value = data.cec
      if (data.specificSurface !== undefined) specificSurface.value = data.specificSurface
      if (data.epsilonMantissa !== undefined) epsilonMantissa.value = data.epsilonMantissa
      if (data.epsilonExponent !== undefined) epsilonExponent.value = data.epsilonExponent
      if (data.hamakerMantissa !== undefined) hamakerMantissa.value = data.hamakerMantissa
      if (data.hamakerExponent !== undefined) hamakerExponent.value = data.hamakerExponent
      if (data.concMantissa !== undefined) concMantissa.value = data.concMantissa
      if (data.concExponent !== undefined) concExponent.value = data.concExponent
      if (data.distance !== undefined) distance.value = data.distance
      if (data.calcMode) calcMode.value = data.calcMode
      if (data.ionType) ionType.value = data.ionType
      if (data.electrolyteType !== undefined) electrolyteType.value = data.electrolyteType
      if (data.manualPsi0 !== undefined) manualPsi0.value = data.manualPsi0
    } catch { /* ignore corrupt data */ }
  }

  // Auto-save on any change
  watch([
    gasConstant, temperature, faradayConstant, cec, specificSurface,
    epsilonMantissa, epsilonExponent, hamakerMantissa, hamakerExponent,
    concMantissa, concExponent, distance, calcMode, ionType,
    electrolyteType, manualPsi0,
  ], saveToStorage, { deep: true })

  return {
    gasConstant, temperature, faradayConstant, cec, specificSurface,
    epsilonMantissa, epsilonExponent, hamakerMantissa, hamakerExponent,
    concMantissa, concExponent, distance, calcMode, ionType,
    electrolyteType, manualPsi0,
    permittivity, hamakerConstant, concentration, concentrationSI, distanceInternal,
    loadFromStorage,
  }
})
