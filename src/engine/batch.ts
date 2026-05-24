import { calculate } from './pipeline'
import type { InputParameters, BatchRow } from './types'

export function batchCalculate(
  baseParams: InputParameters,
  concentrations: number[], // mol/L
  distances: number[], // nm
): BatchRow[] {
  const rows: BatchRow[] = []
  for (const c of concentrations) {
    for (const d of distances) {
      const params = { ...baseParams, c, d: d * 1e-9 } // nm → m
      rows.push({ c, d, result: calculate(params) })
    }
  }
  return rows
}
