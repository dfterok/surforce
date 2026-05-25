/**
 * Triple Layer Model (TLM)
 *
 * Three planes: surface (0), inner Helmholtz (β), diffuse (d).
 *
 * Inner solve (Newton-Raphson): σ_perm + σ_pH(ψ₀) = C₁(ψ₀ − ψ_β)
 * Outer solve (Brent): σ₀ + σ_β(ads) + σ_d = 0 (electroneutrality)
 */

import { newtonRaphson, brent } from './math-utils'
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
  return F * Ns * 1e-6 * (KPlus * M_beta * spec.f_SONeg - KMinus * A_beta * spec.f_SOH)
}

export interface TlmSolveOptions {
  initialPsiD?: number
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

  // Inner solve (Newton-Raphson): fast convergence with good initial guess
  function solveForPsi0(psi_d: number, psi0Guess?: number): { psi0: number; psi_beta: number } {
    const sigma_d = chargeDensity(R, T, F, Z, elect, psi_d, c, epsilon)
    const psi_beta = psi_d - sigma_d / C2

    const g = (psi0: number): number => {
      const sigPH = phChargeDensity(psi0, pH, Ns, pKa1, pKa2, R, T, F)
      return (sigPerm + sigPH) - C1 * (psi0 - psi_beta)
    }

    const x0 = psi0Guess ?? psi_beta
    const psi0 = newtonRaphson(g, x0, { maxIter: 100, tol: 1e-10 })
    return { psi0, psi_beta }
  }

  // Outer solve (Brent): robust, no derivative needed
  const f = (psi_d: number): number => {
    const { psi0, psi_beta } = solveForPsi0(psi_d)
    const sigma0 = sigPerm + phChargeDensity(psi0, pH, Ns, pKa1, pKa2, R, T, F)
    const sigma_beta_ads = sigmaBeta(psi_beta, c, Ns, pKa1, pKa2, psi0, pH, R, T, F, logKPlus, logKMinus)
    const sigma_d = chargeDensity(R, T, F, Z, elect, psi_d, c, epsilon)
    return sigma0 + sigma_beta_ads + sigma_d
  }

  const psi_d_init = opts.initialPsiD ?? 0.0
  const psi_d = brent(f, -0.5, 0.5, { maxIter: 100, tol: 1e-10 })
  const { psi0, psi_beta } = solveForPsi0(psi_d, opts.initialPsi0)

  return { psi0, psi_beta, psi_d }
}
