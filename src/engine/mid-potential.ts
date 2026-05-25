/**
 * Midplane potential ψ_mid between two parallel plates
 *
 * For all electrolyte types (1:1, 1:2, 2:1), the midplane potential
 * is found by solving the first integral of the Poisson-Boltzmann equation:
 *
 *   κd/2 = ∫[ψ_mid → ψ₀] dψ / f(ψ)
 *
 * where f(ψ) = √(2RT/ε × Σ cᵢ[exp(-zᵢFψ/RT) - 1])
 *
 * At the midplane, dψ/dx = 0 (by symmetry), so the first integral gives
 * a relationship between ψ_mid and the integrated potential profile.
 */

import { brent } from './math-utils'
import type { ElectrolyteType } from './types'

/**
 * Ion contribution to the PB integrand denominator.
 * Returns √(2 × Σ cᵢ[exp(-zᵢFψ/RT) - 1]) scaled by √(RT/ε)
 */
function pbIntegrand(
  psi: number,
  R: number, T: number, F: number,
  c: number,        // mol/L
  Z: number,        // gamma coefficient
  elect: ElectrolyteType,
): number {
  const cSI = c * 1000  // mol/m³
  const RT = R * T

  let c1: number, c2: number, z1: number, z2: number
  if (elect === 11) {
    c1 = cSI; c2 = cSI; z1 = Z; z2 = -Z
  } else if (elect === 12) {
    // 1:2: e.g. Na₂SO₄ → [Na⁺]=2c, z=Z; [SO₄²⁻]=c, z=-2Z... wait
    // Actually 1:2 means cation:anion valence ratio
    // Na₂SO₄: 2 Na⁺ + SO₄²⁻, so c₁=2cSI (z=Z), c₂=cSI (z=-2Z)?
    // No. The convention in this codebase (types.ts):
    //   E12 = 12 means "1:2" = monovalent cation, divalent anion
    //   So [Na⁺] = 2c, [SO₄²⁻] = c
    //   c1 = 2cSI, z1 = Z (monovalent cation)
    //   c2 = cSI, z2 = -2 (divalent anion, no gamma)
    c1 = 2 * cSI; c2 = cSI; z1 = Z; z2 = -2
  } else {
    // 2:1: e.g. CaCl₂ → [Ca²⁺]=c, [Cl⁻]=2c
    c1 = cSI; c2 = 2 * cSI; z1 = 2; z2 = -Z
  }

  const inner = c1 * (Math.exp(-z1 * F * psi / RT) - 1)
              + c2 * (Math.exp(-z2 * F * psi / RT) - 1)

  return Math.sqrt(2 * Math.max(0, inner))
}

export function midPotential(
  Z: number,
  F: number,
  R: number,
  T: number,
  k: number,
  psi0: number,
  d: number,
  elect: ElectrolyteType = 11,
  c: number = 0.001,
): number {
  // Solve: ∫[ψ_mid → ψ₀] dψ / pbIntegrand(ψ) = kd/2
  // Equivalently: F(ψ_mid) = ∫[ψ_mid → ψ₀] dψ / pbIntegrand(ψ) - kd/2 = 0

  const target = k * d / 2

  function F_mid(psiMid: number): number {
    // Numerical integration from psiMid to psi0 using Simpson's rule
    const n = 64
    const h = (psi0 - psiMid) / n
    if (h === 0) return -target

    let sum = 0
    for (let i = 0; i <= n; i++) {
      const psi = psiMid + i * h
      const denom = pbIntegrand(psi, R, T, F, c, Z, elect)
      const w = (i === 0 || i === n) ? 1 : (i % 2 === 0) ? 2 : 4
          sum += w / Math.max(denom, 1e-30)
    }
    const integral = sum * h / 3

    return integral - target
  }

  // ψ_mid is between 0 and psi0 (for repulsive system, psi0 < 0)
  const lo = Math.min(psi0, 0)
  const hi = Math.max(-1e-10, psi0 * 0.01)

  const psiMid = brent(F_mid, lo, hi, { maxIter: 100, tol: 1e-10 })

  // Clamp: midplane potential should be between 0 and psi0
  if (psiMid >= 0 || psiMid < psi0) {
    return Math.min(psi0 * 0.5, -1e-6)
  }

  return psiMid
}
