/**
 * Numerical root-finding utilities — replaces scipy.optimize.fsolve
 *
 * All solvers handle single-variable scalar functions.
 * Used by surface-potential.ts and mid-potential.ts.
 */

import type { SolverOptions } from './types'

const DEFAULT_MAX_ITER = 100
const DEFAULT_TOL = 1e-10
const H = 1e-8 // Step size for numerical differentiation

/**
 * Newton-Raphson method with numerical differentiation.
 * Fast convergence when initial guess is close to root.
 */
export function newtonRaphson(
  f: (x: number) => number,
  x0: number,
  opts: SolverOptions = {},
): { root: number; converged: boolean; iterations: number } {
  const maxIter = opts.maxIter ?? DEFAULT_MAX_ITER
  const tol = opts.tol ?? DEFAULT_TOL
  let x = x0

  for (let i = 0; i < maxIter; i++) {
    const fx = f(x)
    if (Math.abs(fx) < tol) {
      return { root: x, converged: true, iterations: i }
    }

    // Numerical derivative via central difference
    const dfx = (f(x + H) - f(x - H)) / (2 * H)

    if (Math.abs(dfx) < 1e-15) {
      return { root: x, converged: false, iterations: i }
    }

    x = x - fx / dfx
  }

  return { root: x, converged: Math.abs(f(x)) < tol, iterations: maxIter }
}

/**
 * Bisection method — guaranteed convergence for continuous functions
 * when f(a) and f(b) have opposite signs.
 */
export function bisection(
  f: (x: number) => number,
  a: number,
  b: number,
  opts: SolverOptions = {},
): { root: number; converged: boolean; iterations: number } {
  const maxIter = opts.maxIter ?? DEFAULT_MAX_ITER
  const tol = opts.tol ?? DEFAULT_TOL

  let fa = f(a)
  let fb = f(b)

  if (fa * fb > 0) {
    return { root: (a + b) / 2, converged: false, iterations: 0 }
  }

  for (let i = 0; i < maxIter; i++) {
    const mid = (a + b) / 2
    const fmid = f(mid)

    if (Math.abs(fmid) < tol || (b - a) / 2 < tol) {
      return { root: mid, converged: true, iterations: i + 1 }
    }

    if (fa * fmid < 0) {
      b = mid
      fb = fmid
    } else {
      a = mid
      fa = fmid
    }
  }

  return { root: (a + b) / 2, converged: false, iterations: maxIter }
}

/**
 * Robust solver: tries Newton-Raphson first, falls back to bisection.
 * This replaces scipy.optimize.fsolve for all single-variable cases.
 */
export function solve(
  f: (x: number) => number,
  x0: number,
  opts: SolverOptions = {},
): number {
  // Try Newton-Raphson first
  const nr = newtonRaphson(f, x0, opts)
  if (nr.converged) {
    return nr.root
  }

  // Fallback to bisection if domain is provided
  if (opts.domain) {
    const [a, b] = opts.domain
    const bis = bisection(f, a, b, opts)
    if (bis.converged) {
      return bis.root
    }
  }

  // Last resort: return Newton-Raphson result even if not fully converged
  return nr.root
}
