/**
 * Parity Tests — SI Unit Verification
 *
 * Validates that the engine gives physically correct results
 * using standard SI formulas with ε in F/m, c in mol/m³, d in m.
 *
 * Reference values computed from the standard Debye length formula:
 *   κ = sqrt(2F²Z²c_SI / (ε₀εᵣ RT))
 * and verified against the approximation λ_D ≈ 0.304/sqrt(c(mol/L)) nm
 * for 1:1 electrolyte in water at 298 K.
 */

import { describe, it, expect } from 'vitest'
import { calculate } from '../../src/engine/pipeline'
import type { InputParameters } from '../../src/engine/types'

// Test cases with SI-correct parameters
// ε = 7.08e-10 F/m (ε₀×εᵣ, εᵣ≈80 for water)
// c in mol/L (pipeline converts to mol/m³ internally)
// d in m (from nm × 1e-9)
const testCases = [
  {
    name: '1:1 Na c=1e-4 d=1nm — Debye length ≈ 27.4 nm',
    params: {
      R: 8.314, T: 298, F: 96485, CEC: 16, S: 48,
      epsilon: 7.08e-10, A: 5e-20,
      c: 1e-4, d: 1e-9,
      Z: 1.11, elect: 11, calcMode: 'equation',
      psi0_manual: -0.3, geometry: 'plate-plate',
      sphereRadius1: 0, sphereRadius2: 0, ionType: 'Na',
    } as InputParameters,
    // Debye length check: λ_D ≈ 0.304/sqrt(1e-4)/1.11 ≈ 27.4 nm
    debyeLengthRange: [25, 30] as [number, number],
  },
  {
    name: '1:1 Na c=1e-3 d=1nm — Debye length ≈ 8.7 nm',
    params: {
      R: 8.314, T: 298, F: 96485, CEC: 16, S: 48,
      epsilon: 7.08e-10, A: 5e-20,
      c: 1e-3, d: 1e-9,
      Z: 1.11, elect: 11, calcMode: 'equation',
      psi0_manual: -0.3, geometry: 'plate-plate',
      sphereRadius1: 0, sphereRadius2: 0, ionType: 'Na',
    } as InputParameters,
    debyeLengthRange: [7, 10] as [number, number],
  },
  {
    name: '1:1 Na c=0.1 d=1nm — Debye length ≈ 0.87 nm',
    params: {
      R: 8.314, T: 298, F: 96485, CEC: 16, S: 48,
      epsilon: 7.08e-10, A: 5e-20,
      c: 0.1, d: 1e-9,
      Z: 1.11, elect: 11, calcMode: 'equation',
      psi0_manual: -0.3, geometry: 'plate-plate',
      sphereRadius1: 0, sphereRadius2: 0, ionType: 'Na',
    } as InputParameters,
    debyeLengthRange: [0.7, 1.1] as [number, number],
  },
  {
    name: '1:2 manual ψ₀=-0.3 c=1e-2 d=2nm',
    params: {
      R: 8.314, T: 298, F: 96485, CEC: 16, S: 48,
      epsilon: 7.08e-10, A: 5e-20,
      c: 1e-2, d: 2e-9,
      Z: 1, elect: 12, calcMode: 'manual',
      psi0_manual: -0.3, geometry: 'plate-plate',
      sphereRadius1: 0, sphereRadius2: 0, ionType: 'Li',
    } as InputParameters,
    debyeLengthRange: [1, 4] as [number, number],
  },
  {
    name: '2:1 K c=0.1 d=5nm',
    params: {
      R: 8.314, T: 298, F: 96485, CEC: 16, S: 48,
      epsilon: 7.08e-10, A: 5e-20,
      c: 0.1, d: 5e-9,
      Z: 1.699, elect: 21, calcMode: 'equation',
      psi0_manual: -0.3, geometry: 'plate-plate',
      sphereRadius1: 0, sphereRadius2: 0, ionType: 'K',
    } as InputParameters,
    debyeLengthRange: [0.3, 0.7] as [number, number],
  },
]

describe('SI unit validation tests', () => {
  for (const tc of testCases) {
    it(tc.name, () => {
      const result = calculate(tc.params)

      // Debye length must be in reasonable range (nm)
      expect(result.debyeLength).toBeGreaterThan(tc.debyeLengthRange[0])
      expect(result.debyeLength).toBeLessThan(tc.debyeLengthRange[1])

      // κ must be positive
      expect(result.kappa).toBeGreaterThan(0)

      // Surface potential must be negative for equation mode
      if (tc.params.calcMode === 'equation') {
        expect(result.psi0).toBeLessThan(0)
      }

      // vdW force must be negative (attractive)
      expect(result.pvdW).toBeLessThan(0)

      // Forces should be finite numbers
      expect(isFinite(result.pedl)).toBe(true)
      expect(isFinite(result.pvdW)).toBe(true)
      expect(isFinite(result.pdlvo)).toBe(true)
      expect(isFinite(result.pnet)).toBe(true)
    })
  }

  it('Debye length matches standard approximation for 1:1 in water', () => {
    // Standard: λ_D ≈ 0.304/sqrt(c) nm for z=1 in water at 25°C
    // With Z=1.11 (Na gamma): λ_D ≈ 0.304/sqrt(c)/1.11
    const params: InputParameters = {
      R: 8.314, T: 298, F: 96485, CEC: 16, S: 48,
      epsilon: 7.08e-10, A: 5e-20,
      c: 0.001, d: 1e-9,
      Z: 1, elect: 11, calcMode: 'equation',
      psi0_manual: -0.3, geometry: 'plate-plate',
      sphereRadius1: 0, sphereRadius2: 0, ionType: 'Na',
    }
    const result = calculate(params)
    // For c=1e-3, Z=1: λ_D ≈ 0.304/sqrt(0.001) ≈ 9.6 nm
    expect(result.debyeLength).toBeCloseTo(9.6, 0)
  })

  it('vdW force matches standard formula', () => {
    // P_vdW = -A/(6πd³) in Pa
    const A = 5e-20  // J
    const d = 1e-9   // m
    const expected = -A / (6 * Math.PI * d * d * d)
    const params: InputParameters = {
      R: 8.314, T: 298, F: 96485, CEC: 16, S: 48,
      epsilon: 7.08e-10, A, c: 0.001,
      d, Z: 1, elect: 11, calcMode: 'manual',
      psi0_manual: -0.1, geometry: 'plate-plate',
      sphereRadius1: 0, sphereRadius2: 0, ionType: 'Li',
    }
    const result = calculate(params)
    expect(result.pvdW).toBeCloseTo(expected, 0)
  })
})
