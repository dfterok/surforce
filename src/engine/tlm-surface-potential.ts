/**
 * Triple Layer Model (TLM)
 *
 * Three planes: surface (0), inner Helmholtz (β), diffuse (d).
 *
 * Charge-potential relations:
 *   σ₀ = C₁(ψ₀ − ψ_β)           surface charge from protonation/deprotonation
 *   σ₀ + σ_β = C₂(ψ_β − ψ_d)   charge between β and d planes (Gauss's law)
 *   σ_d = σ_Gouy(ψ_d)            diffuse layer charge (Grahame equation)
 *   σ₀ + σ_β + σ_d = 0           electroneutrality
 *
 * Electrolyte ions adsorb at β-plane:
 *   ≡SO⁻ + M⁺ ⇌ ≡SO⁻·M⁺    K₊ (cation binding, conc. in mol/L)
 *   ≡SOH + A⁻ ⇌ ≡SOH·A⁻     K₋ (anion binding, conc. in mol/L)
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
 * Concentrations in mol/L (matching literature K convention).
 * [M⁺]_β = c × exp(−Fψ_β/RT)
 * [A⁻]_β = c × exp(+Fψ_β/RT)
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
  const KPlus = Math.pow(10, logKPlus)
  const KMinus = Math.pow(10, logKMinus)
  const spec = surfaceSpeciation(psi0, pH, Ns, pKa1, pKa2, R, T, F)

  const M_beta = c * Math.exp(-F * psi_beta / (R * T))
  const A_beta = c * Math.exp(F * psi_beta / (R * T))

  return F * Ns * 1e-6 * (KPlus * M_beta * spec.f_SONeg - KMinus * A_beta * spec.f_SOH)
}

/**
 * Solve TLM for all three plane potentials.
 *
 * For a given ψ_d:
 *   1. σ_d = σ_Gouy(ψ_d)
 *   2. ψ_β = ψ_d − σ_d/C₂      (from σ₀ + σ_β = C₂(ψ_β − ψ_d) = −σ_d)
 *   3. Inner solve: find ψ₀ s.t. σ₀(chemistry) matches σ₀ = C₁(ψ₀ − ψ_β)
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

  function solveForPsi0(psi_d: number): { psi0: number; psi_beta: number } {
    const sigma_d = chargeDensity(R, T, F, Z, elect, psi_d, c, epsilon)

    // From capacitance: σ₀ + σ_β = C₂(ψ_β − ψ_d) = −σ_d
    // → ψ_β = ψ_d − σ_d / C₂
    const psi_beta = psi_d - sigma_d / C2

    const g = (psi0: number): number => {
      const sigPH = phChargeDensity(psi0, pH, Ns, pKa1, pKa2, R, T, F)
      const sigma0_chem = sigPerm + sigPH
      const sigma0_cap = C1 * (psi0 - psi_beta)

      // β-plane charge from charge balance
      const sigma_beta = -sigma0_chem - sigma_d
      // β-plane charge from ion adsorption
      const sigma_beta_ads = sigmaBeta(psi_beta, c, Ns, pKa1, pKa2, psi0, pH, R, T, F, logKPlus, logKMinus)

      return sigma0_cap - sigma0_chem + sigma_beta_ads - sigma_beta
    }

    const psi0 = solve(g, psi_beta, { domain: [-1.5, 1.5], maxIter: 200 })
    return { psi0, psi_beta }
  }

  // Outer solve: find ψ_d such that electroneutrality holds
  const f = (psi_d: number): number => {
    const { psi0, psi_beta } = solveForPsi0(psi_d)
    const sigma0 = sigPerm + phChargeDensity(psi0, pH, Ns, pKa1, pKa2, R, T, F)
    const sigma_beta_ads = sigmaBeta(psi_beta, c, Ns, pKa1, pKa2, psi0, pH, R, T, F, logKPlus, logKMinus)
    const sigma_d = chargeDensity(R, T, F, Z, elect, psi_d, c, epsilon)
    return sigma0 + sigma_beta_ads + sigma_d
  }

  const psi_d = solve(f, -0.05, { domain: [-1.0, 1.0], maxIter: 200 })
  const { psi0, psi_beta } = solveForPsi0(psi_d)

  return { psi0, psi_beta, psi_d }
}
