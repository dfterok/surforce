/**
 * Surface charge density σ₀ (SI) — Grahame equation
 *
 * σ₀ = sign(ψ₀) × √(2 ε R T Σ[cᵢ(exp(−ZᵢFψ₀/RT) − 1)])
 *
 * Returns signed charge density in C/m².
 * ε in F/m, c in mol/L (converted internally to mol/m³).
 */

import type { ElectrolyteType } from './types'

const MAX_EXP = 700

function safeExp(x: number): number {
  if (x > MAX_EXP) return Infinity
  if (x < -MAX_EXP) return 0
  return Math.exp(x)
}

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
  if (psi0 === 0) return 0

  const cSI = c * 1000
  let c1: number, c2: number, Z1: number, Z2: number

  if (elect === 11) {
    c1 = cSI; c2 = cSI
    Z1 = Z; Z2 = -1 * Z
  } else if (elect === 12) {
    // 1:2 (CaCl₂): [Ca²⁺]=c, z=+2Z; [Cl⁻]=2c, z=-Z
    c1 = cSI; c2 = 2 * cSI
    Z1 = 2 * Z; Z2 = -1 * Z
  } else {
    // 2:1 (Na₂SO₄): [Na⁺]=2c, z=+Z; [SO₄²⁻]=c, z=-2Z
    c1 = 2 * cSI; c2 = cSI
    Z1 = Z; Z2 = -2 * Z
  }

  const RT = R * T
  const inner = c1 * (safeExp(-Z1 * F * psi0 / RT) - 1)
              + c2 * (safeExp(-Z2 * F * psi0 / RT) - 1)

  return Math.sign(psi0) * Math.sqrt(Math.max(0, 2 * epsilon * RT * inner))
}
