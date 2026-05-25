/**
 * Calculation Pipeline
 *
 * Orchestrates single-point calculation.
 * All internal units are SI: c in mol/m³, ε in F/m, d in m, κ in m⁻¹.
 * The pipeline converts from UI units (c: mol/L, d: nm) to SI.
 */

import { kappa } from './kappa'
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

export function calculate(params: InputParameters): CalculationResult {
  const { R, T, F, CEC, S, epsilon, A, Z, c, d, psi0_manual, elect, calcMode } = params

  // c is in mol/L from UI; convert to mol/m³ for SI
  const cSI = c * 1000

  // Step 1: Debye parameter (SI: m⁻¹)
  const k = kappa(F, Z, cSI, epsilon, R, T)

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

  // Step 3: Midplane potential
  const psimid = midPotential(Z, F, R, T, k, psi0, d)

  // Step 4: Potential at distance x
  const psix = xPotential(Z, F, R, T, epsilon, k, elect, psi0, c, d)

  // Step 5: Electric field
  const E = electricField(R, T, epsilon, Z, F, psix, c)

  // Step 6: Charge density
  const sigma = chargeDensity(R, T, F, Z, elect, psi0, c, epsilon)

  // Step 7: Forces (all output in Pa)
  const pedl = forceEdl(R, T, c, Z, F, psimid)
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
