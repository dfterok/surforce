<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { plotReact } from '../lib/plotly'
import { usePhStore } from '../../stores/ph'

const phStore = usePhStore()
const chartEl = ref<HTMLDivElement>()

const BASE_SPECIES = [
  { key: 'f_SOH2', label: '≡SOH₂⁺', color: '#ef4444' },
  { key: 'f_SOH', label: '≡SOH', color: '#3b82f6' },
  { key: 'f_SONeg', label: '≡SO⁻', color: '#10b981' },
] as const

const TLM_SPECIES = [
  { key: 'f_complexCation', label: '≡SO⁻·M⁺', color: '#f59e0b' },
  { key: 'f_complexAnion', label: '≡SOH₂⁺·A⁻', color: '#8b5cf6' },
] as const

function hasTlmComplexes(data: any[]): boolean {
  return data.length > 0 && data[0].speciation.f_complexCation !== undefined
}

function updateChart() {
  if (!chartEl.value) return
  const data = phStore.scmResults
  if (data.length === 0) {
    plotReact(chartEl.value, [], getLayout(0, 1), getConfig())
    return
  }

  const pHs = data.map(r => r.pH)
  const isTlm = hasTlmComplexes(data)

  // Charged + complex species (everything except ≡SOH)
  const chargedSpecies = [
    BASE_SPECIES[0], // ≡SOH₂⁺
    BASE_SPECIES[2], // ≡SO⁻
    ...(isTlm ? TLM_SPECIES : []),
  ]

  const traces: Plotly.Data[] = chargedSpecies.map(sp => ({
    x: pHs,
    y: data.map(r => (r.speciation as any)[sp.key] ?? 0),
    name: sp.label,
    type: 'scatter',
    mode: 'lines',
    fill: 'tozeroy',
    line: { color: sp.color, width: 2 },
  }))

  // Add ≡SOH as a dashed reference line
  traces.push({
    x: pHs,
    y: data.map(r => r.speciation.f_SOH),
    name: '≡SOH',
    type: 'scatter',
    mode: 'lines',
    line: { color: BASE_SPECIES[1].color, width: 1.5, dash: 'dot' },
    yaxis: 'y2',
  })

  // Auto-scale charged species y-axis
  let yMax = 0
  for (const r of data) {
    for (const sp of chargedSpecies) {
      const v = (r.speciation as any)[sp.key] ?? 0
      if (v > yMax) yMax = v
    }
  }
  const yRange = [0, Math.max(yMax * 1.3, 0.05)] // minimum 5% range

  plotReact(chartEl.value, traces, getLayout(yRange[0], yRange[1]), getConfig())
}

function getLayout(yMin: number, yMax: number): Partial<Plotly.Layout> {
  return {
    autosize: true,
    title: { text: 'Surface Speciation (charged species)' },
    xaxis: { title: { text: 'pH' }, range: [2, 12] },
    yaxis: {
      title: { text: 'Fraction (charged)', standoff: 20 },
      range: [yMin, yMax],
      zeroline: true,
      zerolinecolor: '#999',
      zerolinewidth: 1,
    },
    yaxis2: {
      title: { text: '≡SOH fraction', standoff: 20 },
      overlaying: 'y',
      side: 'right',
      range: [0, 1.05],
      gridcolor: '#f3f4f6',
    },
    showlegend: true,
    legend: { x: 1.12, y: 1, xanchor: 'left', bgcolor: 'rgba(255,255,255,0.8)', bordercolor: '#e5e7eb', borderwidth: 1 },
    margin: { l: 100, r: 100, t: 40, b: 60 },
    paper_bgcolor: 'transparent',
    plot_bgcolor: 'transparent',
  }
}

function getConfig(): Partial<Plotly.Config> {
  return { responsive: true, scrollZoom: true, modeBarButtonsToAdd: ['toImage'], displaylogo: false }
}

watch(() => phStore.scmResults, () => nextTick(updateChart))
</script>

<template>
  <div v-if="phStore.scmResults.length > 0" class="mt-4">
    <div ref="chartEl" class="w-full h-[320px] sm:h-[380px]" />
  </div>
</template>
