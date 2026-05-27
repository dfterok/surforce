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
import { forceHydrophobic } from './forces/hydrophobic'
import { forceAcidBase } from './forces/acid-base'
import { forceDlvo, forceXdLvo, forceNet } from './forces/net'
import { derjaguinFactor, effectiveRadius } from './geometry/derjaguin'
import { GeometryType } from './types'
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
  const { R, T, F, CEC, S, epsilon, A, Z, c, d, psi0_manual, elect, calcMode, geometry, pH } = params

  // Geometry setup
  const geo = geometry || GeometryType.PlatePlate
  const R1_m = (params.sphereRadius1 || 0) * 1e-9  // nm → m
  const R2_m = (params.sphereRadius2 || 0) * 1e-9
  const geoFactor = derjaguinFactor(geo, R1_m, R2_m)
  const R_eff = effectiveRadius(geo, R1_m, R2_m)

  // c is in mol/L from UI; convert to mol/m³ for SI
  const cSI = c * 1000

  // Step 1: Debye parameter (SI: m⁻¹), correct for electrolyte type
  const k = debyeKappa(F, Z, cSI, epsilon, R, T, elect)

  // Step 2: Surface potential
  let psi0: number
  if (calcMode === 'equation' as string) {
    psi0 = surfPotential(CEC, S, Z, R, T, F, elect, k, c)
  } else if (calcMode === 'ph' as string) {
    const { Ns = 100, pKa1 = 5.0, pKa2 = 9.0 } = params
    psi0 = phSurfacePotential(pH ?? 7, CEC, S, Ns, pKa1, pKa2, R, T, F, Z, elect, c, epsilon)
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

  // Step 7: Forces — all computed as plate-plate pressure first, then scaled by geometry
  const pedl_plate = forceEdl(R, T, c, Z, F, psimid, elect)
  const pvdW_plate = forceVdW(A, d)
  const phy_plate = forceHydration(d)

  // XDLVO forces
  const phydrophobic_plate = forceHydrophobic(
    params.K_hydrophobic || 0,
    params.lambdaHydrophobic || 1e-7,
    d,
  )
  const pacidBase_plate = forceAcidBase(
    params.K_acidBase || 0,
    params.lambdaAcidBase || 1e-9,
    d,
  )

  // Apply geometry scaling
  const pedl = pedl_plate * geoFactor
  const pvdW = pvdW_plate * geoFactor
  const phy = phy_plate * geoFactor
  const phydrophobic = phydrophobic_plate * geoFactor
  const pacidBase = pacidBase_plate * geoFactor

  const pdlvo = forceDlvo(pedl, pvdW)
  const pxdlvo = forceXdLvo(pedl, pvdW, phydrophobic, pacidBase)
  const pnet = forceNet(pedl, pvdW, phy, phydrophobic, pacidBase)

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
    phydrophobic,
    pacidBase,
    pdlvo,
    pxdlvo,
    pnet,
    geometry: geo,
    R_eff: R_eff,
  }
}
