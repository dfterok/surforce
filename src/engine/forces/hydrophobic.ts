/**
 * Hydrophobic (structural) force between plates (SI)
 *
 * P_HB = -K₁₂₃ / d × exp(-d / λ_HB)  [Pa]
 *
 * K₁₂₃: hydrophobic force constant (J)
 * λ_HB: characteristic decay wavelength (m)
 * d: plate separation (m)
 *
 * Reference: Chrysikopoulos & Syngouna (2012), Colloids Surf. B 92, 74–83
 * Default: K₁₂₃ = 5.4426×10⁻¹⁸ J, λ = 1×10⁻⁷ m (from TU Crete XDLVO calculator)
 */

export function forceHydrophobic(
  K123: number,   // J
  lambdaChar: number, // m
  d: number,       // m
): number {
  if (d <= 0) return 0
  if (K123 === 0 || lambdaChar === 0) return 0
  return -K123 / d * Math.exp(-d / lambdaChar)
}
