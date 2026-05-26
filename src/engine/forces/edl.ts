/**
 * EDL (electrical double layer) disjoining pressure between plates (SI)
 *
 * Osmotic pressure at the midplane from Poisson-Boltzmann first integral:
 *
 *   1:1: P = 2c·RT × (cosh(ZFψ_mid/RT) - 1)
 *   1:2: P = c·RT × (2·exp(-ZFψ_mid/RT) + exp(2ZFψ_mid/RT) - 3)
 *   2:1: P = c·RT × (exp(-2ZFψ_mid/RT) + 2·exp(ZFψ_mid/RT) - 3)
 *
 * c in mol/L → multiplied by 1000 to get mol/m³.
 * Result in Pa.
 */

import type { ElectrolyteType } from '../types'

export function forceEdl(
  R: number,
  T: number,
  c: number,    // mol/L
  Z: number,
  F: number,
  psimid: number,
  elect: ElectrolyteType = 11,
): number {
  const cSI = c * 1000
  const ZFpsi = Z * F * psimid / (R * T)

  if (elect === 11) {
    // 1:1: P = 2cRT(cosh(ZFψ_mid/RT) - 1)
    return 2 * R * T * cSI * (Math.cosh(ZFpsi) - 1)

  } else if (elect === 12) {
    // 1:2 (CaCl₂): P = cRT(exp(-2ZFψ/RT) + 2·exp(ZFψ/RT) - 3)
    return R * T * cSI * (Math.exp(-2 * ZFpsi) + 2 * Math.exp(ZFpsi) - 3)

  } else {
    // 2:1 (Na₂SO₄): P = cRT(2·exp(-ZFψ/RT) + exp(2ZFψ/RT) - 3)
    return R * T * cSI * (2 * Math.exp(-ZFpsi) + Math.exp(2 * ZFpsi) - 3)
  }
}
