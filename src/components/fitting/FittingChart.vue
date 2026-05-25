<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import Plotly from 'plotly.js-dist-min'
import { useFittingStore } from '../../stores/fitting'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const fit = useFittingStore()
const chartEl = ref<HTMLDivElement>()

function updateChart() {
  if (!chartEl.value) return
  const result = fit.fittingResult
  if (!result) {
    Plotly.react(chartEl.value, [], getLayout(), getConfig())
    return
  }

  const traces: Plotly.Data[] = [
    {
      x: result.experimentalPoints.map(p => p.pH),
      y: result.experimentalPoints.map(p => p.observed),
      name: t('fitting.experimental'),
      type: 'scatter',
      mode: 'markers',
      marker: { color: '#3b82f6', size: 10, symbol: 'circle' },
    },
    {
      x: result.modelCurve.map(p => p.pH),
      y: result.modelCurve.map(p => p.predicted),
      name: t('fitting.fittedModel'),
      type: 'scatter',
      mode: 'lines',
      line: { color: '#ef4444', width: 2 },
    },
  ]

  Plotly.react(chartEl.value, traces, getLayout(), getConfig())
}

function getLayout(): Partial<Plotly.Layout> {
  const yTitle = fit.dataType === 'adsorption' ? '% Adsorbed' : 'σ (C/m²)'
  return {
    autosize: true,
    title: { text: t('fitting.comparisonChart') },
    xaxis: { title: { text: 'pH' } },
    yaxis: { title: { text: yTitle }, zeroline: true, zerolinecolor: '#999' },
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

watch(() => fit.fittingResult, () => nextTick(updateChart))
</script>

<template>
  <div v-if="fit.fittingResult" class="mt-4">
    <div ref="chartEl" class="w-full h-[320px] sm:h-[380px]" />
  </div>
</template>
