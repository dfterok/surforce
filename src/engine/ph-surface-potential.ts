/**
 * pH-Dependent Surface Potential — 2-pK Surface Complexation + CEC Permanent Charge
 *
 * Self-consistent equation:
 *   σ_perm + σ_pH(ψ₀, pH) = σ_Gouy(ψ₀)
 *
 * Solved numerically via solve() from math-utils.
 */

import { solve } from './math-utils'
import { chargeDensity } from './charge-density'
import type { ElectrolyteType, SpeciationData, ChargeComponents } from './types'

/**
 * Permanent charge density from CEC (always negative for clays).
 *
 * σ_perm = -F × CEC(cmol/kg) × 0.01 / (S(m²/g) × 1000)  [C/m²]
 */
export function sigmaPermanent(CEC: number, S: number, F: number): number {
  return -F * CEC * 0.01 / (S * 1000)
}

/**
 * pH-dependent charge density from 2-pK model.
 *
 * ≡SOH₂⁺ ⇌ ≡SOH + H⁺    Kₐ₁ = 10^(-pKₐ₁)
 * ≡SOH ⇌ ≡SO⁻ + H⁺       Kₐ₂ = 10^(-pKₐ₂)
 *
 * σ_pH = F × Ns × 1e-6 × ([H⁺]_s/Kₐ₁ − Kₐ₂/[H⁺]_s) / (1 + [H⁺]_s/Kₐ₁ + Kₐ₂/[H⁺]_s)
 *
 * [H⁺]_s = 10^(-pH) × exp(-Fψ₀/RT)
 */
export function phChargeDensity(
  psi0: number,
  pH: number,
  Ns: number,
  pKa1: number,
  pKa2: number,
  R: number,
  T: number,
  F: number,
): number {
  const Ka1 = Math.pow(10, -pKa1)
  const Ka2 = Math.pow(10, -pKa2)
  const H_bulk = Math.pow(10, -pH)
  const H_surf = H_bulk * Math.exp(-F * psi0 / (R * T))

  const ratio1 = H_surf / Ka1
  const ratio2 = Ka2 / H_surf
  const denom = 1 + ratio1 + ratio2

  return F * Ns * 1e-6 * (ratio1 - ratio2) / denom
}

/**
 * Solve for surface potential ψ₀ from pH + CEC charge balance.
 *
 * f(ψ₀) = σ_perm + σ_pH(ψ₀) − σ_Gouy(ψ₀) = 0
 *
 * Returns ψ₀ in V (typically negative for clay minerals).
 */
export function phSurfacePotential(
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
): number {
  const sigPerm = sigmaPermanent(CEC, S, F)

  const f = (psi0: number): number => {
    const sigPH = phChargeDensity(psi0, pH, Ns, pKa1, pKa2, R, T, F)
    const sigGouy = chargeDensity(R, T, F, Z, elect, psi0, c, epsilon)
    return sigPerm + sigPH - sigGouy
  }

  // Clamp exp argument to avoid overflow: exp(40) ≈ 2.4e17, exp(-40) ≈ 4e-18
  const maxExp = 40
  const fSafe = (psi0: number): number => {
    const arg = -F * psi0 / (R * T)
    if (Math.abs(arg) > maxExp) {
      // Approximate: very large positive arg → H_surf → ∞ → σ_pH → F*Ns*1e-6 (fully protonated)
      // Very large negative arg → H_surf → 0 → σ_pH → -F*Ns*1e-6 (fully deprotonated)
      const sigPH = arg > 0 ? F * Ns * 1e-6 : -F * Ns * 1e-6
      const sigGouy = chargeDensity(R, T, F, Z, elect, psi0, c, epsilon)
      return sigPerm + sigPH - sigGouy
    }
    return f(psi0)
  }

  return solve(fSafe, -0.1, { domain: [-1.5, 0.5], maxIter: 200 })
}

/**
 * Surface speciation fractions from 2-pK model.
 *
 * Returns the fraction of each surface species:
 *   f_SOH2  = [≡SOH₂⁺] / Ns
 *   f_SOH   = [≡SOH] / Ns
 *   f_SONeg = [≡SO⁻] / Ns
 *
 * These sum to 1.
 */
export function surfaceSpeciation(
  psi0: number,
  pH: number,
  Ns: number,
  pKa1: number,
  pKa2: number,
  R: number,
  T: number,
  F: number,
): SpeciationData {
  const Ka1 = Math.pow(10, -pKa1)
  const Ka2 = Math.pow(10, -pKa2)
  const H_bulk = Math.pow(10, -pH)
  const H_surf = H_bulk * Math.exp(-F * psi0 / (R * T))

  const ratio1 = H_surf / Ka1
  const ratio2 = Ka2 / H_surf
  const denom = 1 + ratio1 + ratio2

  return {
    f_SOH2: ratio1 / denom,
    f_SOH: 1 / denom,
    f_SONeg: ratio2 / denom,
  }
}

/**
 * Charge components decomposition: permanent + pH-dependent.
 */
export function chargeComponents(
  psi0: number,
  pH: number,
  CEC: number,
  S: number,
  Ns: number,
  pKa1: number,
  pKa2: number,
  R: number,
  T: number,
  F: number,
): ChargeComponents {
  const sigma_perm = sigmaPermanent(CEC, S, F)
  const sigma_pH = phChargeDensity(psi0, pH, Ns, pKa1, pKa2, R, T, F)
  return {
    sigma_perm,
    sigma_pH,
    sigma_total: sigma_perm + sigma_pH,
  }
}
