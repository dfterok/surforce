/**
 * Triple Layer Model (TLM)
 *
 * Three planes: surface (0), inner Helmholtz (β), diffuse (d).
 *
 * Reformulated as a single equation in ψ₀:
 *
 *   Given ψ₀:
 *     σ₀ = σ_perm + σ_pH(ψ₀)
 *     ψ_β = ψ₀ − σ₀/C₁
 *     σ_β = electrolyte adsorption at β-plane
 *     σ_d = −(σ₀ + σ_β)                    (electroneutrality)
 *     ψ_d = ψ_β + (σ₀ + σ_β)/C₂            (capacitance relationship)
 *
 *   Residual: h(ψ₀) = chargeDensity(ψ_d) − σ_d = 0
 *             (Gouy-Chapman consistency at the d-plane)
 *
 * This avoids the problematic nested Newton-in-Brent approach where
 * the inner solver can jump to spurious roots, making the outer
 * function non-smooth.
 */

import { brent } from './math-utils'
import { sigmaPermanent, phChargeDensity, surfaceSpeciation } from './ph-surface-potential'
import { chargeDensity } from './charge-density'
import type { ElectrolyteType } from './types'

export interface TlmResult {
  psi0: number
  psi_beta: number
  psi_d: number
}

function sigmaBeta(
  psi_beta: number,
  c: number,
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
  return F * Ns * 1e-6 * (KPlus * M_beta * spec.f_SONeg - KMinus * A_beta * spec.f_SOH2)
}

export interface TlmSolveOptions {
  initialPsi0?: number
}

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
  opts: TlmSolveOptions = {},
): TlmResult {
  const sigPerm = sigmaPermanent(CEC, S, F)
  const FRT = F / (R * T)

  function safePhCharge(psi0: number): number {
    const arg = -FRT * psi0
    if (Math.abs(arg) > 40) {
      return arg > 0 ? F * Ns * 1e-6 : -F * Ns * 1e-6
    }
    return phChargeDensity(psi0, pH, Ns, pKa1, pKa2, R, T, F)
  }

  function safeSigmaBeta(psi_beta: number, psi0: number): number {
    const arg = FRT * Math.abs(psi_beta)
    if (arg > 500) return 0
    return sigmaBeta(psi_beta, c, Ns, pKa1, pKa2, psi0, pH, R, T, F, logKPlus, logKMinus)
  }

  /**
   * Compute the residual h(ψ₀) = chargeDensity(ψ_d(ψ₀)) − σ_d(ψ₀)
   *
   * This is a smooth function of ψ₀. When h = 0, the Gouy-Chapman
   * equation at the d-plane is consistent with the capacitance
   * relationships and electroneutrality.
   */
  function residual(psi0: number): number {
    const sigma0 = sigPerm + safePhCharge(psi0)
    const psi_beta = psi0 - sigma0 / C1
    const sigma_beta = safeSigmaBeta(psi_beta, psi0)

    const sigma_d = -(sigma0 + sigma_beta)
    const psi_d = psi_beta + (sigma0 + sigma_beta) / C2

    const sigma_d_gc = chargeDensity(R, T, F, Z, elect, psi_d, c, epsilon)

    return sigma_d_gc - sigma_d
  }

  // Solve for ψ₀ using Brent's method
  // Bracket: [-1.0, 1.0] V covers all physically reasonable surface potentials
  const psi0 = brent(residual, -1.0, 1.0, { maxIter: 200, tol: 1e-12 })

  // Recover all potentials
  const sigma0 = sigPerm + safePhCharge(psi0)
  const psi_beta = psi0 - sigma0 / C1
  const sigma_beta = safeSigmaBeta(psi_beta, psi0)
  const sigma_d = -(sigma0 + sigma_beta)
  const psi_d = psi_beta + (sigma0 + sigma_beta) / C2

  return { psi0, psi_beta, psi_d }
}
