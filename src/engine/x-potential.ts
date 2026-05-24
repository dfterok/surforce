/**
 * Potential at distance x from surface, ψ(x) (SI)
 *
 * Three analytical branches for 1:1, 1:2, 2:1 electrolytes.
 * κ is calculated internally for each branch using standard SI formula:
 *   κ² = 2F²Z²c_SI/(εRT)  for 1:1 (with Z=gamma)
 *   κ² = 6F²c_SI/(εRT)    for 1:2 (from ionic strength)
 *   κ² = 6F²c_SI/(εRT)    for 2:1
 *
 * All inputs: ε in F/m, c in mol/L (converted internally), d in m
 */

import { sqrt, exp, log, atanh, tanh } from 'mathjs'
import type { ElectrolyteType } from './types'

export function xPotential(
  Z: number,
  F: number,
  R: number,
  T: number,
  epsilon: number,      // F/m
  k: number,            // κ in m⁻¹ (not used internally, recalculated per branch)
  elect: ElectrolyteType,
  psi0: number,
  c: number,            // mol/L
  d: number,            // m
): number {
  const cSI = c * 1000  // mol/m³

  if (elect === 11) {
    // 1:1 electrolyte — κ includes Z (gamma coefficient)
    const kk = sqrt(2 * F * F * Z * Z * cSI / epsilon / R / T) as number
    const i = Number(tanh(Z * F * psi0 / 4 / R / T))
    return 4 * R * T / Z / F * Number(atanh(i * Number(exp(-1 * kk * d))))

  } else if (elect === 12) {
    // 1:2 electrolyte — κ from ionic strength: 2c·1² + c·2² = 6c
    const kk = sqrt(6 * F * F * cSI / epsilon / R / T) as number
    const ep = Number(exp(-1 * F * psi0 / R / T))
    const sq = sqrt(1 + 2 * ep) as number
    const i = (sq + sqrt(3)) / (sq - sqrt(3))
    const iekd = i * Number(exp(kk * d))
    return -1 * R * T / F * Number(log(1 + 6 * iekd / (iekd - 1) ** 2))

  } else {
    // 2:1 electrolyte — κ from ionic strength: c·2² + 2c·1² = 6c
    const kk = sqrt(6 * F * F * cSI / epsilon / R / T) as number
    const ep = Number(exp(F * psi0 / R / T))
    const i = Number(atanh(sqrt(1.0 / 3 * (1 + 2 * ep))))
    return R * T / F * Number(log(1.5 * Number(tanh(0.5 * kk * d + i)) ** 2 - 0.5))
  }
}
