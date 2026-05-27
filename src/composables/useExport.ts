import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import type { BatchRow, PhSweepRow, ScmSweepRow } from '../engine/types'

const COLUMNS = [
  { key: 'c', header: 'c (mol/L)' },
  { key: 'd', header: 'd (nm)' },
  { key: 'kappa', header: 'κ (1/m)' },
  { key: 'debyeLength', header: '1/κ (nm)' },
  { key: 'psi0', header: 'ψ₀ (V)' },
  { key: 'psimid', header: 'ψ_mid (V)' },
  { key: 'psix', header: 'ψ(x) (V)' },
  { key: 'sigma', header: 'σ₀ (C/m²)' },
  { key: 'E', header: 'E (V/m)' },
  { key: 'pedl', header: 'P_EDL (Pa)' },
  { key: 'pvdW', header: 'P_vdW (Pa)' },
  { key: 'phy', header: 'P_hy (Pa)' },
  { key: 'pdlvo', header: 'P_DLVO (Pa)' },
  { key: 'pnet', header: 'P_net (Pa)' },
] as const

type ResultKey = keyof BatchRow['result']

function rowToObject(row: BatchRow): Record<string, number> {
  const obj: Record<string, number> = { 'c (mol/L)': row.c, 'd (nm)': row.d }
  for (const col of COLUMNS) {
    if (col.key === 'c' || col.key === 'd') continue
    obj[col.header] = row.result[col.key as ResultKey]
  }
  return obj
}

export function exportToXlsx(rows: BatchRow[], inputParams: InputParameters, filename = `surforce-batch-${fileTimestamp()}.xlsx`) {
  const wb = XLSX.utils.book_new()
  const wsParams = XLSX.utils.json_to_sheet(paramsToSummaryRows(inputParams), { header: ['Parameter', 'Value', 'Unit'] })
  XLSX.utils.book_append_sheet(wb, wsParams, 'Parameters')
  const data = rows.map(rowToObject)
  const ws = XLSX.utils.json_to_sheet(data)
  XLSX.utils.book_append_sheet(wb, ws, 'Results')
  const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  saveAs(new Blob([buf], { type: 'application/octet-stream' }), filename)
}

export function exportToCsv(rows: BatchRow[], inputParams: InputParameters, filename = `surforce-batch-${fileTimestamp()}.csv`) {
  const lines: string[] = []
  for (const row of paramsToSummaryRows(inputParams)) {
    lines.push(`# ${row.Parameter}: ${row.Value} ${row.Unit}`)
  }
  lines.push('')
  const headers = COLUMNS.map(c => c.header)
  lines.push(headers.join(','))
  for (const row of rows) {
    const obj = rowToObject(row)
    lines.push(headers.map(h => String(obj[h] ?? '')).join(','))
  }
  const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })
  saveAs(blob, filename)
}

// --- pH sweep export ---

const PH_COLUMNS = [
  { key: 'pH', header: 'pH' },
  { key: 'kappa', header: 'κ (1/m)' },
  { key: 'debyeLength', header: '1/κ (nm)' },
  { key: 'psi0', header: 'ψ₀ (V)' },
  { key: 'psimid', header: 'ψ_mid (V)' },
  { key: 'psix', header: 'ψ(x) (V)' },
  { key: 'sigma', header: 'σ₀ (C/m²)' },
  { key: 'E', header: 'E (V/m)' },
  { key: 'pedl', header: 'P_EDL (Pa)' },
  { key: 'pvdW', header: 'P_vdW (Pa)' },
  { key: 'phy', header: 'P_hy (Pa)' },
  { key: 'pdlvo', header: 'P_DLVO (Pa)' },
  { key: 'pnet', header: 'P_net (Pa)' },
] as const

type PhResultKey = keyof PhSweepRow['result']

function phRowToObject(row: PhSweepRow): Record<string, number> {
  const obj: Record<string, number> = { 'pH': row.pH }
  for (const col of PH_COLUMNS) {
    if (col.key === 'pH') continue
    obj[col.header] = row.result[col.key as PhResultKey]
  }
  return obj
}

