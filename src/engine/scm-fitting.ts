/**
 * SCM Parameter Fitting Engine
 *
 * Fits SCM model parameters to experimental data by minimizing SSR
 * using Nelder-Mead optimization.
 *
 * Supports:
 * - Adsorption edge fitting (pH vs % adsorbed) via competitiveSweep
 * - Surface charge fitting (pH vs σ_total) via scmSweep
 */

import { nelderMead } from './nelder-mead'
import { scmSweep, phRange } from './scm-sweep'
import { competitiveSweep } from './competitive-adsorption'
import { ION_GAMMA } from './types'
import type {
  FittingConfig, FittingResult, FittableParam,
  InputParameters, ScmModel,
} from './types'

/**
 * Build InputParameters from config + fitted parameter values.
 */
function buildParams(config: FittingConfig, paramValues: Record<string, number>): InputParameters {
  const ionGamma = ION_GAMMA[config.ionType as keyof typeof ION_GAMMA] ?? 1.11

  const params: InputParameters = {
    R: config.R, T: config.T, F: config.F,
    CEC: config.CEC, S: config.S,
    epsilon: config.epsilon, A: 0,
    c: config.c, d: 0,
    Z: ionGamma, psi0_manual: 0,
    elect: config.elect,
    ionType: config.ionType as any,
    calcMode: 'equation',
    geometry: 'plate-plate',
    sphereRadius1: 0, sphereRadius2: 0,
    scmModel: config.model,
    Ns: config.Ns ?? 10,
    pKa1: config.pKa1 ?? 4,
    pKa2: config.pKa2 ?? 8,
    C1: config.C1 ?? 1,
    C2: config.C2 ?? 0.2,
    logKPlus: config.logKPlus ?? -1,
    logKMinus: config.logKMinus ?? -5,
  }

  // Override with fitted/fixed param values
  for (const [key, val] of Object.entries(paramValues)) {
    if (key === 'Ns') params.Ns = val
    else if (key === 'pKa1') params.pKa1 = val
    else if (key === 'pKa2') params.pKa2 = val
    else if (key === 'C1') params.C1 = val
    else if (key === 'C2') params.C2 = val
    else if (key === 'logKPlus') params.logKPlus = val
    else if (key === 'logKMinus') params.logKMinus = val
  }

  return params
}

/**
 * Cost function: SSR between model predictions and experimental data.
 */
function costFunction(
  paramValues: number[],
  config: FittingConfig,
  activeParams: FittableParam[],
  pHValues: number[],
  observedValues: number[],
): number {
  // Build named param map
  const namedParams: Record<string, number> = {}
  for (const p of config.params) namedParams[p.key] = p.initialValue
  for (let i = 0; i < activeParams.length; i++) {
    namedParams[activeParams[i].key] = paramValues[i]
  }

  const params = buildParams(config, namedParams)

  try {
    let predicted: number[]

    if (config.dataType === 'surfaceCharge') {
      const rows = scmSweep(params, pHValues)
      predicted = rows.map(r => r.charge.sigma_total)
      // If some pH points failed, pad with zeros
      while (predicted.length < pHValues.length) predicted.push(0)
    } else {
      // Adsorption — use first ion
      const ions = config.ions
      if (ions.length === 0) return 1e20
      const rows = competitiveSweep(params, pHValues, ions, config.solidConc)
      predicted = rows.map(r => r.adsorbed[ions[0].id] ?? 0)
      while (predicted.length < pHValues.length) predicted.push(0)
    }

    let ssr = 0
    for (let i = 0; i < observedValues.length; i++) {
      ssr += (predicted[i] - observedValues[i]) ** 2
    }
    return isFinite(ssr) ? ssr : 1e20
  } catch {
    return 1e20
  }
}

/**
 * Run full fitting: multi-restart Nelder-Mead optimization.
 */
export function runFitting(
  config: FittingConfig,
  data: { pH: number; value: number }[],
): FittingResult {
  const activeParams = config.params.filter(p => p.isFitted)

  if (activeParams.length === 0 || data.length === 0) {
    return emptyResult(data)
  }

  const pHValues = data.map(d => d.pH)
  const observedValues = data.map(d => d.value)

  const x0 = activeParams.map(p => p.initialValue)
  const bounds = activeParams.map(p => [p.lowerBound, p.upperBound] as [number, number])

  let bestX = x0.slice()
  let bestCost = Infinity
  let totalIter = 0

  for (let restart = 0; restart < config.restarts; restart++) {
    const start = restart === 0 ? x0 : perturb(x0, bounds)
    const result = nelderMead(
      x => costFunction(x, config, activeParams, pHValues, observedValues),
      start,
      { maxIterations: config.maxIterations, tolerance: config.tolerance, bounds },
    )
    totalIter += result.iterations

    if (result.cost < bestCost) {
      bestCost = result.cost
      bestX = result.x.slice()
    }
  }

  // Build named params from best result
  const bestParams: Record<string, number> = {}
  for (const p of config.params) bestParams[p.key] = p.initialValue
  for (let i = 0; i < activeParams.length; i++) {
    bestParams[activeParams[i].key] = bestX[i]
  }

  // Compute R² and RMSE
  const yMean = observedValues.reduce((a, b) => a + b, 0) / observedValues.length
  const ssTot = observedValues.reduce((a, y) => a + (y - yMean) ** 2, 0)
  const rSquared = ssTot > 0 ? Math.max(0, 1 - bestCost / ssTot) : 0
  const rmse = Math.sqrt(bestCost / observedValues.length)

  // Generate dense model curve for chart
  const namedParams: Record<string, number> = {}
  for (const p of config.params) namedParams[p.key] = p.initialValue
  for (let i = 0; i < activeParams.length; i++) {
    namedParams[activeParams[i].key] = bestX[i]
  }
  const params = buildParams(config, namedParams)
  const densePH = phRange(Math.min(...pHValues) - 0.5, Math.max(...pHValues) + 0.5, 200)

  let modelCurve: { pH: number; predicted: number }[]
  try {
    if (config.dataType === 'surfaceCharge') {
      const rows = scmSweep(params, densePH)
      modelCurve = rows.map(r => ({ pH: r.pH, predicted: r.charge.sigma_total }))
    } else {
      const ions = config.ions
      const rows = competitiveSweep(params, densePH, ions, config.solidConc)
      modelCurve = rows.map(r => ({ pH: r.pH, predicted: r.adsorbed[ions[0]?.id ?? ''] ?? 0 }))
    }
  } catch {
    modelCurve = []
  }

  return {
    bestParams,
    costValue: bestCost,
    rSquared,
    rmse,
    iterations: totalIter,
    converged: bestCost < 1e10,
    modelCurve,
    experimentalPoints: data.map(d => ({ pH: d.pH, observed: d.value })),
  }
}

function perturb(x0: number[], bounds: [number, number][]): number[] {
  return x0.map((x, i) => {
    const [lo, hi] = bounds[i]
    const range = hi - lo
    const delta = (Math.random() - 0.5) * range * 0.3
    return Math.max(lo, Math.min(hi, x + delta))
  })
}

function emptyResult(data: { pH: number; value: number }[]): FittingResult {
  return {
    bestParams: {},
    costValue: 0,
    rSquared: 0,
    rmse: 0,
    iterations: 0,
    converged: false,
    modelCurve: [],
    experimentalPoints: data.map(d => ({ pH: d.pH, observed: d.value })),
  }
}
