/**
 * EDL (electrical double layer) force between plates (SI)
 *
 * P_EDL = 2 R T c_SI [cosh(Z F ψ_mid / (R T)) - 1]  [Pa]
 *
 * where c_SI is in mol/m³.
 * c from UI is in mol/L, so multiply by 1000.
 */

import { cosh } from 'mathjs'

export function forceEdl(
  R: number,
  T: number,
  c: number,    // mol/L
  Z: number,
  F: number,
  psimid: number,
): number {
  return 2 * R * T * c * 1000 * (Number(cosh(Z * F * psimid / R / T)) - 1)
}
