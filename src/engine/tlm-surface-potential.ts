/**
 * Triple Layer Model (TLM)
 *
 * Three planes: surface (0), inner Helmholtz (β), diffuse (d).
 *
 * Single-equation reformulation in ψ₀:
 *   h(ψ₀) = chargeDensity(ψ_d(ψ₀)) − σ_d(ψ₀) = 0
 *
 * Electrolyte adsorption at the β-plane uses Langmuir isotherms with
 * separate saturation for cation (on ≡SO⁻) and anion (on ≡SOH₂⁺) binding.
 * This bounds σ_β and prevents spurious roots in the residual function.
 *
 * Solver strategy:
 *   - First pH point: Brent with DLM anchor (wide bracket, auto-expand OK)
 *   - Continuation: Newton-Raphson with step limiting (max 10 mV/iter)
 *     prevents jumping to a different root branch.
 *     Falls back to Brent only if NR fails.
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

  // Langmuir isotherms: cations saturate ≡SO⁻ sites, anions saturate ≡SOH₂⁺ sites
  const cation = KPlus * M_beta * spec.f_SONeg / (1 + KPlus * M_beta)
  const anion = KMinus * A_beta * spec.f_SOH2 / (1 + KMinus * A_beta)

  return F * Ns * 1e-6 * (cation - anion)
}

/**
 * Newton-Raphson with step-size limiting.
 * Stays within maxStep per iteration, preventing root-jumping.
 */
function nrStepLimited(
  f: (x: number) => number,
  x0: number,
  maxStep: number,
  maxIter: number,
  tol: number,
): number {
  let x = x0
  const h = 1e-7
  for (let i = 0; i < maxIter; i++) {
    const fx = f(x)
    if (Math.abs(fx) < tol) return x
    const dfx = (f(x + h) - f(x - h)) / (2 * h)
    if (Math.abs(dfx) < 1e-15) return NaN
    let step = fx / dfx
    if (Math.abs(step) > maxStep) step = Math.sign(step) * maxStep
    x -= step
  }
  return x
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
    if (FRT * Math.abs(psi_beta) > 500) {
      return psi_beta < 0 ? F * Ns * 1e-6 : -F * Ns * 1e-6
    }
    return sigmaBeta(psi_beta, c, Ns, pKa1, pKa2, psi0, pH, R, T, F, logKPlus, logKMinus)
  }

  function residual(psi0: number): number {
    const sigma0 = sigPerm + safePhCharge(psi0)
    const psi_beta = psi0 - sigma0 / C1
    const sigma_beta = safeSigmaBeta(psi_beta, psi0)
    const sigma_d = -(sigma0 + sigma_beta)
    const psi_d = psi_beta - (sigma0 + sigma_beta) / C2
    const sigma_d_gc = chargeDensity(R, T, F, Z, elect, psi_d, c, epsilon)
    return sigma_d_gc - sigma_d
  }

  // Determine anchor: use continuation hint, or compute DLM estimate
  let anchor = opts.initialPsi0
  if (anchor === undefined) {
    const gDlm = (psi0: number): number => {
      const sigPH = safePhCharge(psi0)
      return sigPerm + sigPH - chargeDensity(R, T, F, Z, elect, psi0, c, epsilon)
    }
    anchor = brent(gDlm, -0.5, 0.5, { maxIter: 100, tol: 1e-8 })
  }

  // Solve for psi0
  let psi0: number

  if (opts.initialPsi0 !== undefined) {
    // Continuation: NR with 5 mV step limit from previous solution
    psi0 = nrStepLimited(residual, anchor, 0.005, 500, 1e-12)
    if (!isFinite(psi0) || Math.abs(residual(psi0)) > 1e-8) {
      // NR failed — keep previous solution (zero-order hold) rather than
      // risking root-jumping via Brent's auto-expansion
      psi0 = anchor
    }
  } else {
    // First point: Brent with DLM anchor
    psi0 = brent(residual, anchor - 0.1, anchor + 0.1, { maxIter: 200, tol: 1e-12 })
  }

  // Recover all potentials
  const sigma0 = sigPerm + safePhCharge(psi0)
  const psi_beta = psi0 - sigma0 / C1
  const sigma_beta = safeSigmaBeta(psi_beta, psi0)
  const psi_d = psi_beta - (sigma0 + sigma_beta) / C2

  return { psi0, psi_beta, psi_d }
}