export function exportPhToXlsx(rows: PhSweepRow[], inputParams: InputParameters, filename = `surforce-ph-${fileTimestamp()}.xlsx`) {
  const wb = XLSX.utils.book_new()
  const wsParams = XLSX.utils.json_to_sheet(paramsToSummaryRows(inputParams), { header: ['Parameter', 'Value', 'Unit'] })
  XLSX.utils.book_append_sheet(wb, wsParams, 'Parameters')
  const data = rows.map(phRowToObject)
  const ws = XLSX.utils.json_to_sheet(data)
  XLSX.utils.book_append_sheet(wb, ws, 'pH Results')
  const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  saveAs(new Blob([buf], { type: 'application/octet-stream' }), filename)
}

export function exportPhToCsv(rows: PhSweepRow[], inputParams: InputParameters, filename = `surforce-ph-${fileTimestamp()}.csv`) {
  const lines: string[] = []
  for (const row of paramsToSummaryRows(inputParams)) {
    lines.push(`# ${row.Parameter}: ${row.Value} ${row.Unit}`)
  }
  lines.push('')
  const headers = PH_COLUMNS.map(c => c.header)
  lines.push(headers.join(','))
  for (const row of rows) {
    const obj = phRowToObject(row)
    lines.push(headers.map(h => String(obj[h] ?? '')).join(','))
  }
  const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })
  saveAs(blob, filename)
}

// --- SCM sweep export ---

const SCM_COLUMNS = [
  { key: 'pH', header: 'pH' },
  { key: 'psi0', header: 'ψ₀ (V)' },
  { key: 'f_SOH2', header: 'f(≡SOH₂⁺)' },
  { key: 'f_SOH', header: 'f(≡SOH)' },
  { key: 'f_SONeg', header: 'f(≡SO⁻)' },
  { key: 'sigma_perm', header: 'σ_perm (C/m²)' },
  { key: 'sigma_pH', header: 'σ_pH (C/m²)' },
  { key: 'sigma_total', header: 'σ_total (C/m²)' },
]

function scmRowToObject(row: ScmSweepRow): Record<string, number> {
  return {
    'pH': row.pH,
    'ψ₀ (V)': row.psi0,
    'f(≡SOH₂⁺)': row.speciation.f_SOH2,
    'f(≡SOH)': row.speciation.f_SOH,
    'f(≡SO⁻)': row.speciation.f_SONeg,
    'σ_perm (C/m²)': row.charge.sigma_perm,
    'σ_pH (C/m²)': row.charge.sigma_pH,
    'σ_total (C/m²)': row.charge.sigma_total,
  }
}

export function exportScmToXlsx(rows: ScmSweepRow[], inputParams: InputParameters, filename = `surforce-scm-${fileTimestamp()}.xlsx`) {
  const wb = XLSX.utils.book_new()
  const wsParams = XLSX.utils.json_to_sheet(paramsToSummaryRows(inputParams), { header: ['Parameter', 'Value', 'Unit'] })
  XLSX.utils.book_append_sheet(wb, wsParams, 'Parameters')
  const data = rows.map(scmRowToObject)
  const ws = XLSX.utils.json_to_sheet(data)
  XLSX.utils.book_append_sheet(wb, ws, 'SCM Results')
  const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  saveAs(new Blob([buf], { type: 'application/octet-stream' }), filename)
}

export function exportScmToCsv(rows: ScmSweepRow[], inputParams: InputParameters, filename = `surforce-scm-${fileTimestamp()}.csv`) {
  const lines: string[] = []
  for (const row of paramsToSummaryRows(inputParams)) {
    lines.push(`# ${row.Parameter}: ${row.Value} ${row.Unit}`)
  }
  lines.push('')
  const headers = SCM_COLUMNS.map(c => c.header)
  lines.push(headers.join(','))
  for (const row of rows) {
    const obj = scmRowToObject(row)
    lines.push(headers.map(h => String(obj[h] ?? '')).join(','))
  }
  const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })
  saveAs(blob, filename)
}

