<script setup lang="ts">
import { usePhStore } from '../../stores/ph'
import type { CalculationResult } from '../../engine/types'

const phStore = usePhStore()

const columns = [
  { key: 'pH', label: 'pH' },
  { key: 'kappa', label: 'κ (1/m)' },
  { key: 'debyeLength', label: '1/κ (nm)' },
  { key: 'psi0', label: 'ψ₀ (V)' },
  { key: 'psimid', label: 'ψ_mid (V)' },
  { key: 'psix', label: 'ψ(x) (V)' },
  { key: 'sigma', label: 'σ₀ (C/m²)' },
  { key: 'E', label: 'E (V/m)' },
  { key: 'pedl', label: 'P_EDL (Pa)' },
  { key: 'pvdW', label: 'P_vdW (Pa)' },
  { key: 'phy', label: 'P_hy (Pa)' },
  { key: 'pdlvo', label: 'P_DLVO (Pa)' },
  { key: 'pnet', label: 'P_net (Pa)' },
] as const

type ResultKey = keyof CalculationResult

function getValue(row: { pH: number; result: CalculationResult }, col: string): string {
  if (col === 'pH') return String(row.pH)
  return sciFormat(row.result[col as ResultKey])
}

function sciFormat(v: number): string {
  if (!isFinite(v)) return '—'
  if (Math.abs(v) === 0) return '0'
  if (Math.abs(v) >= 0.01 && Math.abs(v) < 10000) return v.toFixed(4)
  return v.toExponential(3)
}
</script>

<template>
  <div v-if="phStore.results.length" class="overflow-x-auto">
    <table class="w-full text-xs border-collapse">
      <thead>
        <tr class="bg-gray-50">
          <th v-for="col in columns" :key="col.key" class="border border-gray-200 px-2 py-1.5 text-left font-medium text-gray-600 whitespace-nowrap">
            {{ col.label }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, i) in phStore.results" :key="i" class="hover:bg-gray-50">
          <td v-for="col in columns" :key="col.key" class="border border-gray-200 px-2 py-1 font-mono whitespace-nowrap">
            {{ getValue(row, col.key) }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
