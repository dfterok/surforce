/**
 * Midplane potential ψ_mid between two parallel plates
 *
 * Solves a nonlinear equation for the potential at the midpoint.
 * Result is clamped to negative values.
 *
 * Ported from calculator.py:318-325
 */

import { exp, asin, pi as PI } from 'mathjs'
import { solve } from './math-utils'

const PI_NUM = Number(PI)

export function midPotential(
  Z: number,   // Ion valence
  F: number,   // Faraday constant
  R: number,   // Gas constant
  T: number,   // Temperature, K
  k: number,   // Debye inverse length, 1/m
  psi0: number, // Surface potential, V
  d: number,    // Plate separation, m
): number {
  const ZFR = Z * F / R / T

  let psimid = solve(
    (x: number) => {
      const expTerm = exp(ZFR * (psi0 - x) / 2)
      // Guard asin domain
      const asinArg = Math.min(1, Math.max(-1, Number(expTerm)))
      return (
        (PI_NUM / 2 * (
          1 + 0.25 * Number(exp(2 * ZFR * x)) + 1.3 * 1.3 / 2.4 / 2.4 * Number(exp(4 * ZFR * x))
        ))
        - asin(asinArg)
        - (0.25 * d * k * Number(exp(-1 * ZFR * x / 2)))
      )
    },
    psi0, // Initial guess: near surface potential
    { domain: [psi0 * 2, -1e-10] }, // Should be negative
  )

  // Clamp: midplane potential must be negative (repulsive system)
  if (psimid >= 0) {
    psimid = -0.00001
  }

  return psimid
}
