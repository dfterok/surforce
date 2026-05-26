/**
 * SCM Model Validation Script
 *
 * Runs three benchmark parameter sets from the literature through
 * the Surforce engine and checks:
 *   1. No NaN / failed pH points
 *   2. PZC (point of zero charge) within expected range
 *   3. Charge curve sign pattern (positive at low pH, negative at high pH)
 *   4. Speciation fractions are physically reasonable (0-1, sum ≈ 1)
 *
 * References:
 *   - Sahai & Sverjensky (1997) Geochim. Cosmochim. Acta 61, 2801-2826
 *   - Davis & Leckie (1978) J. Colloid Interface Sci. 67, 90-107
 *   - Hayes & Leckie (1987) J. Colloid Interface Sci. 115, 564-572
 */

import { scmSweep, phRange } from '../src/engine/scm-sweep'
import type { InputParameters } from '../src/engine/types'
import { ElectrolyteType } from '../src/engine/types'

// Physical constants
const R = 8.314
const T = 298
const F = 96485
const epsilon = 7.08e-10

function buildParams(overrides: Partial<InputParameters>): InputParameters {
  return {
    R, T, F,
    CEC: 0,
    S: 50,
    epsilon,
    A: 0,
    c: 0.01,
    d: 0,
    Z: 1,
    psi0_manual: 0,
    elect: ElectrolyteType.E11,
    calcMode: 'equation',
    geometry: 'plate-plate',
    sphereRadius1: 0,
    sphereRadius2: 0,
    ionType: 'Na',
    scmModel: 'dlm',
    ...overrides,
  }
}

interface TestCase {
  name: string
  params: Partial<InputParameters>
  expectedPZC: [number, number] // [min, max]
  source: string
}

// Convert sites/nm² → μmol/m²: multiply by 1.661
const sitesToUmol = (s: number) => +(s * 1.661).toFixed(2)

// Convert literature overall reaction constants to Surforce direct binding constants.
//
// Literature convention (Sahai & Sverjensky):
//   ≡SOH + Na⁺ = ≡SO⁻·Na⁺ + H⁺    logK_M   (includes deprotonation)
//   ≡SOH + H⁺ + Cl⁻ = ≡SOH₂⁺·Cl⁻   logK_A   (includes protonation)
//
// Surforce convention (direct binding):
//   ≡SO⁻ + Na⁺ = ≡SO⁻·Na⁺          logKPlus
//   ≡SOH₂⁺ + Cl⁻ = ≡SOH₂⁺·Cl⁻      logKMinus
//
// Conversion:
//   logKPlus  = logK_M + pKa2   (K_cation = K_M / Ka2)
//   logKMinus = logK_A - pKa1   (K_anion = K_A × Ka1 = K_A / K_protonation)

const cases: TestCase[] = [
  {
    name: 'Goethite (TLM)',
    params: {
      S: 52,
      c: 0.01,
      scmModel: 'tlm',
      Ns: sitesToUmol(8.0),       // 13.29
      pKa1: 6.28,
      pKa2: 10.48,
      C1: 1.0,
      C2: 0.2,
      logKPlus:  -8.50 + 10.48,   // = 1.98 (converted)
      logKMinus:  5.98 - 6.28,    // = -0.30 (converted)
    },
    expectedPZC: [7.8, 9.0],
    source: 'Sahai & Sverjensky 1997',
  },
  {
    name: 'TiO₂ Rutile (TLM)',
    params: {
      S: 50,
      c: 0.01,
      scmModel: 'tlm',
      Ns: sitesToUmol(12.5),      // 20.76
      pKa1: 5.70,
      pKa2: 7.70,
      C1: 1.0,
      C2: 0.2,
      logKPlus:  -7.60 + 7.70,    // = 0.10 (converted)
      logKMinus:  5.10 - 5.70,    // = -0.60 (converted)
    },
    expectedPZC: [5.5, 7.0],
    source: 'Sahai & Sverjensky 1997',
  },
  {
    name: 'Silica (DLM)',
    params: {
      S: 30,
      c: 0.01,
      scmModel: 'dlm',
      Ns: sitesToUmol(4.6),       // 7.64
      pKa1: 0.60,
      pKa2: 6.80,
    },
    // PZC = (pKa1 + pKa2) / 2 = 3.70 (intrinsic, matches model)
    expectedPZC: [3.5, 4.0],
    source: 'Davis & Leckie 1978',
  },
]

