/**
 * Colloidal Stability Analysis
 *
 * Analyzes force-distance or energy-distance curves to extract:
 *   - Energy barrier height (V_max)
 *   - Primary minimum (V₁_min)
 *   - Secondary minimum (V₂_min)
 *   - Critical coagulation concentration (CCC)
 *   - Stability ratio (W)
 *   - Stability regime classification
 */

import { calculate } from './pipeline'
import { forceToEnergy } from './geometry/derjaguin'
import { GeometryType } from './types'
import type { InputParameters } from './types'

export interface StabilityMetrics {
  /** Maximum energy barrier height (J or J/m² for plate-plate) */
  energyBarrier: number | null
  /** Distance at energy barrier (nm) */
  barrierDistance: number | null
  /** Primary minimum energy (J) */
  primaryMinimum: number | null
  /** Secondary minimum energy (J) */
  secondaryMinimum: number | null
  /** Distance at secondary minimum (nm) */
  secondaryMinDistance: number | null
  /** Critical coagulation concentration (mol/L) */
  ccc: number | null
  /** Stability ratio W = exp(V_max / k_BT) */
  stabilityRatio: number | null
  /** Stability regime classification */
  regime: 'stable' | 'slow' | 'fast' | 'no-barrier'
}

const kB = 1.380649e-23 // J/K

function logSpace(min: number, max: number, n: number): number[] {
  const logMin = Math.log10(min)
  const logMax = Math.log10(max)
  const step = (logMax - logMin) / (n - 1)
  return Array.from({ length: n }, (_, i) => Math.pow(10, logMin + step * i))
}

/**
 * Build energy-distance curve from input parameters.
 * For plate-plate: returns energy per unit area (J/m²) by integrating pressure.
 * For sphere geometries: returns total interaction energy (J) via Derjaguin.
 */
export function buildEnergyCurve(
  baseParams: InputParameters,
  dMin: number = 0.2,  // nm
  dMax: number = 30,   // nm
  nPoints: number = 300,
): { d: number; V: number }[] {
  const distances = logSpace(dMin, dMax, nPoints)

  // Compute force at each distance
  const forceCurve = distances.map(d => {
    const params = { ...baseParams, d: d * 1e-9 }
    const result = calculate(params)
    return { d, F: result.pdlvo }
  })

  // For plate-plate, force is in Pa, energy per area = ∫P dd (J/m²)
  if (baseParams.geometry === GeometryType.PlatePlate) {
    const n = forceCurve.length
    const result = new Array<{ d: number; V: number }>(n)
    result[n - 1] = { d: forceCurve[n - 1].d, V: 0 }
    let cumulative = 0
    for (let i = n - 2; i >= 0; i--) {
      const dh = (forceCurve[i + 1].d - forceCurve[i].d) * 1e-9 // nm → m
      const avgP = (forceCurve[i].F + forceCurve[i + 1].F) / 2 // Pa
      cumulative += avgP * dh // Pa × m = J/m²
      result[i] = { d: forceCurve[i].d, V: cumulative }
    }
    return result
  }

  // For sphere geometries, force is in N, use forceToEnergy
  return forceToEnergy(forceCurve)
}

/**
 * Find extrema in an energy curve.
 * Only reports significant extrema (not tiny numerical noise).
 */
function findExtrema(curve: { d: number; V: number }[], threshold: number = 1e-20) {
  if (curve.length < 3) return { maxima: [], minima: [] }

  const maxima: { d: number; V: number; index: number }[] = []
  const minima: { d: number; V: number; index: number }[] = []

  for (let i = 1; i < curve.length - 1; i++) {
    const prev = curve[i - 1].V
    const curr = curve[i].V
    const next = curve[i + 1].V
    if (curr > prev + threshold && curr > next + threshold) {
      maxima.push({ d: curve[i].d, V: curr, index: i })
    } else if (curr < prev - threshold && curr < next - threshold) {
      minima.push({ d: curve[i].d, V: curr, index: i })
    }
  }
  return { maxima, minima }
}

