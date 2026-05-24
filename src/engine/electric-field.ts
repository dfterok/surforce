/**
 * Electric field at distance x (SI)
 *
 * E = -sqrt(2 R T / ε · c_SI · (exp(-ZFψ(x)/RT) - 1))  [V/m]
 *
 * ε in F/m, c_SI in mol/m³
 */

import { sqrt, exp } from 'mathjs'

export function electricField(
  R: number,
  T: number,
  epsilon: number,  // F/m
  Z: number,
  F: number,
  psix: number,
  c: number,        // mol/L
): number {
  const cSI = c * 1000
  return -1 * sqrt(2 * R * T / epsilon * (
    cSI * (Number(exp(-1 * Z * F * psix / R / T)) - 1)
  )) as number
}
