/**
 * DLVO total force = EDL + van der Waals
 *
 * Ported from calculator.py:385-387
 */

export function forceDlvo(edl: number, vdw: number): number {
  return edl + vdw
}