/**
 * Analyze stability of a colloidal system given base parameters.
 */
export function analyzeStability(
  baseParams: InputParameters,
  dMin: number = 0.2,  // nm
  dMax: number = 30,   // nm (limited to where mid-potential solver is reliable)
  nPoints: number = 300,
): StabilityMetrics {
  const T = baseParams.T || 298
  const kBT = kB * T

  const curve = buildEnergyCurve(baseParams, dMin, dMax, nPoints)
  const { maxima, minima } = findExtrema(curve)

  // Primary minimum: deepest energy at smallest distance
  let primaryMinimum: number | null = null
  if (curve.length > 0) {
    primaryMinimum = curve[0].V
  }

  // Energy barrier: highest maximum (if any)
  let energyBarrier: number | null = null
  let barrierDistance: number | null = null
  if (maxima.length > 0) {
    const highest = maxima.reduce((a, b) => a.V > b.V ? a : b)
    energyBarrier = highest.V
    barrierDistance = highest.d
  }

  // Secondary minimum: minimum after the barrier (if barrier exists)
  let secondaryMinimum: number | null = null
  let secondaryMinDistance: number | null = null
  if (maxima.length > 0) {
    const barrierIdx = maxima.reduce((a, b) => a.V > b.V ? a : b).index
    const afterBarrier = minima.filter(m => m.index > barrierIdx)
    if (afterBarrier.length > 0) {
      const deepest = afterBarrier.reduce((a, b) => a.V < b.V ? a : b)
      secondaryMinimum = deepest.V
      secondaryMinDistance = deepest.d
    }
  }

  // Stability ratio
  let stabilityRatio: number | null = null
  if (energyBarrier !== null) {
    const ratio = energyBarrier / kBT
    stabilityRatio = Math.exp(Math.min(ratio, 500)) // cap to avoid overflow
  }

  // Regime classification
  let regime: StabilityMetrics['regime'] = 'no-barrier'
  if (energyBarrier !== null) {
    if (energyBarrier / kBT > 15) {
      regime = 'stable'
    } else if (energyBarrier / kBT > 1) {
      regime = 'slow'
    } else {
      regime = 'fast'
    }
  }

  return {
    energyBarrier,
    barrierDistance,
    primaryMinimum,
    secondaryMinimum,
    secondaryMinDistance,
    ccc: null, // computed separately
    stabilityRatio,
    regime,
  }
}

/**
 * Find Critical Coagulation Concentration (CCC).
 * CCC is the concentration at which the energy barrier becomes zero.
 * Uses bisection search over log(concentration).
 */
export function findCCC(
  baseParams: InputParameters,
  cMin: number = 1e-5,  // mol/L
  cMax: number = 5,     // mol/L
  dMin: number = 0.2,   // nm
  dMax: number = 100,   // nm
  tol: number = 0.01,   // relative tolerance in log(c)
  maxIter: number = 30,
): number | null {
  const logMin = Math.log10(cMin)
  const logMax = Math.log10(cMax)

  function barrierAtLogC(logC: number): number | null {
    const c = Math.pow(10, logC)
    const params = { ...baseParams, c }
    const metrics = analyzeStability(params, dMin, dMax, 200)
    return metrics.energyBarrier
  }

  // Check endpoints
  const barrierLow = barrierAtLogC(logMin)
  const barrierHigh = barrierAtLogC(logMax)

  // If barrier already gone at lowest concentration, CCC is below search range
  if (barrierLow === null || barrierLow <= 0) return null
  // If barrier still positive at highest concentration, CCC is above search range
  if (barrierHigh !== null && barrierHigh > 0) return null

  // Bisection in log space
  let lo = logMin
  let hi = logMax

  for (let i = 0; i < maxIter; i++) {
    const mid = (lo + hi) / 2
    const barrier = barrierAtLogC(mid)
    if (barrier === null || barrier <= 0) {
      hi = mid
    } else {
      lo = mid
    }
    if (hi - lo < tol) break
  }

  return Math.pow(10, (lo + hi) / 2)
}
