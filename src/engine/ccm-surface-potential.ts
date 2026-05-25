/**
 * Constant Capacitance Model (CCM)
 *
 * Assumes linear charge-potential relationship at the surface:
 *   σ₀ = C₁ × ψ₀
 *
 * Combined with 2-pK surface complexation + CEC permanent charge:
 *   σ_perm + σ_pH(ψ₀, pH) = C₁ × ψ₀
 *
 * Solved numerically via solve() from math-utils.
 */

import { solve } from './math-utils'
import { sigmaPermanent, phChargeDensity } from './ph-surface-potential'

/**
 * Solve for surface potential ψ₀ using CCM.
 *
 * f(ψ₀) = σ_perm + σ_pH(ψ₀) − C₁ × ψ₀ = 0
 *
 * @param C1 Stern capacitance density (F/m²), typical 0.5–2.0
 */
export function ccmSurfacePotential(
  pH: number,
  CEC: number,
  S: number,
  Ns: number,
  pKa1: number,
  pKa2: number,
  R: number,
  T: number,
  F: number,
  C1: number,
): number {
  const sigPerm = sigmaPermanent(CEC, S, F)

  const f = (psi0: number): number => {
    const sigPH = phChargeDensity(psi0, pH, Ns, pKa1, pKa2, R, T, F)
    return sigPerm + sigPH - C1 * psi0
  }

  return solve(f, -0.1, { domain: [-1.5, 1.5], maxIter: 200 })
}
