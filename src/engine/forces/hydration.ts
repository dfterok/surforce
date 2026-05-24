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
  if (d <= 0) return 3.374e9
  return 3.374e9 * Number(exp(-5.76 * d * 1e9))
}
