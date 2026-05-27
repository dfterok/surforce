import { watch } from 'vue'
import { useParametersStore } from '../stores/parameters'
import { useResultsStore } from '../stores/results'
import { calculate } from '../engine/pipeline'
import { ION_GAMMA } from '../engine/types'
import type { InputParameters } from '../engine/types'

export function useCalculator() {
  const params = useParametersStore()
  const results = useResultsStore()

  function runCalculation() {
    try {
      const ionGamma = ION_GAMMA[params.ionType]

      const input: InputParameters = {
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
        calcMode: params.calcMode,
        geometry: params.geometry,
        sphereRadius1: params.sphereRadius1,
        sphereRadius2: params.sphereRadius2,
        ionType: params.ionType,
        K_hydrophobic: params.enableHydrophobic ? params.KHydrophobic() : 0,
        lambdaHydrophobic: params.lambdaHydrophobic * 1e-9,
        K_acidBase: params.enableAcidBase ? params.KAcidBaseComputed() : 0,
        lambdaAcidBase: params.lambdaAcidBase * 1e-9,
      }

      const result = calculate(input)
      results.setResult(result)
    } catch (e: unknown) {
      results.setError(e instanceof Error ? e.message : String(e))
    }
  }

  watch(
    () => ({
      gasConstant: params.gasConstant,
      temperature: params.temperature,
      faradayConstant: params.faradayConstant,
      cec: params.cec,
      specificSurface: params.specificSurface,
      epsilonMantissa: params.epsilonMantissa,
      epsilonExponent: params.epsilonExponent,
      hamakerMantissa: params.hamakerMantissa,
      hamakerExponent: params.hamakerExponent,
      concMantissa: params.concMantissa,
      concExponent: params.concExponent,
      distance: params.distance,
      calcMode: params.calcMode,
      ionType: params.ionType,
      electrolyteType: params.electrolyteType,
      manualPsi0: params.manualPsi0,
      geometry: params.geometry,
      sphereRadius1: params.sphereRadius1,
      sphereRadius2: params.sphereRadius2,
      enableHydrophobic: params.enableHydrophobic,
      hydrophobicMantissa: params.hydrophobicMantissa,
      hydrophobicExponent: params.hydrophobicExponent,
      lambdaHydrophobic: params.lambdaHydrophobic,
      enableAcidBase: params.enableAcidBase,
      abInputMode: params.abInputMode,
      acidBaseMantissa: params.acidBaseMantissa,
      acidBaseExponent: params.acidBaseExponent,
      lambdaAcidBase: params.lambdaAcidBase,
      contactAngle1: params.contactAngle1,
      contactAngle2: params.contactAngle2,
      gammaLW1: params.gammaLW1,
      gammaLW2: params.gammaLW2,
    }),
    () => { runCalculation() },
    { immediate: true, deep: true },
  )

  return { runCalculation }
}