// --- Force–Distance Sweep export ---

import type { SweepCurve } from '../engine/sweep'
import type { CalculationResult, InputParameters } from '../engine/types'
import { GeometryType } from '../engine/types'

function timestamp(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 19)
}

function fileTimestamp(): string {
  return new Date().toISOString().replace(/[-:T]/g, '').slice(0, 15)
}

function paramsToSummaryRows(p: InputParameters): Record<string, string>[] {
  const geoLabel = p.geometry === GeometryType.PlatePlate ? 'Plate–Plate'
    : p.geometry === GeometryType.SpherePlate ? 'Sphere–Plate'
    : 'Sphere–Sphere'
  return [
    { Parameter: 'Export Time', Value: timestamp(), Unit: '' },
    { Parameter: 'Temperature T', Value: String(p.T), Unit: 'K' },
    { Parameter: 'Gas Constant R', Value: String(p.R), Unit: 'J/(K·mol)' },
    { Parameter: 'Faraday Constant F', Value: String(p.F), Unit: 'C/mol' },
    { Parameter: 'Concentration c', Value: String(p.c), Unit: 'mol/L' },
    { Parameter: 'Distance d', Value: String((p.d * 1e9).toFixed(2)), Unit: 'nm' },
    { Parameter: 'Hamaker A', Value: String(p.A), Unit: 'J' },
    { Parameter: 'Permittivity ε', Value: String(p.epsilon), Unit: 'F/m' },
    { Parameter: 'CEC', Value: String(p.CEC), Unit: 'cmol/kg' },
    { Parameter: 'Specific Surface S', Value: String(p.S), Unit: 'm²/g' },
    { Parameter: 'Ion Type Z', Value: String(p.Z), Unit: '' },
    { Parameter: 'Ion Type', Value: p.ionType ?? '', Unit: '' },
    { Parameter: 'Electrolyte Type', Value: p.elect ?? '', Unit: '' },
    { Parameter: 'Calc Mode', Value: p.calcMode ?? '', Unit: '' },
    { Parameter: 'Surface Potential ψ₀', Value: String(p.psi0_manual), Unit: 'V' },
    { Parameter: 'Geometry', Value: geoLabel, Unit: '' },
    { Parameter: 'Sphere Radius R₁', Value: String(p.sphereRadius1), Unit: 'nm' },
    { Parameter: 'Sphere Radius R₂', Value: String(p.sphereRadius2), Unit: 'nm' },
    { Parameter: 'K_hydrophobic', Value: String(p.K_hydrophobic ?? 0), Unit: 'J' },
    { Parameter: 'λ_hydrophobic', Value: String((p.lambdaHydrophobic ?? 0) * 1e9), Unit: 'nm' },
    { Parameter: 'K_acidBase', Value: String(p.K_acidBase ?? 0), Unit: 'Pa' },
    { Parameter: 'λ_acidBase', Value: String((p.lambdaAcidBase ?? 0) * 1e9), Unit: 'nm' },
  ]
}

const SWEEP_COLUMNS: { key: keyof CalculationResult | 'd'; header: string }[] = [
  { key: 'pedl', header: 'P_EDL (Pa)' },
  { key: 'pvdW', header: 'P_vdW (Pa)' },
  { key: 'phy', header: 'P_hydration (Pa)' },
  { key: 'phydrophobic', header: 'P_hydrophobic (Pa)' },
  { key: 'pacidBase', header: 'P_acidBase (Pa)' },
  { key: 'pdlvo', header: 'P_DLVO (Pa)' },
  { key: 'pxdlvo', header: 'P_XDLVO (Pa)' },
  { key: 'pnet', header: 'P_net (Pa)' },
  { key: 'psi0', header: 'ψ₀ (V)' },
  { key: 'psimid', header: 'ψ_mid (V)' },
  { key: 'psix', header: 'ψ(x) (V)' },
  { key: 'sigma', header: 'σ₀ (C/m²)' },
  { key: 'E', header: 'E (V/m)' },
  { key: 'kappa', header: 'κ (1/m)' },
  { key: 'debyeLength', header: '1/κ (nm)' },
]

