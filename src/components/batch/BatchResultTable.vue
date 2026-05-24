<script setup lang="ts">
import { useBatchStore } from '../../stores/batch'

const batchStore = useBatchStore()

function sciFormat(n: number): string {
  if (!isFinite(n)) return '—'
  if (Math.abs(n) === 0) return '0'
  if (Math.abs(n) >= 0.01 && Math.abs(n) < 1e4) return n.toPrecision(4)
  return n.toExponential(3)
}

const columns = [
  { key: 'c', label: 'c (mol/L)' },
  { key: 'd', label: 'd (nm)' },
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

type ResultKey = keyof ReturnType<typeof batchStore.results>[number]['result']

function getValue(row: typeof batchStore.results[number], col: typeof columns[number]): number {
  if (col.key === 'c') return row.c
  if (col.key === 'd') return row.d
  return row.result[col.key as ResultKey]
}
</script>

<template>
  <div v-if="batchStore.results.length" class="overflow-x-auto border rounded-lg">
    <table class="w-full text-xs">
      <thead class="bg-gray-50 sticky top-0">
        <tr>
          <th
            v-for="col in columns"
            :key="col.key"
            class="px-2 py-1.5 text-left text-gray-600 font-medium whitespace-nowrap border-b"
          >
            {{ col.label }}
          </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-gray-100">
        <tr v-for="(row, i) in batchStore.results" :key="i" class="hover:bg-gray-50">
          <td
            v-for="col in columns"
            :key="col.key"
            class="px-2 py-1 whitespace-nowrap font-mono"
          >
            {{ sciFormat(getValue(row, col)) }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <p v-else class="text-sm text-gray-400 text-center py-4">
    输入浓度和距离后点击批量计算 / Enter concentrations and distances then click batch calculate
  </p>
</template>
