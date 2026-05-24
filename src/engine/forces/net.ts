/**
 * Net force = DLVO + hydration
 *
 * Ported from calculator.py:390-392
 */

export function forceNet(edl: number, vdw: number, hy: number): number {
  return edl + vdw + hy
}
