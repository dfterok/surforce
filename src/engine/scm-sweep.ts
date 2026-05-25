import { phSurfacePotential, surfaceSpeciation, chargeComponents } from './ph-surface-potential'
import { ccmSurfacePotential } from './ccm-surface-potential'
import { tlmSurfacePotential } from './tlm-surface-potential'
import type { InputParameters, ScmSweepRow, ScmModel } from './types'

/**
 * Solve surface potential for a single pH value using the specified SCM model.
 */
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

  // Default: DLM
  return phSurfacePotential(pH, CEC, S, Ns!, pKa1!, pKa2!, R, T, F, Z, elect, c, epsilon)
}

/**
 * SCM sweep over pH values — returns speciation, charge components, and potential.
 */
export function scmSweep(params: InputParameters, pHValues: number[]): ScmSweepRow[] {
  const { R, T, F, CEC, S, Ns, pKa1, pKa2 } = params

  return pHValues.map(pH => {
    const psi0 = solvePsi0(pH, params)
    return {
      pH,
      psi0,
      speciation: surfaceSpeciation(psi0, pH, Ns!, pKa1!, pKa2!, R, T, F),
      charge: chargeComponents(psi0, pH, CEC, S, Ns!, pKa1!, pKa2!, R, T, F),
    }
  })
}

/**
 * Generate dense pH points for smooth curve plotting.
 */
export function phRange(min: number, max: number, n: number): number[] {
  const step = (max - min) / (n - 1)
  return Array.from({ length: n }, (_, i) => min + step * i)
}
