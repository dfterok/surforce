import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import type { ElectrolyteType, IonType, CalcMode } from '../engine/types'
import { ElectrolyteType as ET, IonType as IT, CalcMode as CM, GeometryType } from '../engine/types'
import { DEFAULTS, sciNotation } from '../engine/constants'
import { contactAngleToAB, WATER_SURFACE_ENERGY } from '../engine/forces/ab-contact-angle'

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

  // Geometry
  const geometry = ref<GeometryType>(GeometryType.PlatePlate)
  const sphereRadius1 = ref(100) // nm
  const sphereRadius2 = ref(100) // nm

  // XDLVO — Hydrophobic force
  const enableHydrophobic = ref(false)
  const hydrophobicMantissa = ref(5.4426)
  const hydrophobicExponent = ref(-18)
  const lambdaHydrophobic = ref(100) // nm

  // XDLVO — Lewis acid-base force
  const enableAcidBase = ref(false)
  const abInputMode = ref<'direct' | 'contactAngle'>('direct')
  const acidBaseMantissa = ref(1.0)
  const acidBaseExponent = ref(10)
  const lambdaAcidBase = ref(0.6) // nm
  // Contact angle mode parameters
  const contactAngle1 = ref(30)    // degrees
  const contactAngle2 = ref(60)    // degrees
  const gammaLW1 = ref(40)         // mJ/m², surface 1 LW component
  const gammaLW2 = ref(30)         // mJ/m², surface 2 LW component

  // Derived values
  const permittivity = () => sciNotation(epsilonMantissa.value, epsilonExponent.value)
  const hamakerConstant = () => sciNotation(hamakerMantissa.value, hamakerExponent.value)
  const concentration = () => sciNotation(concMantissa.value, concExponent.value) // mol/L
  const concentrationSI = () => concentration() * 1000 // mol/m³
  const distanceInternal = () => distance.value * 1e-9 // nm → m
  const KHydrophobic = () => sciNotation(hydrophobicMantissa.value, hydrophobicExponent.value)
  const KAcidBase = () => sciNotation(acidBaseMantissa.value, acidBaseExponent.value)

  /** Compute K_AB from contact angles when in contact angle mode */
  const KAcidBaseComputed = () => {
    if (abInputMode.value === 'contactAngle') {
      const result = contactAngleToAB(
        contactAngle1.value, contactAngle2.value,
        gammaLW1.value, gammaLW2.value,
      )
      return result.K_AB
    }
    return KAcidBase()
  }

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
      geometry: geometry.value,
      sphereRadius1: sphereRadius1.value,
      sphereRadius2: sphereRadius2.value,
      enableHydrophobic: enableHydrophobic.value,
      hydrophobicMantissa: hydrophobicMantissa.value,
      hydrophobicExponent: hydrophobicExponent.value,
      lambdaHydrophobic: lambdaHydrophobic.value,
      enableAcidBase: enableAcidBase.value,
      abInputMode: abInputMode.value,
      acidBaseMantissa: acidBaseMantissa.value,
      acidBaseExponent: acidBaseExponent.value,
      lambdaAcidBase: lambdaAcidBase.value,
      contactAngle1: contactAngle1.value,
      contactAngle2: contactAngle2.value,
      gammaLW1: gammaLW1.value,
      gammaLW2: gammaLW2.value,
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
      if (data.geometry) geometry.value = data.geometry
      if (data.sphereRadius1 !== undefined) sphereRadius1.value = data.sphereRadius1
      if (data.sphereRadius2 !== undefined) sphereRadius2.value = data.sphereRadius2
      if (data.enableHydrophobic !== undefined) enableHydrophobic.value = data.enableHydrophobic
      if (data.hydrophobicMantissa !== undefined) hydrophobicMantissa.value = data.hydrophobicMantissa
      if (data.hydrophobicExponent !== undefined) hydrophobicExponent.value = data.hydrophobicExponent
      if (data.lambdaHydrophobic !== undefined) lambdaHydrophobic.value = data.lambdaHydrophobic
      if (data.enableAcidBase !== undefined) enableAcidBase.value = data.enableAcidBase
      if (data.abInputMode) abInputMode.value = data.abInputMode
      if (data.acidBaseMantissa !== undefined) acidBaseMantissa.value = data.acidBaseMantissa
      if (data.acidBaseExponent !== undefined) acidBaseExponent.value = data.acidBaseExponent
      if (data.lambdaAcidBase !== undefined) lambdaAcidBase.value = data.lambdaAcidBase
      if (data.contactAngle1 !== undefined) contactAngle1.value = data.contactAngle1
      if (data.contactAngle2 !== undefined) contactAngle2.value = data.contactAngle2
      if (data.gammaLW1 !== undefined) gammaLW1.value = data.gammaLW1
      if (data.gammaLW2 !== undefined) gammaLW2.value = data.gammaLW2
    } catch { /* ignore corrupt data */ }
  }

  // Auto-save on any change
  watch([
    gasConstant, temperature, faradayConstant, cec, specificSurface,
    epsilonMantissa, epsilonExponent, hamakerMantissa, hamakerExponent,
    concMantissa, concExponent, distance, calcMode, ionType,
    electrolyteType, manualPsi0, geometry, sphereRadius1, sphereRadius2,
    enableHydrophobic, hydrophobicMantissa, hydrophobicExponent, lambdaHydrophobic,
    enableAcidBase, abInputMode, acidBaseMantissa, acidBaseExponent, lambdaAcidBase,
    contactAngle1, contactAngle2, gammaLW1, gammaLW2,
  ], saveToStorage, { deep: true })

  return {
    gasConstant, temperature, faradayConstant, cec, specificSurface,
    epsilonMantissa, epsilonExponent, hamakerMantissa, hamakerExponent,
    concMantissa, concExponent, distance, calcMode, ionType,
    electrolyteType, manualPsi0,
    geometry, sphereRadius1, sphereRadius2,
    enableHydrophobic, hydrophobicMantissa, hydrophobicExponent, lambdaHydrophobic,
    enableAcidBase, abInputMode, acidBaseMantissa, acidBaseExponent, lambdaAcidBase,
    contactAngle1, contactAngle2, gammaLW1, gammaLW2,
    permittivity, hamakerConstant, concentration, concentrationSI, distanceInternal,
    KHydrophobic, KAcidBase, KAcidBaseComputed,
    loadFromStorage,
  }
})
