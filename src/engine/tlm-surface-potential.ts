/**
 * Triple Layer Model (TLM)
 *
 * Three planes: surface (0), inner Helmholtz (β), diffuse (d).
 *
 * Charge-potential relations:
 *   σ₀ = C₁(ψ₀ − ψ_β)           surface charge from protonation/deprotonation
 *   σ_β = C₂(ψ_β − ψ_d)         β-plane charge from electrolyte ion adsorption
 *   σ_d = σ_Gouy(ψ_d)            diffuse layer charge (Grahame equation)
 *   σ₀ + σ_β + σ_d = 0           electroneutrality
 *
 * Electrolyte ions adsorb at β-plane:
 *   ≡SO⁻ + M⁺(bulk) ⇌ ≡SO⁻·M⁺    K₊ (cation binding)
 *   ≡SOH + A⁻(bulk) ⇌ ≡SOH·A⁻     K₋ (anion binding)
 *
 * Strategy: solve for ψ_d first, then derive ψ_β and ψ₀ via charge balance.
 */

import { solve } from './math-utils'
import { sigmaPermanent, phChargeDensity, surfaceSpeciation } from './ph-surface-potential'
import { chargeDensity } from './charge-density'
import type { ElectrolyteType } from './types'

export interface TlmResult {
  psi0: number       // surface potential, V
  psi_beta: number   // inner Helmholtz plane potential, V
  psi_d: number      // diffuse layer potential, V
}

/**
 * β-plane charge density from electrolyte ion adsorption.
 *
 * σ_β = F × Ns × 1e-6 × (K₊ × [M⁺]_β × α_SO⁻ − K₋ × [A⁻]_β × α_SOH)
 *
 * Simplified for 1:1 symmetric electrolyte:
 *   [M⁺]_β = c × exp(-Fψ_β/RT)
 *   [A⁻]_β = c × exp(+Fψ_β/RT)
 */
function sigmaBeta(
  psi_beta: number,
  c: number,       // mol/L
  Ns: number,
  pKa1: number,
  pKa2: number,
  psi0: number,
  pH: number,
  R: number,
  T: number,
  F: number,
  logKPlus: number,
  logKMinus: number,
): number {
  const cSI = c * 1000 // mol/m³
  const KPlus = Math.pow(10, logKPlus)
  const KMinus = Math.pow(10, logKMinus)
  const spec = surfaceSpeciation(psi0, pH, Ns, pKa1, pKa2, R, T, F)

  const M_beta = cSI * Math.exp(-F * psi_beta / (R * T))
  const A_beta = cSI * Math.exp(F * psi_beta / (R * T))

  return F * Ns * 1e-6 * (KPlus * M_beta * spec.f_SONeg - KMinus * A_beta * spec.f_SOH)
}

/**
 * Solve TLM for all three plane potentials.
 *
 * Strategy: solve for ψ_d from electroneutrality:
 *   σ₀(ψ₀) + σ_β(ψ_β) + σ_Gouy(ψ_d) = 0
 *
 * Where ψ₀ and ψ_β are derived from ψ_d via:
 *   ψ_β = ψ_d − σ_d/C₂        (but σ_d depends on ψ_d via Grahame)
 *   ψ₀ = ψ_β + σ₀/C₁          (σ₀ depends on ψ₀)
 *
 * This creates a nested problem. We solve by iterating:
 *   1. Guess ψ_d
 *   2. Compute σ_d = σ_Gouy(ψ_d)
 *   3. Guess ψ₀, compute σ₀ = σ_perm + σ_pH(ψ₀)
 *   4. σ_β = −σ₀ − σ_d (electroneutrality)
 *   5. ψ_β = ψ_d − σ_β/C₂
 *   6. Check consistency: σ_β should match ion adsorption at ψ_β
 *
 * For robustness, we use a single-variable solve on ψ_d:
 *   f(ψ_d) = σ₀(ψ_d) + σ_β(ψ_d) + σ_Gouy(ψ_d) = 0
 *   where ψ₀ is solved internally from σ₀ = C₁(ψ₀ − ψ_β)
 */
export function tlmSurfacePotential(
  pH: number,
  CEC: number,
  S: number,
  Ns: number,
  pKa1: number,
  pKa2: number,
  R: number,
  T: number,
  F: number,
  Z: number,
  elect: ElectrolyteType,
  c: number,
  epsilon: number,
  C1: number,
  C2: number,
  logKPlus: number,
  logKMinus: number,
): TlmResult {
  const sigPerm = sigmaPermanent(CEC, S, F)

  // For given ψ_d, solve self-consistently for ψ₀ and ψ_β
  function solveForPsi0(psi_d: number): { psi0: number; psi_beta: number } {
    const sigma_d = chargeDensity(R, T, F, Z, elect, psi_d, c, epsilon)

    // Inner solve: find ψ₀ such that charge balance holds
    // σ₀ + σ_β + σ_d = 0, where σ_β = −σ₀ − σ_d
    // σ₀ = C₁(ψ₀ − ψ_β), σ_β = C₂(ψ_β − ψ_d)
    // From capacitance: ψ_β = ψ_d + σ_β/C₂ = ψ_d − (σ₀ + σ_d)/C₂
    // σ₀ = C₁(ψ₀ − ψ_d + (σ₀ + σ_d)/C₂)
    // σ₀(1 − C₁/C₂) = C₁(ψ₀ − ψ_d) + C₁·σ_d/C₂
    // σ₀ = C₁(ψ₀ − ψ_d + σ_d/C₂) / (1 − C₁/C₂) when C₁ ≠ C₂

    const g = (psi0: number): number => {
      const sigPH = phChargeDensity(psi0, pH, Ns, pKa1, pKa2, R, T, F)
      const sigma0 = sigPerm + sigPH
      const sigma_beta = -sigma0 - sigma_d
      const psi_beta = psi_d + sigma_beta / C2

      // σ₀ from capacitance should match σ₀ from surface chemistry
      const sigma0_cap = C1 * (psi0 - psi_beta)

      // Also check β-plane charge matches ion adsorption
      const sigma_beta_ads = sigmaBeta(psi_beta, c, Ns, pKa1, pKa2, psi0, pH, R, T, F, logKPlus, logKMinus)

      return sigma0_cap - sigma0 + sigma_beta_ads - sigma_beta
    }

    // Solve for ψ₀ with initial guess near ψ_d
    const psi0 = solve(g, psi_d, { domain: [-1.5, 1.5], maxIter: 200 })
    const sigPH = phChargeDensity(psi0, pH, Ns, pKa1, pKa2, R, T, F)
    const sigma0 = sigPerm + sigPH
    const sigma_beta = -sigma0 - sigma_d
    const psi_beta = psi_d + sigma_beta / C2

    return { psi0, psi_beta }
  }

  // Outer solve: find ψ_d
  const f = (psi_d: number): number => {
    const { psi0, psi_beta } = solveForPsi0(psi_d)
    const sigPH = phChargeDensity(psi0, pH, Ns, pKa1, pKa2, R, T, F)
    const sigma0 = sigPerm + sigPH
    const sigma_beta_ads = sigmaBeta(psi_beta, c, Ns, pKa1, pKa2, psi0, pH, R, T, F, logKPlus, logKMinus)
    const sigma_d = chargeDensity(R, T, F, Z, elect, psi_d, c, epsilon)
    return sigma0 + sigma_beta_ads + sigma_d
  }

  const psi_d = solve(f, -0.05, { domain: [-1.0, 1.0], maxIter: 200 })
  const { psi0, psi_beta } = solveForPsi0(psi_d)

  return { psi0, psi_beta, psi_d }
}
