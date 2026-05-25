/**
 * Competitive Adsorption Engine
 *
 * Extends the 2-pK surface complexation model with metal ion adsorption.
 * Metal ions Mᵢ compete with protons for surface sites:
 *
 *   ≡SO⁻ + Mᵢ^z⁺ ⇌ ≡SO⁻·Mᵢ^z⁺    log K_Mᵢ
 *
 * For DLM/CCM: metal complexes are at the 0-plane (inner-sphere).
 * For TLM: metal complexes are at the β-plane (outer-sphere by default).
 *
 * Mass balance per ion:
 *   Cᵢ,total = [Mᵢ]_solution + Γᵢ × solidConc × S × Ns × 1e-6 / 1000
 *
 * where Γᵢ is the fraction of sites occupied by ion i,
 * solidConc is in g/L, S in m²/g, Ns in μmol/m².
 */

import { phSurfacePotential, surfaceSpeciation } from './ph-surface-potential'
import { ccmSurfacePotential } from './ccm-surface-potential'
import { tlmSurfacePotential, type TlmSolveOptions } from './tlm-surface-potential'
import { chargeDensity } from './charge-density'
import type { InputParameters, CompetitiveIon, CompetitiveSweepRow, ScmModel } from './types'

/**
 * Calculate adsorption at a single pH point.
 *
 * Strategy:
 * 1. Solve ψ₀ using the proton-only model (as starting point)
 * 2. Compute metal ion adsorption with mass balance iteration
 *
 * Returns adsorption data for each ion.
 */
function solveAdsorption(
  pH: number,
  params: InputParameters,
  ions: CompetitiveIon[],
  solidConc: number, // g/L
  tlmOpts: TlmSolveOptions = {},
): CompetitiveSweepRow | null {
  const { R, T, F, CEC, S, Ns, pKa1, pKa2, Z, elect, c, epsilon, scmModel, C1, C2, logKPlus, logKMinus } = params
  const model: ScmModel = scmModel ?? 'dlm'

  // Step 1: Get surface potential from proton-only model
  let psi0: number
  try {
    if (model === 'ccm') {
      psi0 = ccmSurfacePotential(pH, CEC, S, Ns!, pKa1!, pKa2!, R, T, F, C1!)
    } else if (model === 'tlm') {
      const result = tlmSurfacePotential(pH, CEC, S, Ns!, pKa1!, pKa2!, R, T, F, Z, elect, c, epsilon, C1!, C2!, logKPlus!, logKMinus!, tlmOpts)
      psi0 = result.psi0
      tlmOpts.initialPsiD = result.psi_d
      tlmOpts.initialPsi0 = result.psi0
    } else {
      psi0 = phSurfacePotential(pH, CEC, S, Ns!, pKa1!, pKa2!, R, T, F, Z, elect, c, epsilon)
    }
  } catch {
    return null
  }

  if (!isFinite(psi0)) return null

  // Step 2: Get protonation speciation
  const spec = surfaceSpeciation(psi0, pH, Ns!, pKa1!, pKa2!, R, T, F)

  // Boltzmann factor for surface potential
  const expFactor = Math.exp(-F * psi0 / (R * T))

  // Step 3: For each ion, compute adsorption with mass balance
  // Γᵢ = K_Mᵢ × [Mᵢ]_solution × f_SO⁻ × exp(-zᵢFψ₀/RT)
  // Mass balance: Cᵢ,total = [Mᵢ] + Γᵢ × solidConc × S × Ns × F × 1e-6 / 1000

  const totalSites = Ns! * S * solidConc * 1e-6 // mol/L of total surface sites

  const adsorbed: Record<string, number> = {}
  const fractions: Record<string, number> = {}
  const solution: Record<string, number> = {}

  for (const ion of ions) {
    const K_M = Math.pow(10, ion.logK)
    const cTotal = ion.concMantissa * Math.pow(10, ion.concExponent) // mol/L

    // Boltzmann correction for ion charge at the surface
    const boltzmannIon = Math.exp(-ion.charge * F * psi0 / (R * T))

    // Affinity coefficient: K_M × f_SO⁻ × boltzmann
    const affinity = K_M * spec.f_SONeg * boltzmannIon

    // Solve mass balance: C_total = C_sol + affinity × C_sol × totalSites
    // C_total = C_sol × (1 + affinity × totalSites)
    const cSol = cTotal / (1 + affinity * totalSites)
    const gammaIon = affinity * cSol * totalSites // adsorbed amount (mol/L equivalent)

    const pctAdsorbed = (gammaIon / cTotal) * 100

    adsorbed[ion.id] = Math.min(100, Math.max(0, pctAdsorbed))
    fractions[ion.id] = gammaIon / (Ns! * S * solidConc * 1e-6) // fraction of total sites
    solution[ion.id] = cSol
  }

  return { pH, psi0, adsorbed, fractions, solution }
}

/**
 * Competitive adsorption sweep over pH range.
 */
export function competitiveSweep(
  params: InputParameters,
  pHValues: number[],
  ions: CompetitiveIon[],
  solidConc: number,
): CompetitiveSweepRow[] {
  if (ions.length === 0 || solidConc <= 0) return []

  const tlmOpts: TlmSolveOptions = {}
  const results: CompetitiveSweepRow[] = []
  for (const pH of pHValues) {
    try {
      const row = solveAdsorption(pH, params, ions, solidConc, tlmOpts)
      if (row) results.push(row)
    } catch {
      // skip failed pH points
    }
  }
  return results
}
