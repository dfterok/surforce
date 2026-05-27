/**
 * Midplane potential ψ_mid between two parallel plates
 *
 * From the PB first integral:
 *   dψ/dx = √(RT/ε) × pbIntegrand(ψ)
 *
 * Integrating from surface (ψ=ψ₀) to midplane (ψ=ψ_mid):
 *   d/2 = √(ε/RT) × ∫ dψ / pbIntegrand(ψ)
 *
 * So the code integral ∫ dψ/pbIntegrand = √(RT/ε) × d/2
 */

import { brent } from './math-utils'
import type { ElectrolyteType } from './types'

/**
 * pbIntegrand = √(2 × Σ cᵢ[exp(-zᵢFψ/RT) - 1])
 */
function pbIntegrand(
  psi: number,
  R: number, T: number, F: number,
  c: number,
  Z: number,
  elect: ElectrolyteType,
): number {
  const cSI = c * 1000
  const RT = R * T

  let c1: number, c2: number, z1: number, z2: number
  if (elect === 11) {
    c1 = cSI; c2 = cSI; z1 = Z; z2 = -Z
  } else if (elect === 12) {
    // 1:2 (CaCl₂): [Ca²⁺]=c, z=+2Z; [Cl⁻]=2c, z=-Z
    c1 = cSI; c2 = 2 * cSI; z1 = 2 * Z; z2 = -Z
  } else {
    // 2:1 (Na₂SO₄): [Na⁺]=2c, z=+Z; [SO₄²⁻]=c, z=-2Z
    c1 = 2 * cSI; c2 = cSI; z1 = Z; z2 = -2 * Z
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
  kappa: number,
  psi0: number,
  d: number,
  elect: ElectrolyteType = 11,
  c: number = 0.001,
  epsilon: number = 7.08e-10,
): number {
  const kd = kappa * d

  // For very large κd, ψ_mid → 0 and the solver becomes unreliable.
  if (kd > 50) {
    return psi0 / Math.cosh(kd / 2)
  }

  // target = √(RT/ε) × d/2  (physical distance ↔ integral conversion)
  const target = Math.sqrt(R * T / epsilon) * d / 2

  function F_mid(psiMid: number): number {
    // Log-space integration: ψ = ψMid × exp(t), dψ = ψ dt
    // Removes the 1/ψ singularity at ψ=0 because
    //   ψ/pbIntegrand → RT/(√(2c)·ZF) = const near ψ=0
    if (psiMid === 0 || !isFinite(psiMid)) return Infinity

    const ratio = psi0 / psiMid
    if (ratio <= 0 || !isFinite(ratio)) return -target

    const tMax = Math.log(ratio)
    if (tMax <= 0) return -target

    const n = 128
    const ht = tMax / n

    let sum = 0
    for (let i = 0; i <= n; i++) {
      const t = i * ht
      const psi = psiMid * Math.exp(t)
      const denom = pbIntegrand(psi, R, T, F, c, Z, elect)
      const val = Math.abs(psi) / Math.max(denom, 1e-30)
      const w = (i === 0 || i === n) ? 1 : (i % 2 === 0) ? 2 : 4
      sum += w * val
    }
    const integral = sum * ht / 3

    return integral - target
  }

  // Adaptive bracket: ψ_est from linearized PB is a lower bound on ψ_mid
  const psiEst = psi0 / Math.cosh(kd / 2)
  const minAbs = Math.max(Math.abs(psiEst) * 0.01, 1e-30)
  const psiNearZero = Math.sign(psi0) * minAbs

  const inner = Math.min(psi0, psiNearZero)
  const outer = Math.max(psi0, psiNearZero)

  const psiMid = brent(F_mid, inner, outer, { maxIter: 200, tol: 1e-12 })

  // Validate: ψ_mid must have same sign as psi0 and |ψ_mid| ≤ |ψ₀|
  const valid = psi0 < 0
    ? (psiMid <= 0 && psiMid >= psi0)
    : (psiMid >= 0 && psiMid <= psi0)

  return valid ? psiMid : psiEst
}
