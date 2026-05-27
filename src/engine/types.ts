/**
 * Surforce Engine - Type Definitions
 *
 * Naming convention: physics symbols in engine, English full names in UI/Store.
 * The mapping happens in pipeline.ts.
 */

// Electrolyte type: 1:1, 1:2, 2:1
export enum ElectrolyteType {
  /** Symmetric 1:1 (e.g., NaCl, KCl) */
  E11 = 11,
  /** Asymmetric 1:2 (e.g., CaCl2) */
  E12 = 12,
  /** Asymmetric 2:1 (e.g., Na2SO4) */
  E21 = 21,
}

// Ion type with specific gamma coefficient
export enum IonType {
  Li = 'Li',
  Na = 'Na',
  K = 'K',
  Cs = 'Cs',
}

// Ion gamma coefficients (steric effect)
export const ION_GAMMA: Record<IonType, number> = {
  [IonType.Li]: 1.0,
  [IonType.Na]: 1.11,
  [IonType.K]: 1.699,
  [IonType.Cs]: 2.506,
}

// Calculation mode for surface potential
export enum CalcMode {
  /** Solve from CEC charge balance equation */
  Equation = 'equation',
  /** User-specified psi0 */
  Manual = 'manual',
}

// Geometry type
export enum GeometryType {
  PlatePlate = 'plate-plate',
  SpherePlate = 'sphere-plate',
  SphereSphere = 'sphere-sphere',
}

// All input parameters for a calculation
export interface InputParameters {
  // Physical constants
  R: number       // Gas constant, J/(K·mol)
  T: number       // Temperature, K
  F: number       // Faraday constant, C/mol
  CEC: number     // Cation exchange capacity, cmol/kg
  S: number       // Specific surface area, m²/g
  epsilon: number // Permittivity, F/m
  A: number       // Effective Hamaker constant, J
  Z: number       // Ion valence (gamma coefficient applied)

  // User inputs
  c: number           // Electrolyte concentration, mol/L
  d: number           // Surface separation distance, m (converted from nm)
  psi0_manual: number // Manual surface potential, V
  elect: ElectrolyteType
  ionType: IonType
  calcMode: CalcMode

  // Geometry (for future phases)
  geometry: GeometryType
  sphereRadius1: number // nm, for sphere-plate or sphere-sphere
  sphereRadius2: number // nm, for sphere-sphere

  // XDLVO parameters (optional, zero when not set)
  K_hydrophobic?: number      // Hydrophobic force constant, J
  lambdaHydrophobic?: number  // Hydrophobic decay wavelength, m
  K_acidBase?: number         // Lewis AB force constant, Pa
  lambdaAcidBase?: number     // AB decay wavelength, m

  // SCM parameters (used by ph-surface-potential, scm-sweep, etc.)
  pH?: number       // Solution pH
  Ns?: number       // Surface site density, μmol/m²
  pKa1?: number     // First dissociation constant (≡SOH₂⁺ → ≡SOH + H⁺)
  pKa2?: number     // Second dissociation constant (≡SOH → ≡SO⁻ + H⁺)

  // SCM model parameters
  scmModel?: ScmModel  // Surface complexation model type
  C1?: number          // Stern/inner capacitance, F/m² (CCM, TLM)
  C2?: number          // Outer capacitance, F/m² (TLM)
  logKPlus?: number    // Cation binding constant log K₊ (TLM)
  logKMinus?: number   // Anion binding constant log K₋ (TLM)
}

// Complete single-point calculation result
export interface CalculationResult {
  kappa: number       // Debye inverse length, 1/m
  debyeLength: number // 1/kappa in nm
  psi0: number        // Surface potential, V
  psimid: number      // Midplane potential, V
  psix: number        // Potential at distance x, V
  sigma: number       // Surface charge density, C/m²
  E: number           // Electric field at x, V/m
  pedl: number        // EDL force, Pa (plate-plate) or N (sphere)
  pvdW: number        // van der Waals force, Pa or N
  phy: number         // Hydration force, Pa or N
  pdlvo: number       // DLVO total force, Pa or N
  pnet: number        // Net force (DLVO + hydration + XDLVO), Pa or N
  // XDLVO forces (zero when not enabled)
  phydrophobic: number  // Hydrophobic force, Pa or N
  pacidBase: number     // Lewis acid-base force, Pa or N
  pxdlvo: number        // XDLVO total (EDL + vdW + hydrophobic + acidBase), Pa or N
  // Geometry info
  geometry: GeometryType  // which geometry was used
  R_eff: number           // effective radius (m), Inf for plate-plate
}

