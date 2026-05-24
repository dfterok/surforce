/**
 * van der Waals force between plates (SI)
 *
 * P_vdW = -A / (6π d³)  [Pa]
 *
 * A: Hamaker constant (J), d: plate separation (m)
 */

export function forceVdW(A: number, d: number): number {
  if (d <= 0) return -Infinity
  return -A / (6 * Math.PI * d * d * d)
}
