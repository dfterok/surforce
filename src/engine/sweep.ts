import { calculate } from './pipeline'
import type { InputParameters, CalculationResult } from './types'

export interface SweepPoint {
  d: number // nm
  result: CalculationResult
}

export interface SweepCurve {
  c: number // mol/L
  curve: SweepPoint[]
}

function logSpace(min: number, max: number, n: number): number[] {
  const logMin = Math.log10(min)
  const logMax = Math.log10(max)
  const step = (logMax - logMin) / (n - 1)
  return Array.from({ length: n }, (_, i) => Math.pow(10, logMin + step * i))
}

export function sweepDistance(
  baseParams: InputParameters,
  dMin: number, // nm
  dMax: number, // nm
  nPoints: number,
): SweepPoint[] {
  const distances = logSpace(dMin, dMax, nPoints)
  return distances.map(d => {
    const params = { ...baseParams, d: d * 1e-9 } // nm → m
    return { d, result: calculate(params) }
  })
}

export function sweepMultiConcentration(
  baseParams: InputParameters,
  concentrations: number[], // mol/L
  dMin: number,
  dMax: number,
  nPoints: number,
): SweepCurve[] {
  return concentrations.map(c => {
    const params = { ...baseParams, c }
    return { c, curve: sweepDistance(params, dMin, dMax, nPoints) }
  })
}
