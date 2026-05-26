/**
 * Surforce Engine - Physical Constants and Default Values
 *
 * Default values extracted from calculator_UI.py retranslateUi() method.
 * Units must match exactly the Python code conventions.
 */

// Physical constants (SI)
export const PHYS = {
  R: 8.314,        // Gas constant, J/(K·mol)
  T: 298,          // Default temperature, K
  F: 96485,        // Faraday constant, C/mol
  PI: Math.PI,
} as const

// Default parameter values (single source of truth for all modules)
export const DEFAULTS = {
  R: 8.314,           // J/(K·mol)
  T: 298,             // K
  F: 96485,           // C/mol
  CEC: 16,            // cmol/kg
  S: 48,              // m²/g
  x: 1,               // nm (distance)
  epsilon: 7.08e-10,  // F/m (= ε₀εᵣ, ε₀=8.854e-12, εᵣ≈80)
  A: 5e-20,           // J (Hamaker constant)
  c: 1e-4,            // mol/L (electrolyte concentration)
  // epsilon = 7.08e-10 F/m (= ε₀εᵣ, ε₀=8.854e-12, εᵣ≈80 for water at ~20°C)
  epsilonMantissa: 7.08,
  epsilonExponent: -10,
  // Aeff = 5e-20 J
  aeffMantissa: 5,
  aeffExponent: -20,
  // c = 1e-4 mol/L
  cMantissa: 1,
  cExponent: -4,
  psi0_manual: -0.3,  // V
  Z: 1,               // Li default

  // Multi-concentration/multi-distance defaults
  multiC: '0.0001,0.001,0.01,0.1,1',
  multiD: '1,2,3,4,5,6,7,8,9,10',
  rangeStart: 2,      // nm
  rangeStop: 10,      // nm
  rangeStep: 2,       // nm

  // Chart defaults
  xMin: 0.2,          // nm
  xMax: 10,           // nm
  yMin: 0,
  yMax: 0,            // 0 means auto-range
} as const

// Helper: construct scientific notation value
export function sciNotation(mantissa: number, exponent: number): number {
  return mantissa * Math.pow(10, exponent)
}