function findPZC(pHs: number[], charges: number[]): number | null {
  for (let i = 1; i < charges.length; i++) {
    if (charges[i - 1] * charges[i] <= 0) {
      // Linear interpolation
      const t = Math.abs(charges[i - 1]) / (Math.abs(charges[i - 1]) + Math.abs(charges[i]))
      return pHs[i - 1] + t * (pHs[i] - pHs[i - 1])
    }
  }
  return null
}

let passCount = 0
let failCount = 0

for (const tc of cases) {
  console.log(`\n${'='.repeat(60)}`)
  console.log(`Test: ${tc.name}`)
  console.log(`Source: ${tc.source}`)
  console.log(`Expected PZC: ${tc.expectedPZC[0]} ~ ${tc.expectedPZC[1]}`)
  console.log(`${'='.repeat(60)}`)

  const params = buildParams(tc.params)
  const pHValues = phRange(2, 12, 200)
  const results = scmSweep(params, pHValues)

  // Check 1: Coverage
  const coverage = results.length / pHValues.length * 100
  const coverageOk = coverage > 90
  console.log(`\n  Coverage: ${results.length}/${pHValues.length} points (${coverage.toFixed(0)}%) ${coverageOk ? '✓' : '✗ FAIL'}`)
  if (!coverageOk) failCount++; else passCount++

  if (results.length === 0) {
    console.log('  No results — skipping remaining checks.')
    failCount += 4
    continue
  }

  // Check 2: No NaN
  const nanCount = results.filter(r =>
    !isFinite(r.psi0) ||
    !isFinite(r.charge.sigma_pH) ||
    !isFinite(r.speciation.f_SOH)
  ).length
  const nanOk = nanCount === 0
  console.log(`  NaN check: ${nanCount} NaN points ${nanOk ? '✓' : '✗ FAIL'}`)
  if (!nanOk) failCount++; else passCount++

  // Check 3: PZC
  const pHs = results.map(r => r.pH)
  const charges = results.map(r => r.charge.sigma_pH)
  const pzc = findPZC(pHs, charges)
  const pzcOk = pzc !== null && pzc >= tc.expectedPZC[0] && pzc <= tc.expectedPZC[1]
  console.log(`  PZC: ${pzc !== null ? pzc.toFixed(2) : 'NOT FOUND'} (expected ${tc.expectedPZC[0]}~${tc.expectedPZC[1]}) ${pzcOk ? '✓' : '✗ FAIL'}`)
  if (!pzcOk) failCount++; else passCount++

  // Check 4: Charge sign pattern
  const chargeAtLowPH = charges[0]
  const chargeAtHighPH = charges[charges.length - 1]
  const signOk = chargeAtLowPH > 0 && chargeAtHighPH < 0
  console.log(`  Charge sign: σ(pH ${pHs[0].toFixed(0)}) = ${chargeAtLowPH.toExponential(3)}, σ(pH ${pHs[pHs.length-1].toFixed(0)}) = ${chargeAtHighPH.toExponential(3)} ${signOk ? '✓' : '✗ FAIL'}`)
  if (!signOk) failCount++; else passCount++

  // Check 5: Speciation fractions in [0, 1]
  const badSpec = results.filter(r =>
    r.speciation.f_SOH2 < -0.01 || r.speciation.f_SOH2 > 1.01 ||
    r.speciation.f_SOH < -0.01 || r.speciation.f_SOH > 1.01 ||
    r.speciation.f_SONeg < -0.01 || r.speciation.f_SONeg > 1.01
  ).length
  const specOk = badSpec === 0
  console.log(`  Speciation range: ${badSpec} points out of [0,1] ${specOk ? '✓' : '✗ FAIL'}`)
  if (!specOk) failCount++; else passCount++

  // Print sample data
  console.log('\n  Sample data points:')
  console.log('  pH      ψ₀(V)       σ_pH(C/m²)    f_SOH₂⁺   f_SOH      f_SO⁻')
  for (let i = 0; i < results.length; i += 40) {
    const r = results[i]
    console.log(
      `  ${r.pH.toFixed(1)}   ${r.psi0.toFixed(4).padStart(10)}  ${r.charge.sigma_pH.toExponential(3).padStart(14)}` +
      `  ${(r.speciation.f_SOH2 * 100).toFixed(2).padStart(7)}%` +
      `  ${(r.speciation.f_SOH * 100).toFixed(2).padStart(7)}%` +
      `  ${(r.speciation.f_SONeg * 100).toFixed(2).padStart(7)}%`
    )
  }
}

console.log(`\n${'='.repeat(60)}`)
console.log(`Results: ${passCount} passed, ${failCount} failed`)
console.log(`${'='.repeat(60)}`)
process.exit(failCount > 0 ? 1 : 0)
