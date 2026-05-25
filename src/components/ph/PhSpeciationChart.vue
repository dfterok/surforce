<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import Plotly from 'plotly.js-dist-min'
import { usePhStore } from '../../stores/ph'

const phStore = usePhStore()
const chartEl = ref<HTMLDivElement>()

const SPECIES = [
  { key: 'f_SOH2', label: '≡SOH₂⁺', color: '#ef4444' },
  { key: 'f_SOH', label: '≡SOH', color: '#3b82f6' },
  { key: 'f_SONeg', label: '≡SO⁻', color: '#10b981' },
] as const

function updateChart() {
  if (!chartEl.value) return
  const data = phStore.scmResults
  if (data.length === 0) {
    Plotly.react(chartEl.value, [], getLayout(), getConfig())
    return
  }

  const pHs = data.map(r => r.pH)
  const traces: Plotly.Data[] = SPECIES.map(sp => ({
    x: pHs,
    y: data.map(r => (r.speciation as any)[sp.key]),
    name: sp.label,
    type: 'scatter',
    mode: 'lines',
    fill: 'tozeroy',
    line: { color: sp.color, width: 2 },
  }))

  Plotly.react(chartEl.value, traces, getLayout(), getConfig())
}

function getLayout(): Partial<Plotly.Layout> {
  return {
    autosize: true,
    title: { text: 'Surface Speciation' },
    xaxis: { title: { text: 'pH' }, range: [2, 12] },
    yaxis: { title: { text: 'Fraction' }, range: [0, 1] },
    showlegend: true,
    legend: { x: 1.02, y: 1, xanchor: 'left', bgcolor: 'rgba(255,255,255,0.8)', bordercolor: '#e5e7eb', borderwidth: 1 },
    margin: { l: 60, r: 140, t: 40, b: 60 },
    paper_bgcolor: 'transparent',
    plot_bgcolor: 'transparent',
  }
}

function getConfig(): Partial<Plotly.Config> {
  return { responsive: true, scrollZoom: true, modeBarButtonsToAdd: ['toImage'], displaylogo: false }
}

watch(() => phStore.scmResults, updateChart, { deep: false })
onMounted(() => { updateChart() })
</script>

<template>
  <div v-if="phStore.scmResults.length > 0" class="mt-4">
    <div ref="chartEl" class="w-full h-[320px] sm:h-[380px]" />
  </div>
</template>
