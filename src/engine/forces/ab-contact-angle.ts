/**
 * Contact Angle → Lewis AB Force Parameter Conversion
 *
 * Uses van Oss (1994) approach to compute acid-base interaction energy
 * from contact angles and surface energy components.
 *
 * The Lewis acid-base (electron acceptor/donor) interaction energy:
 *   ΔG_AB = -2(√γ₁⁺ - √γ₂⁺)(√γ₁⁻ - √γ₂⁻) - 2(√γ₁⁺ - √γ₂⁻)(√γ₁⁻ - γ₂⁺)
 *         = 2(√(γ₁⁺γ₁⁻) + √(γ₂⁺γ₂⁻) - √(γ₁⁺γ₂⁻) - √(γ₁⁻γ₂⁺))
 *
 * For identical materials (1=2):
 *   ΔG_AB(h₀) = -2γ_AB  (cohesion energy)
 *   γ_AB = 2√(γ⁺γ⁻)
 *
 * Contact angle relation (Young-Dupré):
 *   (1 + cos θ)γ_L^TOT = 2(√(γ_S^LW γ_L^LW) + √(γ_S⁺γ_L⁻) + √(γ_S⁻γ_L⁺))
 *
 * Reference: van Oss, C. J. (1994) Interfacial Forces in Aqueous Media
 */

// Water surface energy components (mJ/m²) — van Oss (1994)
export const WATER_SURFACE_ENERGY = {
  gammaLW: 21.8,    // Lifshitz-van der Waals component
  gammaPlus: 25.5,  // Electron acceptor (Lewis acid)
  gammaMinus: 25.5, // Electron donor (Lewis base)
  gammaTOT: 72.8,   // Total surface tension of water
}

const D0 = 0.157e-9  // m
const NA = 6.022e23  // Avogadro's number

/**
 * Compute surface energy components from contact angle using van Oss method.
 * For a given solid surface with contact angle θ in water:
 *   γ_S^AB = 2√(γ_S⁺ × γ_S⁻)
 *
 * Simplified: assume γ_S^LW is known or estimate from Hamaker constant.
 * Here we compute γ_S^AB and the AB interaction constant.
 */
export function contactAngleToSurfaceEnergy(
  theta: number,                // Contact angle, degrees
  gammaS_LW: number,            // Solid LW component, mJ/m²
  gammaL = WATER_SURFACE_ENERGY, // Liquid surface energy
): { gammaPlus: number; gammaMinus: number; gammaAB: number } {
  const cosTheta = Math.cos(theta * Math.PI / 180)
  // Work of adhesion: W = γ_L(1 + cosθ)
  const W_adhesion = gammaL.gammaTOT * (1 + cosTheta)
  // LW contribution: W_LW = 2√(γ_S^LW × γ_L^LW)
  const W_LW = 2 * Math.sqrt(gammaS_LW * gammaL.gammaLW)
  // AB contribution: W_AB = W - W_LW
  const W_AB = W_adhesion - W_LW
  // W_AB = 2(√(γ_S⁺γ_L⁻) + √(γ_S⁻γ_L⁺))
  // Assume symmetric: γ_S⁺ = γ_S⁻ = γ_S (simplification)
  // Then: W_AB = 2 × 2√(γ_S × γ_L) → γ_S = (W_AB / 4)² / γ_L (for γ_L⁺ = γ_L⁻)
  // More general: solve for γ_S⁺ and γ_S⁻
  // For simplicity, assume γ_S⁺ = γ_S⁻
  const gammaL_AB = Math.sqrt(gammaL.gammaPlus * gammaL.gammaMinus)
  // W_AB = 2 × 2 × √(γ_S × γ_L_AB) = 4√(γ_S × γ_L_AB)
  // γ_S = (W_AB / 4)² / γ_L_AB
  const gammaS = W_AB > 0 ? (W_AB / 4) ** 2 / gammaL_AB : 0
  return {
    gammaPlus: gammaS,
    gammaMinus: gammaS,
    gammaAB: 2 * Math.sqrt(Math.max(0, gammaS) ** 2), // = 2γ_S when γ⁺ = γ⁻
  }
}

/**
 * Compute Lewis AB interaction constant K_AB from two surfaces' contact angles.
 *
 * K_AB = -(ΔG_AB^h₀ × N_A) / d₀  (converted to Pa via N_A/d₀)
 *
 * But more practically, for the exponential decay model:
 *   P_AB(d) = K_AB × exp((d₀ - d) / λ_AB)
 *   K_AB = -(2 × ΔG_AB^h₀ / d₀)
 *
 * ΔG_AB^h₀ is the acid-base free energy per unit area at contact distance.
 */
export function contactAngleToAB(
  theta1: number,                // Contact angle 1, degrees
  theta2: number,                // Contact angle 2, degrees
  gammaS1_LW: number,            // Solid 1 LW component, mJ/m²
  gammaS2_LW: number,            // Solid 2 LW component, mJ/m²
  gammaL = WATER_SURFACE_ENERGY,
): { K_AB: number; deltaG_AB: number } {
  const se1 = contactAngleToSurfaceEnergy(theta1, gammaS1_LW, gammaL)
  const se2 = contactAngleToSurfaceEnergy(theta2, gammaS2_LW, gammaL)

  // ΔG_AB = 2(√(γ₁⁺γ₁⁻) + √(γ₂⁺γ₂⁻) - √(γ₁⁺γ₂⁻) - √(γ₁⁻γ₂⁺))
  const sqrt1 = Math.sqrt(Math.max(0, se1.gammaPlus * se1.gammaMinus))
  const sqrt2 = Math.sqrt(Math.max(0, se2.gammaPlus * se2.gammaMinus))
  const cross12 = Math.sqrt(Math.max(0, se1.gammaPlus * se2.gammaMinus))
  const cross21 = Math.sqrt(Math.max(0, se1.gammaMinus * se2.gammaPlus))

  // mJ/m² → J/m²: multiply by 1e-3
  const deltaG_AB = 2 * (sqrt1 + sqrt2 - cross12 - cross21) * 1e-3 // J/m²

  // K_AB = -(2 × ΔG_AB / d₀) — negative because AB attraction → negative K
  const K_AB = -(2 * deltaG_AB / D0) // Pa

  return { K_AB, deltaG_AB }
}
