/**
 * Debye inverse length κ (standard SI)
 *
 * κ = sqrt(2F²Z²c / (ε·R·T))
 *
 * All inputs in SI units:
 *   F: C/mol, Z: dimensionless, c: mol/m³, ε: F/m, R: J/(K·mol), T: K
 * Result: m⁻¹
 */

import { sqrt } from 'mathjs'

export function kappa(
  F: number,
  Z: number,
  c: number,       // mol/m³
  epsilon: number,  // F/m
  R: number,
  T: number,
): number {
  return sqrt(2 * F * F * Z * Z * c / epsilon / R / T) as number
}