function sweepToRows(curves: SweepCurve[]): Record<string, number | string>[] {
  const rows: Record<string, number | string>[] = []
  for (const { c, curve } of curves) {
    for (const pt of curve) {
      const row: Record<string, number | string> = {
        'c (mol/L)': c,
        'd (nm)': pt.d,
      }
      for (const col of SWEEP_COLUMNS) {
        row[col.header] = pt.result[col.key as keyof CalculationResult]
      }
      rows.push(row)
    }
  }
  return rows
}

const SWEEP_HEADERS = ['c (mol/L)', 'd (nm)', ...SWEEP_COLUMNS.map(c => c.header)]

export function exportSweepToXlsx(curves: SweepCurve[], inputParams: InputParameters, filename = `surforce-force-${fileTimestamp()}.xlsx`) {
  const wb = XLSX.utils.book_new()
  // Sheet 1: Parameters summary (use actual sweep concentrations)
  const concsUsed = curves.map(c => c.c)
  const summaryP = { ...inputParams, c: concsUsed.length === 1 ? concsUsed[0] : inputParams.c }
  const summaryRows = paramsToSummaryRows(summaryP)
  if (concsUsed.length > 1) {
    const idx = summaryRows.findIndex(r => r.Parameter === 'Concentration c')
    if (idx >= 0) summaryRows[idx] = { Parameter: 'Concentrations', Value: concsUsed.map(c => c.toExponential(2)).join(', '), Unit: 'mol/L' }
  }
  const wsParams = XLSX.utils.json_to_sheet(summaryRows, { header: ['Parameter', 'Value', 'Unit'] })
  XLSX.utils.book_append_sheet(wb, wsParams, 'Parameters')
  // Data sheets
  const rows = sweepToRows(curves)
  if (curves.length === 1) {
    const ws = XLSX.utils.json_to_sheet(rows, { header: SWEEP_HEADERS })
    XLSX.utils.book_append_sheet(wb, ws, 'Force–Distance')
  } else {
    for (const { c, curve } of curves) {
      const sheetRows = sweepToRows([{ c, curve }])
      const ws = XLSX.utils.json_to_sheet(sheetRows, { header: SWEEP_HEADERS })
      const sheetName = `c=${c.toExponential(2)}`
      XLSX.utils.book_append_sheet(wb, ws, sheetName)
    }
    const wsAll = XLSX.utils.json_to_sheet(rows, { header: SWEEP_HEADERS })
    XLSX.utils.book_append_sheet(wb, wsAll, 'All')
  }
  const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  saveAs(new Blob([buf], { type: 'application/octet-stream' }), filename)
}

export function exportSweepToCsv(curves: SweepCurve[], inputParams: InputParameters, filename = `surforce-force-${fileTimestamp()}.csv`) {
  const lines: string[] = []
  // Parameter summary as comments (use actual sweep concentrations)
  const concsUsed = curves.map(c => c.c)
  const summaryP = { ...inputParams, c: concsUsed.length === 1 ? concsUsed[0] : inputParams.c }
  const summaryRows = paramsToSummaryRows(summaryP)
  if (concsUsed.length > 1) {
    const idx = summaryRows.findIndex(r => r.Parameter === 'Concentration c')
    if (idx >= 0) summaryRows[idx] = { Parameter: 'Concentrations', Value: concsUsed.map(c => c.toExponential(2)).join(', '), Unit: 'mol/L' }
  }
  for (const row of summaryRows) {
    lines.push(`# ${row.Parameter}: ${row.Value} ${row.Unit}`)
  }
  lines.push('')
  // Data
  const rows = sweepToRows(curves)
  lines.push(SWEEP_HEADERS.join(','))
  for (const row of rows) {
    lines.push(SWEEP_HEADERS.map(h => String(row[h] ?? '')).join(','))
  }
  const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })
  saveAs(blob, filename)
}

// --- Stability Analysis export ---

import type { StabilityMetrics } from '../engine/stability'

