/**
 * Lewis acid-base (polar) force between plates (SI)
 *
 * P_AB = K_AB × exp((d₀ - d) / λ_AB)  [Pa]
 *
 * K_AB: acid-base force constant (Pa, negative = attractive)
 * λ_AB: decay wavelength (m), typically 0.2–1.0 nm
 * d₀: minimum equilibrium distance (m), typically 0.157 nm
 * d: plate separation (m)
 *
 * Reference: van Oss, C. J. (1994) Interfacial Forces in Aqueous Media, Marcel Dekker
 */

const DEFAULT_D0 = 0.157e-9 // m (minimum equilibrium approach distance)

export function forceAcidBase(
  K_AB: number,    // Pa
  lambdaAB: number, // m
  d: number,        // m
  d0: number = DEFAULT_D0,
): number {
  if (d <= 0) return K_AB
  if (K_AB === 0 || lambdaAB === 0) return 0
  return K_AB * Math.exp((d0 - d) / lambdaAB)
}
