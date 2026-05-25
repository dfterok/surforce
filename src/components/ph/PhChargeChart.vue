<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import Plotly from 'plotly.js-dist-min'
import { usePhStore } from '../../stores/ph'

const phStore = usePhStore()
const chartEl = ref<HTMLDivElement>()

function updateChart() {
  if (!chartEl.value) return
  const data = phStore.scmResults
  if (data.length === 0) {
    Plotly.react(chartEl.value, [], getLayout(), getConfig())
    return
  }

  const pHs = data.map(r => r.pH)

  const traces: Plotly.Data[] = [
    {
      x: pHs,
      y: data.map(r => r.charge.sigma_perm),
      name: 'σ_perm',
      type: 'scatter',
      mode: 'lines',
      line: { color: '#6b7280', width: 1.5, dash: 'dash' },
      yaxis: 'y',
    },
    {
      x: pHs,
      y: data.map(r => r.charge.sigma_pH),
      name: 'σ_pH',
      type: 'scatter',
      mode: 'lines',
      line: { color: '#3b82f6', width: 2 },
      yaxis: 'y',
    },
    {
      x: pHs,
      y: data.map(r => r.charge.sigma_total),
      name: 'σ_total',
      type: 'scatter',
      mode: 'lines',
      line: { color: '#8b5cf6', width: 2.5 },
      yaxis: 'y',
    },
    {
      x: pHs,
      y: data.map(r => r.psi0),
      name: 'ψ₀ (V)',
      type: 'scatter',
      mode: 'lines',
      line: { color: '#f59e0b', width: 2 },
      yaxis: 'y2',
    },
  ]

  Plotly.react(chartEl.value, traces, getLayout(), getConfig())
}

function getLayout(): Partial<Plotly.Layout> {
  return {
    autosize: true,
    title: { text: 'Charge–pH & Potential–pH Curves' },
    xaxis: { title: { text: 'pH' }, range: [2, 12] },
    yaxis: {
      title: { text: 'σ (C/m²)' },
      zeroline: true,
      zerolinecolor: '#999',
      zerolinewidth: 1,
    },
    yaxis2: {
      title: { text: 'ψ₀ (V)' },
      overlaying: 'y',
      side: 'right',
      zeroline: false,
      gridcolor: '#f3f4f6',
    },
    showlegend: true,
    legend: { x: 1.12, y: 1, xanchor: 'left', bgcolor: 'rgba(255,255,255,0.8)', bordercolor: '#e5e7eb', borderwidth: 1 },
    margin: { l: 70, r: 70, t: 40, b: 60 },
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
