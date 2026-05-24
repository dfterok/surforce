/**
 * Surface potential ψ₀ from charge balance equation
 *
 * Three branches for 1:1, 1:2, 2:1 electrolyte types.
 * Each solves a nonlinear equation via the numerical solver.
 *
 * Ported from calculator.py:296-315
 */

import { sqrt, log, exp } from 'mathjs'
import { solve } from './math-utils'
import type { ElectrolyteType } from './types'

/**
 * Calculate surface potential from CEC charge balance.
 *
 * @param CEC  - Cation exchange capacity, cmol/kg
 * @param S    - Specific surface area, m²/g
 * @param Z    - Ion valence (with gamma coefficient)
 * @param R    - Gas constant
 * @param T    - Temperature, K
 * @param F    - Faraday constant
 * @param elect - Electrolyte type (11, 12, 21)
 * @param k    - Debye inverse length, 1/m
 * @param c    - Concentration, mol/L
 */
export function surfPotential(
  CEC: number,
  S: number,
  Z: number,
  R: number,
  T: number,
  F: number,
  elect: ElectrolyteType,
  k: number,
  c: number,
): number {
  const mean = CEC * k / S / Z * 1e-8

  if (elect === 11) {
    // 1:1 electrolyte
    // Solve: 1 + 4/(1+x) - 4/(1+x*exp(-1)) - mean/c = 0
    // Near x = -0.9999, domain |x| < 1
    const a = solve(
      (x: number) => 1 + 4 / (1 + x) - 4 / (1 + x * Number(exp(-1))) - mean / c,
      -0.9999,
      { domain: [-0.99999, -0.0001] },
    )
    return -2 * R * T / Z / F * Number(log((1 - a) / (1 + a)))

  } else if (elect === 12) {
    // 1:2 electrolyte
    // Solve: 1 + 6/(x-1) - 6/(x*exp(1)-1) - mean/c = 0
    // Near x = 1.0001, domain x > 1
    const b = solve(
      (x: number) => 1 + 6 / (x - 1) - 6 / (x * Number(exp(1)) - 1) - mean / c,
      1.0001,
      { domain: [1.00001, 100] },
    )
    return -1 * R * T / Z / F * Number(log((b * b + 4 * b + 1) / (b * b - 2 * b + 1)))

  } else {
    // 2:1 electrolyte
    const a1 = 2 + sqrt(3)
    const a2 = 2 - sqrt(3)
    const a3 = 3 * (2 + sqrt(3))
    const a4 = 3 * (2 - sqrt(3))

    // Solve the complex nonlinear equation near g = 0.6585
    const g = solve(
      (x: number) => {
        const e2x = Number(exp(2 * x))
        const e2x1 = Number(exp(2 * x + 1))
        return 1
          - a3 / (e2x1 - a1)
          + a3 / (e2x - a1)
          - a4 / (e2x1 - a2)
          + a4 / (e2x - a2)
          - mean / c
      },
      0.6585,
      { domain: [0.01, 5] },
    )

    const e2g = Number(exp(2 * g))
    return -R * T / F * Number(log((e2g + 1) ** 2 / (e2g ** 2 - 4 * e2g + 1)))
  }
}
