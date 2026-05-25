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

export function exportToXlsx(rows: BatchRow[], filename = 'surforce-batch.xlsx') {
  const data = rows.map(rowToObject)
  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Results')
  const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  saveAs(new Blob([buf], { type: 'application/octet-stream' }), filename)
}

export function exportToCsv(rows: BatchRow[], filename = 'surforce-batch.csv') {
  const headers = COLUMNS.map(c => c.header)
  const lines = [headers.join(',')]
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

export function exportPhToXlsx(rows: PhSweepRow[], filename = 'surforce-ph.xlsx') {
  const data = rows.map(phRowToObject)
  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'pH Results')
  const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  saveAs(new Blob([buf], { type: 'application/octet-stream' }), filename)
}

export function exportPhToCsv(rows: PhSweepRow[], filename = 'surforce-ph.csv') {
  const headers = PH_COLUMNS.map(c => c.header)
  const lines = [headers.join(',')]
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

export function exportScmToXlsx(rows: ScmSweepRow[], filename = 'surforce-scm.xlsx') {
  const data = rows.map(scmRowToObject)
  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'SCM Results')
  const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  saveAs(new Blob([buf], { type: 'application/octet-stream' }), filename)
}

export function exportScmToCsv(rows: ScmSweepRow[], filename = 'surforce-scm.csv') {
  const headers = SCM_COLUMNS.map(c => c.header)
  const lines = [headers.join(',')]
  for (const row of rows) {
    const obj = scmRowToObject(row)
    lines.push(headers.map(h => String(obj[h] ?? '')).join(','))
  }
  const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })
  saveAs(blob, filename)
}