function stabilityMetricsToRows(
  metrics: StabilityMetrics,
  ccc: number | null,
  params: Record<string, unknown>,
): Record<string, string | number | null>[] {
  return [
    { 'Parameter': 'Energy Barrier V_max', 'Value': metrics.energyBarrier ?? '—', 'Unit': 'J/m²' },
    { 'Parameter': 'Barrier Distance', 'Value': metrics.barrierDistance ?? '—', 'Unit': 'nm' },
    { 'Parameter': 'Primary Minimum V₁', 'Value': metrics.primaryMinimum ?? '—', 'Unit': 'J/m²' },
    { 'Parameter': 'Secondary Minimum V₂', 'Value': metrics.secondaryMinimum ?? '—', 'Unit': 'J/m²' },
    { 'Parameter': 'Secondary Min Distance', 'Value': metrics.secondaryMinDistance ?? '—', 'Unit': 'nm' },
    { 'Parameter': 'CCC', 'Value': ccc ?? '—', 'Unit': 'mol/L' },
    { 'Parameter': 'Stability Ratio W', 'Value': metrics.stabilityRatio ?? '—', 'Unit': '' },
    { 'Parameter': 'Regime', 'Value': metrics.regime, 'Unit': '' },
    { 'Parameter': 'Concentration c', 'Value': params.c ?? '', 'Unit': 'mol/L' },
    { 'Parameter': 'Hamaker A', 'Value': params.A ?? '', 'Unit': 'J' },
    { 'Parameter': 'Temperature T', 'Value': params.T ?? '', 'Unit': 'K' },
  ]
}

export function exportStabilityToXlsx(
  metrics: StabilityMetrics,
  energyCurve: { d: number; V: number }[],
  ccc: number | null,
  inputParams: InputParameters,
  filename = `surforce-stability-${fileTimestamp()}.xlsx`,
) {
  const wb = XLSX.utils.book_new()
  // Sheet 1: Summary (parameters + stability metrics)
  const paramRows = paramsToSummaryRows(inputParams).map(r => ({ ...r }))
  const metricRows = stabilityMetricsToRows(metrics, ccc, { c: inputParams.c, A: inputParams.A, T: inputParams.T })
  const summaryRows = [...paramRows, { Parameter: '---', Value: '', Unit: '' }, ...metricRows]
  const ws1 = XLSX.utils.json_to_sheet(summaryRows, { header: ['Parameter', 'Value', 'Unit'] })
  XLSX.utils.book_append_sheet(wb, ws1, 'Summary')
  // Sheet 2: Energy curve
  const curveRows = energyCurve.map(pt => ({ 'd (nm)': pt.d, 'V (J/m²)': pt.V }))
  const ws2 = XLSX.utils.json_to_sheet(curveRows, { header: ['d (nm)', 'V (J/m²)'] })
  XLSX.utils.book_append_sheet(wb, ws2, 'Energy Curve')
  const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  saveAs(new Blob([buf], { type: 'application/octet-stream' }), filename)
}

export function exportStabilityToCsv(
  metrics: StabilityMetrics,
  energyCurve: { d: number; V: number }[],
  ccc: number | null,
  inputParams: InputParameters,
  filename = `surforce-stability-${fileTimestamp()}.csv`,
) {
  const lines: string[] = []
  // Parameter summary
  for (const row of paramsToSummaryRows(inputParams)) {
    lines.push(`# ${row.Parameter}: ${row.Value} ${row.Unit}`)
  }
  lines.push('')
  // Stability metrics
  lines.push('Parameter,Value,Unit')
  const metricRows = stabilityMetricsToRows(metrics, ccc, { c: inputParams.c, A: inputParams.A, T: inputParams.T })
  for (const row of metricRows) {
    lines.push(`${row.Parameter},${row.Value},${row.Unit}`)
  }
  lines.push('')
  lines.push('d (nm),V (J/m²)')
  for (const pt of energyCurve) {
    lines.push(`${pt.d},${pt.V}`)
  }
  const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })
  saveAs(blob, filename)
}
