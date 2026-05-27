/**
 * Derjaguin Approximation — geometry conversion
 *
 * Converts plate-plate pressure (Pa) to sphere-plate / sphere-sphere force (N).
 *
 * Derjaguin approximation (valid when κR >> 1, i.e. particle much larger than Debye length):
 *   F_sphere-plate(h) = 2πR₁ × P_plate-plate(h)
 *   F_sphere-sphere(h) = 2πR_eff × P_plate-plate(h)
 *   R_eff = R₁R₂ / (R₁ + R₂)
 *
 * Interaction energy by integrating force from h to ∞:
 *   V(h) = ∫[h→∞] F(d) dd
 */

import { GeometryType } from '../types'

/** Effective radius for Derjaguin approximation */
export function effectiveRadius(
  geometry: GeometryType,
  R1: number, // m
  R2: number, // m (unused for sphere-plate)
): number {
  if (geometry === GeometryType.PlatePlate) return Infinity
  if (geometry === GeometryType.SpherePlate) return R1
  // sphere-sphere: reduced radius
  return R1 * R2 / (R1 + R2)
}

/** Derjaguin factor: multiply plate-plate pressure by this to get force */
export function derjaguinFactor(
  geometry: GeometryType,
  R1: number, // m
  R2: number, // m
): number {
  if (geometry === GeometryType.PlatePlate) return 1
  return 2 * Math.PI * effectiveRadius(geometry, R1, R2)
}

/** Convert plate-plate pressure (Pa) to geometry-specific force (N) */
export function plateToGeometryForce(
  platePressure: number,
  geometry: GeometryType,
  R1: number, // m
  R2: number, // m
): number {
  return platePressure * derjaguinFactor(geometry, R1, R2)
}

/** Convert plate-plate pressure (Pa) to geometry-specific pressure (Pa) for backward compat */
export function plateToGeometryPressure(
  platePressure: number,
  geometry: GeometryType,
  R1: number,
  R2: number,
): number {
  if (geometry === GeometryType.PlatePlate) return platePressure
  // For sphere geometries, force per unit area doesn't apply;
  // return force in N but callers should use the force field instead.
  return plateToGeometryForce(platePressure, geometry, R1, R2)
}

/**
 * Compute interaction energy from force-distance curve by numerical integration.
 * V(h) = ∫[h→h_max] F(d) dd  (trapezoidal rule)
 *
 * Input: curve sorted by distance ascending
 * Returns: energy at each distance point (J), sorted same order
 */
export function forceToEnergy(curve: { d: number; F: number }[]): { d: number; V: number }[] {
  const n = curve.length
  if (n === 0) return []

  const result = new Array<{ d: number; V: number }>(n)

  // V(h_max) = 0 (boundary: at infinite distance, no interaction)
  let cumulative = 0
  result[n - 1] = { d: curve[n - 1].d, V: 0 }

  // Integrate backward from h_max to h_min
  for (let i = n - 2; i >= 0; i--) {
    const dh = curve[i + 1].d - curve[i].d // nm
    // Trapezoidal: V(hi) = V(hi+1) + (F(hi) + F(hi+1))/2 × Δh
    // Note: V(h) = ∫_h^hmax F dd, so V decreases as we go inward
    const avgF = (curve[i].F + curve[i + 1].F) / 2
    cumulative += avgF * dh * 1e-9 // nm → m for energy in J when F is in N
    result[i] = { d: curve[i].d, V: cumulative }
  }

  return result
}
