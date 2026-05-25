/**
 * Nelder-Mead (Downhill Simplex) Optimizer
 *
 * Derivative-free optimization with bounded parameters.
 * Internally normalizes parameters to [0,1] for well-conditioned simplex.
 *
 * Standard coefficients: α=1, γ=2, ρ=0.5, σ=0.5
 */

export interface NelderMeadOptions {
  maxIterations?: number
  tolerance?: number
  initialStep?: number
  bounds?: [number, number][]
}

export interface NelderMeadResult {
  x: number[]
  cost: number
  iterations: number
}

const ALPHA = 1.0
const GAMMA = 2.0
const RHO = 0.5
const SIGMA_SHRINK = 0.5

function clip(x: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, x))
}

function toNormalized(physical: number[], bounds: [number, number][]): number[] {
  return physical.map((v, i) => {
    const [lo, hi] = bounds[i]
    return hi > lo ? (v - lo) / (hi - lo) : 0.5
  })
}

function toPhysical(normalized: number[], bounds: [number, number][]): number[] {
  return normalized.map((v, i) => {
    const [lo, hi] = bounds[i]
    return lo + clip(v, 0, 1) * (hi - lo)
  })
}

export function nelderMead(
  costFn: (x: number[]) => number,
  x0: number[],
  options: NelderMeadOptions = {},
): NelderMeadResult {
  const n = x0.length
  if (n === 0) return { x: [], cost: costFn([]), iterations: 0 }

  const maxIter = options.maxIterations ?? 1000
  const tol = options.tolerance ?? 1e-8
  const step = options.initialStep ?? 0.1
  const bounds = options.bounds ?? x0.map(() => [-1e10, 1e10] as [number, number])

  // Wrapped cost: physical → normalized → cost, with penalty for out-of-bounds
  const fNorm = (xNorm: number[]): number => {
    const xPhys = toPhysical(xNorm, bounds)
    try {
      return costFn(xPhys)
    } catch {
      return 1e20
    }
  }

  // Build initial simplex in normalized space
  const x0Norm = toNormalized(x0, bounds)
  const simplex: number[][] = [x0Norm.slice()]
  for (let i = 0; i < n; i++) {
    const vertex = x0Norm.slice()
    vertex[i] = clip(vertex[i] + step, 0, 1)
    simplex.push(vertex)
  }

  let fValues = simplex.map(v => fNorm(v))
  let iterations = 0

  for (let iter = 0; iter < maxIter; iter++) {
    iterations++

    // Sort by cost
    const order = fValues.map((f, i) => ({ f, i })).sort((a, b) => a.f - b.f)
    const sorted = order.map(o => simplex[o.i])
    const sortedF = order.map(o => o.f)

    // Convergence check
    const fBest = sortedF[0]
    const fWorst = sortedF[n]
    if (Math.abs(fWorst - fBest) < tol || (fBest === 0 && fWorst === 0)) {
      return { x: toPhysical(sorted[0], bounds), cost: fBest, iterations }
    }

    // Centroid of all except worst
    const centroid = new Array(n).fill(0)
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) centroid[j] += sorted[i][j]
    }
    for (let j = 0; j < n; j++) centroid[j] /= n

    // Reflection
    const xr = centroid.map((c, j) => clip(c + ALPHA * (c - sorted[n][j]), 0, 1))
    const fr = fNorm(xr)

    if (fr >= sortedF[0] && fr < sortedF[n - 1]) {
      simplex[order[n].i] = xr
      fValues[order[n].i] = fr
      continue
    }

    // Expansion
    if (fr < sortedF[0]) {
      const xe = centroid.map((c, j) => clip(c + GAMMA * (xr[j] - c), 0, 1))
      const fe = fNorm(xe)
      if (fe < fr) {
        simplex[order[n].i] = xe
        fValues[order[n].i] = fe
      } else {
        simplex[order[n].i] = xr
        fValues[order[n].i] = fr
      }
      continue
    }

    // Contraction
    const xc = centroid.map((c, j) => clip(c + RHO * (sorted[n][j] - c), 0, 1))
    const fc = fNorm(xc)
    if (fc < sortedF[n]) {
      simplex[order[n].i] = xc
      fValues[order[n].i] = fc
      continue
    }

    // Shrink toward best
    for (let i = 1; i <= n; i++) {
      const idx = order[i].i
      for (let j = 0; j < n; j++) {
        simplex[idx][j] = clip(sorted[0][j] + SIGMA_SHRINK * (sorted[i][j] - sorted[0][j]), 0, 1)
      }
      fValues[idx] = fNorm(simplex[idx])
    }
  }

  // Return best found
  const bestIdx = fValues.indexOf(Math.min(...fValues))
  return { x: toPhysical(simplex[bestIdx], bounds), cost: fValues[bestIdx], iterations }
}
