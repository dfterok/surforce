import { phSurfacePotential, surfaceSpeciation, chargeComponents } from './ph-surface-potential'
import { ccmSurfacePotential } from './ccm-surface-potential'
import { tlmSurfacePotential } from './tlm-surface-potential'
import { chargeDensity } from './charge-density'
import type { InputParameters, ScmSweepRow, ScmModel, SpeciationData } from './types'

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

function tlmSweepWithContinuation(params: InputParameters, pHValues: number[]): ScmSweepRow[] {
  const { R, T, F, CEC, S, Ns, pKa1, pKa2, Z, elect, c, epsilon, C1, C2, logKPlus, logKMinus } = params
  const results: ScmSweepRow[] = []
  let prevPsi0: number | undefined

  for (const pH of pHValues) {
    try {
      const result = tlmSurfacePotential(
        pH, CEC, S, Ns!, pKa1!, pKa2!, R, T, F, Z, elect, c, epsilon,
        C1!, C2!, logKPlus!, logKMinus!,
        { initialPsi0: prevPsi0 },
      )
      if (!isFinite(result.psi0)) { prevPsi0 = undefined; continue }

      const spec = surfaceSpeciation(result.psi0, pH, Ns!, pKa1!, pKa2!, R, T, F)

      // Compute electrolyte complex fractions at β-plane
      const FRT = F / (R * T)
      const KPlus = Math.pow(10, logKPlus!)
      const KMinus = Math.pow(10, logKMinus!)
      const M_beta = c * Math.exp(-FRT * result.psi_beta)
      const A_beta = c * Math.exp(FRT * result.psi_beta)
      const tlmSpec: SpeciationData = {
        ...spec,
        f_complexCation: KPlus * M_beta * spec.f_SONeg / (1 + KPlus * M_beta),
        f_complexAnion: KMinus * A_beta * spec.f_SOH2 / (1 + KMinus * A_beta),
      }

      results.push({
        pH,
        psi0: result.psi0,
        speciation: tlmSpec,
        charge: chargeComponents(result.psi0, pH, CEC, S, Ns!, pKa1!, pKa2!, R, T, F),
      })
      prevPsi0 = result.psi0
    } catch {
      prevPsi0 = undefined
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