// Force components (for charting)
export interface ForceComponents {
  edl: number
  vdw: number
  hydration: number
  hydrophobic: number
  acidBase: number
  dlvo: number
  xdlvo: number
  net: number
}

// Batch calculation row
export interface BatchRow {
  c: number
  d: number
  result: CalculationResult
}

// pH sweep calculation row
export interface PhSweepRow {
  pH: number
  result: CalculationResult
}

// SCM model type
export enum ScmModel {
  /** Diffuse Layer Model (default, current 2-pK + CEC) */
  DLM = 'dlm',
  /** Constant Capacitance Model */
  CCM = 'ccm',
  /** Triple Layer Model */
  TLM = 'tlm',
}

// SCM analysis mode
export type ScmMode = 'protonation' | 'competitive'

// A competing ion for adsorption calculations
export interface CompetitiveIon {
  id: string
  name: string        // e.g. "Pb²⁺"
  charge: number      // e.g. 2
  logK: number        // surface complexation constant
  concMantissa: number
  concExponent: number
}

// Competitive adsorption sweep result row
export interface CompetitiveSweepRow {
  pH: number
  psi0: number
  /** % adsorbed for each ion id */
  adsorbed: Record<string, number>
  /** surface complex fraction for each ion id */
  fractions: Record<string, number>
  /** solution concentration (mol/L) for each ion id */
  solution: Record<string, number>
}

// Surface speciation fractions (2-pK model)
export interface SpeciationData {
  f_SOH2: number   // fraction of ≡SOH₂⁺
  f_SOH: number    // fraction of ≡SOH
  f_SONeg: number  // fraction of ≡SO⁻
  // TLM electrolyte complex fractions (β-plane)
  f_complexCation?: number  // ≡SO⁻·M⁺ (e.g. ≡SO⁻·Na⁺)
  f_complexAnion?: number   // ≡SOH₂⁺·A⁻ (e.g. ≡SOH₂⁺·Cl⁻)
}

// Charge components decomposition
export interface ChargeComponents {
  sigma_perm: number   // permanent charge from CEC, C/m²
  sigma_pH: number     // pH-dependent charge from 2-pK, C/m²
  sigma_total: number  // total surface charge, C/m²
}

// SCM sweep row (speciation + charge + potential)
export interface ScmSweepRow {
  pH: number
  psi0: number
  speciation: SpeciationData
  charge: ChargeComponents
}

// Solver options
export interface SolverOptions {
  maxIter?: number
  tol?: number
  domain?: [number, number]  // [min, max] for bisection fallback
}

// ─── Parameter Fitting ───

export type FittingDataType = 'adsorption' | 'surfaceCharge'

export interface ExperimentalDataPoint {
  pH: number
  value: number
}

export interface FittableParam {
  key: string
  label: string
  initialValue: number
  lowerBound: number
  upperBound: number
  isFitted: boolean
}

export interface FittingConfig {
  dataType: FittingDataType
  model: ScmModel
  mode: ScmMode
  R: number; T: number; F: number; CEC: number; S: number
  epsilon: number; c: number; Z: number; elect: number
  ionType: string
  Ns?: number; pKa1?: number; pKa2?: number
  C1?: number; C2?: number; logKPlus?: number; logKMinus?: number
  ions: CompetitiveIon[]
  solidConc: number
  params: FittableParam[]
  maxIterations: number
  tolerance: number
  restarts: number
}

export interface FittingResult {
  bestParams: Record<string, number>
  costValue: number
  rSquared: number
  rmse: number
  iterations: number
  converged: boolean
  modelCurve: { pH: number; predicted: number }[]
  experimentalPoints: { pH: number; observed: number }[]
}
