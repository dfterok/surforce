import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import type { BatchRow, PhSweepRow } from '../engine/types'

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
