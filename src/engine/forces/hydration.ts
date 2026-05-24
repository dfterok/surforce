/**
 * Hydration force between plates (SI)
 *
 * P_hy = P₀ · exp(-d / λ)  [Pa]
 *
 * P₀ = 3.374×10⁹ Pa (contact pressure)
 * λ = 1/5.76 nm ≈ 0.174 nm (decay length)
 *
 * d: plate separation (m)
 */

import { exp } from 'mathjs'

export function forceHydration(d: number): number {
  // d × 1e9 converts m to nm; decay rate 5.76 nm⁻¹
  return 3.374e9 * Number(exp(-5.76 * d * 1e9))
}
