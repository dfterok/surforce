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
        epsilon: params.permittivity(),  // F/m (SI)
        A: params.hamakerConstant(),
        c: params.concentration(),       // mol/L (pipeline converts to mol/m³)
        d: params.distanceInternal(),    // m (SI)
        Z: ionGamma,
        psi0_manual: params.manualPsi0,
        elect: params.electrolyteType,
        calcMode: params.calcMode,
        geometry: 'plate-plate',
        sphereRadius1: 0,
        sphereRadius2: 0,
        ionType: params.ionType,
      }

      const result = calculate(input)
      results.setResult(result)
    } catch (e: unknown) {
      results.setError(e instanceof Error ? e.message : String(e))
    }
  }

  // Auto-calculate whenever any parameter changes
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
    }),
    () => { runCalculation() },
    { immediate: true, deep: true },
  )

  return { runCalculation }
}
