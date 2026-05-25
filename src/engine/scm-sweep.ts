import { phSurfacePotential, surfaceSpeciation, chargeComponents } from './ph-surface-potential'
import { ccmSurfacePotential } from './ccm-surface-potential'
import { tlmSurfacePotential } from './tlm-surface-potential'
import type { InputParameters, ScmSweepRow, ScmModel } from './types'

function solvePsi0(pH: number, params: InputParameters): number {
  const { R, T, F, CEC, S, Ns, pKa1, pKa2, Z, elect, c, epsilon, scmModel, C1, C2, logKPlus, logKMinus } = params
  const model: ScmModel = scmModel ?? 'dlm'

  if (model === 'ccm') {
    return ccmSurfacePotential(pH, CEC, S, Ns!, pKa1!, pKa2!, R, T, F, C1!)
  }

  if (model === 'tlm') {
    const result = tlmSurfacePotential(pH, CEC, S, Ns!, pKa1!, pKa2!, R, T, F, Z, elect, c, epsilon, C1!, C2!, logKPlus!, logKMinus!)
    return result.psi0
  }

  return phSurfacePotential(pH, CEC, S, Ns!, pKa1!, pKa2!, R, T, F, Z, elect, c, epsilon)
}

/**
 * TLM sweep with warm-starting (continuation).
 * Uses previous point's ψ_d and ψ₀ as initial guesses for the next pH.
 */
function tlmSweepWithContinuation(params: InputParameters, pHValues: number[]): ScmSweepRow[] {
  const { R, T, F, CEC, S, Ns, pKa1, pKa2, Z, elect, c, epsilon, C1, C2, logKPlus, logKMinus } = params
  const results: ScmSweepRow[] = []

  let prevPsiD: number | undefined
  let prevPsi0: number | undefined

  for (const pH of pHValues) {
    try {
      const result = tlmSurfacePotential(
        pH, CEC, S, Ns!, pKa1!, pKa2!, R, T, F, Z, elect, c, epsilon,
        C1!, C2!, logKPlus!, logKMinus!,
        { initialPsiD: prevPsiD, initialPsi0: prevPsi0 },
      )
      if (!isFinite(result.psi0)) continue

      prevPsiD = result.psi_d
      prevPsi0 = result.psi0

      results.push({
        pH,
        psi0: result.psi0,
        speciation: surfaceSpeciation(result.psi0, pH, Ns!, pKa1!, pKa2!, R, T, F),
        charge: chargeComponents(result.psi0, pH, CEC, S, Ns!, pKa1!, pKa2!, R, T, F),
      })
    } catch {
      // skip failed pH points
    }
  }
  return results
}

export function scmSweep(params: InputParameters, pHValues: number[]): ScmSweepRow[] {
  const model: ScmModel = params.scmModel ?? 'dlm'

  // TLM uses continuation for numerical stability
  if (model === 'tlm') {
    return tlmSweepWithContinuation(params, pHValues)
  }

  // DLM and CCM: standard sweep
  const { R, T, F, CEC, S, Ns, pKa1, pKa2 } = params
  const results: ScmSweepRow[] = []
  for (const pH of pHValues) {
    try {
      const psi0 = solvePsi0(pH, params)
      if (!isFinite(psi0)) continue
      results.push({
        pH,
        psi0,
        speciation: surfaceSpeciation(psi0, pH, Ns!, pKa1!, pKa2!, R, T, F),
        charge: chargeComponents(psi0, pH, CEC, S, Ns!, pKa1!, pKa2!, R, T, F),
      })
    } catch {
      // skip failed pH points
    }
  }
  return results
}

export function phRange(min: number, max: number, n: number): number[] {
  const step = (max - min) / (n - 1)
  return Array.from({ length: n }, (_, i) => min + step * i)
}
