/**
 * Force composition functions
 */

/** DLVO total = EDL + van der Waals */
export function forceDlvo(edl: number, vdw: number): number {
  return edl + vdw
}

/** XDLVO total = EDL + van der Waals + hydrophobic + acid-base */
export function forceXdLvo(
  edl: number,
  vdw: number,
  hydrophobic: number,
  acidBase: number,
): number {
  return edl + vdw + hydrophobic + acidBase
}

/** Net force = XDLVO + hydration */
export function forceNet(
  edl: number,
  vdw: number,
  hy: number,
  hydrophobic: number = 0,
  acidBase: number = 0,
): number {
  return edl + vdw + hy + hydrophobic + acidBase
}
