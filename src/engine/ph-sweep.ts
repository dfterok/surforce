import { calculate } from './pipeline'
import type { InputParameters, PhSweepRow } from './types'

export function phSweep(
  baseParams: InputParameters,
  pHValues: number[],
): PhSweepRow[] {
  return pHValues.map(pH => {
    const params = { ...baseParams, calcMode: 'ph' as const, pH }
    return { pH, result: calculate(params) }
  })
}
