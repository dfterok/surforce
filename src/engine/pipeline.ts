/**
 * Calculation Pipeline
 *
 * Orchestrates single-point calculation.
 * All internal units are SI: c in mol/m³, ε in F/m, d in m, κ in m⁻¹.
 * The pipeline converts from UI units (c: mol/L, d: nm) to SI.
 */

import { surfPotential } from './surface-potential'
import { phSurfacePotential } from './ph-surface-potential'
import { midPotential } from './mid-potential'
import { xPotential } from './x-potential'
import { chargeDensity } from './charge-density'
import { electricField } from './electric-field'
import { forceEdl } from './forces/edl'
import { forceVdW } from './forces/vdw'
import { forceHydration } from './forces/hydration'
import { forceDlvo } from './forces/dlvo'
import { forceNet } from './forces/net'
import type { InputParameters, CalculationResult } from './types'

/**
 * Debye parameter κ (m⁻¹), correct for all electrolyte types.
 *
 *   1:1: κ² = 2F²Z²c / (εRT)     (Z = gamma coefficient)
 *   1:2: κ² = 6F²c  / (εRT)       (ionic strength: 2c·1² + c·2² = 6c)
 *   2:1: κ² = 6F²c  / (εRT)       (ionic strength: c·2² + 2c·1² = 6c)
 *
 * c in mol/m³, ε in F/m → result in m⁻¹
 */
function debyeKappa(
  F: number,
  Z: number,
  cSI: number,
  epsilon: number,
  R: number,
  T: number,
  elect: number,
): number {
  if (elect === 11) {
    return Math.sqrt(2 * F * F * Z * Z * cSI / epsilon / R / T)
  }
  // 1:2 and 2:1: κ² = 6F²c/(εRT)
  return Math.sqrt(6 * F * F * cSI / epsilon / R / T)
}

export function calculate(params: InputParameters): CalculationResult {
  const { R, T, F, CEC, S, epsilon, A, Z, c, d, psi0_manual, elect, calcMode } = params

  // c is in mol/L from UI; convert to mol/m³ for SI
  const cSI = c * 1000

  // Step 1: Debye parameter (SI: m⁻¹), correct for electrolyte type
  const k = debyeKappa(F, Z, cSI, epsilon, R, T, elect)

  // Step 2: Surface potential
  let psi0: number
  if (calcMode === 'equation' as string) {
    psi0 = surfPotential(CEC, S, Z, R, T, F, elect, k, c)
  } else if (calcMode === 'ph' as string) {
    psi0 = phSurfacePotential(
      params.pH!, CEC, S, params.Ns!, params.pKa1!, params.pKa2!,
      R, T, F, Z, elect, c, epsilon,
    )
  } else {
    psi0 = psi0_manual
  }

  // Step 3: Midplane potential (uses electrolyte-specific PB equation)
  const psimid = midPotential(Z, F, R, T, k, psi0, d, elect, c, epsilon)

  // Step 4: Potential at distance x
  const psix = xPotential(Z, F, R, T, epsilon, k, elect, psi0, c, d)

  // Step 5: Electric field
  const E = electricField(R, T, epsilon, Z, F, psix, c)

  // Step 6: Charge density
  const sigma = chargeDensity(R, T, F, Z, elect, psi0, c, epsilon)

  // Step 7: Forces (all output in Pa)
  const pedl = forceEdl(R, T, c, Z, F, psimid, elect)
  const pvdW = forceVdW(A, d)
  const phy = forceHydration(d)

  return {
    kappa: k,
    debyeLength: 1 / k * 1e9, // m → nm
    psi0,
    psimid,
    psix,
    sigma,
    E,
    pedl,
    pvdW,
    phy,
    pdlvo: forceDlvo(pedl, pvdW),
    pnet: forceNet(pedl, pvdW, phy),
  }
}
