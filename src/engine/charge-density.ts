/**
 * Surface charge density σ (SI)
 *
 * Grahame equation:
 * σ = sqrt(2 ε R T Σ[cᵢ(exp(-ZᵢFψ₀/RT) - 1)])  [C/m²]
 *
 * ε in F/m, cᵢ in mol/m³
 */

import { sqrt, exp } from 'mathjs'
import type { ElectrolyteType } from './types'

export function chargeDensity(
  R: number,
  T: number,
  F: number,
  Z: number,
  elect: ElectrolyteType,
  psi0: number,
  c: number,       // mol/L
  epsilon: number,  // F/m
): number {
  // Convert c to mol/m³ and determine ion concentrations/valences
  const cSI = c * 1000
  let c1: number, c2: number, Z1: number, Z2: number

  if (elect === 11) {
    c1 = cSI; c2 = cSI
    Z1 = Z; Z2 = -1 * Z
  } else if (elect === 12) {
    c1 = 2 * cSI; c2 = cSI
    Z1 = Z; Z2 = -2 * Z
  } else {
    c1 = cSI; c2 = 2 * cSI
    Z1 = 2 * Z; Z2 = -1 * Z
  }

  return sqrt(2 * epsilon * R * T * (
    c1 * (Number(exp(-1 * Z1 * F * psi0 / R / T)) - 1)
    + c2 * (Number(exp(-1 * Z2 * F * psi0 / R / T)) - 1)
  )) as number
}
