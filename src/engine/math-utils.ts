/**
 * Numerical root-finding utilities
 *
 * Brent's method for robust 1D root-finding (outer solves).
 * Newton-Raphson for fast convergence with good initial guess (inner solves).
 */

import type { SolverOptions } from './types'

const DEFAULT_MAX_ITER = 100
const DEFAULT_TOL = 1e-10
const H = 1e-8 // step size for numerical differentiation

/**
 * Newton-Raphson with numerical differentiation.
 * Fast convergence when initial guess is close to root.
 */
export function newtonRaphson(
  f: (x: number) => number,
  x0: number,
  opts: SolverOptions = {},
): number {
  const maxIter = opts.maxIter ?? DEFAULT_MAX_ITER
  const tol = opts.tol ?? DEFAULT_TOL
  let x = x0

  for (let i = 0; i < maxIter; i++) {
    const fx = f(x)
    if (Math.abs(fx) < tol) return x

    const dfx = (f(x + H) - f(x - H)) / (2 * H)
    if (Math.abs(dfx) < 1e-15) break

    const xNew = x - fx / dfx

    // Dampen large jumps to prevent divergence
    const jump = Math.abs(xNew - x)
    const maxJump = 0.5
    x = jump > maxJump ? x + Math.sign(xNew - x) * maxJump : xNew
  }

  return x
}

/**
 * Brent's method — robust 1D root-finding with guaranteed convergence.
 * No derivatives needed.
 */
export function brent(
  f: (x: number) => number,
  a: number,
  b: number,
  opts: SolverOptions = {},
): number {
  const maxIter = opts.maxIter ?? DEFAULT_MAX_ITER
  const tol = opts.tol ?? DEFAULT_TOL

  let fa = f(a)
  let fb = f(b)

  if (Math.abs(fa) < tol) return a
  if (Math.abs(fb) < tol) return b

  if (fa * fb > 0) {
    // Try to expand the bracket (limited to physical range)
    const expand = 1.5
    for (let i = 0; i < 10; i++) {
      const range = b - a
      a -= range * (expand - 1)
      b += range * (expand - 1)
      fa = f(a)
      fb = f(b)
      if (fa * fb <= 0) break
    }
    if (fa * fb > 0) return (a + b) / 2
  }

  if (Math.abs(fa) < Math.abs(fb)) {
    ;[a, b] = [b, a]
    ;[fa, fb] = [fb, fa]
  }

  let c = a, fc = fa
  let d = b - a, e = d
  let mflag = true

  for (let i = 0; i < maxIter; i++) {
    if (Math.abs(fb) < tol || Math.abs(b - a) < tol) return b

    let s: number
    if (fa !== fc && fb !== fc) {
      s = (a * fb * fc) / ((fa - fb) * (fa - fc))
        + (b * fa * fc) / ((fb - fa) * (fb - fc))
        + (c * fa * fb) / ((fc - fa) * (fc - fb))
    } else {
      s = b - fb * (b - a) / (fb - fa)
    }

    const cond1 = !((3 * a + b) / 4 < s && s < b)
    const cond2 = mflag && Math.abs(s - b) >= Math.abs(b - c) / 2
    const cond3 = !mflag && Math.abs(s - b) >= Math.abs(c - d) / 2
    const cond4 = mflag && Math.abs(b - c) < tol
    const cond5 = !mflag && Math.abs(c - d) < tol

    if (cond1 || cond2 || cond3 || cond4 || cond5) {
      s = (a + b) / 2
      mflag = true
    } else {
      mflag = false
    }

    const fs = f(s)
    d = c; c = b; fc = fb

    if (fa * fs < 0) {
      b = s; fb = fs
    } else {
      a = s; fa = fs
    }

    if (Math.abs(fa) < Math.abs(fb)) {
      ;[a, b] = [b, a]
      ;[fa, fb] = [fb, fa]
    }
  }

  return b
}

/**
 * Main solver: Brent's method with domain bracketing.
 */
export function solve(
  f: (x: number) => number,
  x0: number,
  opts: SolverOptions = {},
): number {
  const domain = opts.domain ?? [x0 - 2, x0 + 2]
  return brent(f, domain[0], domain[1], opts)
}
