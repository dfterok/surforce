<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import Plotly from 'plotly.js-dist-min'
import { usePhStore } from '../../stores/ph'

const phStore = usePhStore()
const chartEl = ref<HTMLDivElement>()

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16']

function updateChart() {
  if (!chartEl.value) return
  const data = phStore.competitiveResults
  const ions = phStore.competitiveIons
  if (data.length === 0 || ions.length === 0) {
    Plotly.react(chartEl.value, [], getLayout(), getConfig())
    return
  }

  const pHs = data.map(r => r.pH)
  const traces: Plotly.Data[] = ions.map((ion, i) => ({
    x: pHs,
    y: data.map(r => r.adsorbed[ion.id] ?? 0),
    name: ion.name || `Ion ${i + 1}`,
    type: 'scatter',
    mode: 'lines',
    line: { color: COLORS[i % COLORS.length], width: 2 },
  }))

  Plotly.react(chartEl.value, traces, getLayout(), getConfig())
}

function getLayout(): Partial<Plotly.Layout> {
  return {
    autosize: true,
    title: { text: 'Adsorption Edge — % Adsorbed vs pH' },
    xaxis: { title: { text: 'pH' }, range: [2, 12] },
    yaxis: {
      title: { text: '% Adsorbed' },
      range: [0, 105],
      zeroline: true,
      zerolinecolor: '#999',
      zerolinewidth: 1,
    },
    showlegend: true,
    legend: { x: 1.02, y: 1, xanchor: 'left', bgcolor: 'rgba(255,255,255,0.8)', bordercolor: '#e5e7eb', borderwidth: 1 },
    margin: { l: 70, r: 70, t: 40, b: 60 },
    paper_bgcolor: 'transparent',
    plot_bgcolor: 'transparent',
  }
}

function getConfig(): Partial<Plotly.Config> {
  return { responsive: true, scrollZoom: true, modeBarButtonsToAdd: ['toImage'], displaylogo: false }
}

watch(() => phStore.competitiveResults, () => nextTick(updateChart))
</script>

<template>
  <div v-if="phStore.competitiveResults.length > 0" class="mt-4">
    <div ref="chartEl" class="w-full h-[320px] sm:h-[380px]" />
  </div>
</template>
