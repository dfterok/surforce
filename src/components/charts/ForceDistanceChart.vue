<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import Plotly from 'plotly.js-dist-min'
import { plotReact } from '../lib/plotly'
import { useChartStore, CURVE_COLORS, type CurveType } from '../../stores/chart'
import { useParametersStore } from '../../stores/parameters'
import { sweepMultiConcentration } from '../../engine/sweep'
import { ION_GAMMA } from '../../engine/types'
import type { InputParameters, CalculationResult } from '../../engine/types'

const chartStore = useChartStore()
const paramsStore = useParametersStore()
const chartEl = ref<HTMLDivElement>()

const FORCE_KEYS: Record<CurveType, { key: keyof CalculationResult; label: string }> = {
  edl: { key: 'pedl', label: 'EDL' },
  vdw: { key: 'pvdW', label: 'van der Waals' },
  hydration: { key: 'phy', label: 'Hydration' },
  dlvo: { key: 'pdlvo', label: 'DLVO' },
  net: { key: 'pnet', label: 'Net' },
  efield: { key: 'E', label: 'Electric Field' },
}

function buildInput(): InputParameters {
  return {
    R: paramsStore.gasConstant,
    T: paramsStore.temperature,
    F: paramsStore.faradayConstant,
    CEC: paramsStore.cec,
    S: paramsStore.specificSurface,
    epsilon: paramsStore.permittivity(),
    A: paramsStore.hamakerConstant(),
    c: paramsStore.concentration(),
    d: paramsStore.distanceInternal(),
    Z: ION_GAMMA[paramsStore.ionType],
    psi0_manual: paramsStore.manualPsi0,
    elect: paramsStore.electrolyteType,
    calcMode: paramsStore.calcMode,
    geometry: 'plate-plate',
    sphereRadius1: 0,
    sphereRadius2: 0,
    ionType: paramsStore.ionType,
  }
}

let debounceTimer: ReturnType<typeof setTimeout> | null = null

function updateChart() {
  if (!chartEl.value) return

  const baseParams = buildInput()
  const enabled = Array.from(chartStore.enabledCurves) as CurveType[]
  if (enabled.length === 0) {
    plotReact(chartEl.value, [], getLayout())
    return
  }

  const concs = chartStore.concentrations.length > 0
    ? chartStore.concentrations
    : [paramsStore.concentration()]

  const sweepData = sweepMultiConcentration(
    baseParams, concs, chartStore.xMin, chartStore.xMax, chartStore.nPoints,
  )

  const traces: Plotly.Data[] = []
  const useLog = chartStore.yLog

  for (const { c, curve } of sweepData) {
    for (const curveType of enabled) {
      const info = FORCE_KEYS[curveType]
      const x = curve.map(p => p.d)
      const rawY = curve.map(p => p.result[info.key])
      const concLabel = concs.length > 1 ? ` c=${c}` : ''

      if (useLog) {
        // Log mode: plot |y|, indicate sign in name
        const hasNeg = rawY.some(v => v < 0)
        const signTag = hasNeg ? '(−)' : '(+)'
        traces.push({
          x,
          y: rawY.map(v => Math.abs(v)),
          name: `${info.label} ${signTag}${concLabel}`,
          type: 'scatter',
          mode: 'lines',
          line: { color: CURVE_COLORS[curveType], width: 2, dash: hasNeg ? 'dash' : 'solid' },
        })
      } else {
        // Linear mode: plot raw values, negatives show below zero
        traces.push({
          x, y: rawY,
          name: `${info.label}${concLabel}`,
          type: 'scatter',
          mode: 'lines',
          line: { color: CURVE_COLORS[curveType], width: 2 },
        })
      }
    }
  }

  plotReact(chartEl.value, traces, getLayout(), getConfig())
}

function getLayout(): Partial<Plotly.Layout> {
  const yType = chartStore.yLog ? 'log' : 'linear'
  const xType = chartStore.xLog ? 'log' : 'linear'
  return {
    autosize: true,
    title: { text: 'Force–Distance Curve' },
    xaxis: {
      title: { text: 'Distance (nm)' },
      type: xType,
      ...(xType === 'log' ? { range: [Math.log10(chartStore.xMin), Math.log10(chartStore.xMax)] } : {}),
    },
    yaxis: {
      title: { text: yType === 'log' ? '|Force| (Pa, log)' : 'Force (Pa)' },
      type: yType,
      autorange: chartStore.yAuto,
      zeroline: yType === 'linear',
      zerolinecolor: '#999',
      zerolinewidth: 1,
      ...(chartStore.yAuto ? {} : { range: [chartStore.yMin, chartStore.yMax] }),
    },
    showlegend: true,
    legend: { x: 1.02, y: 1, xanchor: 'left', bgcolor: 'rgba(255,255,255,0.8)', bordercolor: '#e5e7eb', borderwidth: 1 },
    margin: { l: 70, r: 140, t: 40, b: 60 },
    paper_bgcolor: 'transparent',
    plot_bgcolor: 'transparent',
    shapes: [{
      type: 'line',
      xref: 'paper', x0: 0, x1: 1,
      y0: 0, y1: 0,
      line: { color: '#999', width: 1, dash: 'dot' },
    }],
    annotations: yType === 'linear' ? [{
      x: 1.01, y: 0,
      xref: 'paper', yref: 'y',
      text: '0',
      showarrow: false,
      font: { size: 10, color: '#999' },
    }] : [],
  }
}

function getConfig(): Partial<Plotly.Config> {
  return {
    responsive: true,
    scrollZoom: true,
    modeBarButtonsToAdd: ['toImage'],
    displaylogo: false,
  }
}

function debouncedUpdate() {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(updateChart, 150)
}

onMounted(() => {
  updateChart()
})

onUnmounted(() => {
  if (debounceTimer) clearTimeout(debounceTimer)
})

// Watch chart settings + params
watch(
  () => ({
    curves: Array.from(chartStore.enabledCurves),
    concs: [...chartStore.concentrations],
    xMin: chartStore.xMin,
    xMax: chartStore.xMax,
    xLog: chartStore.xLog,
    yAuto: chartStore.yAuto,
    yLog: chartStore.yLog,
    yMin: chartStore.yMin,
    yMax: chartStore.yMax,
    nPoints: chartStore.nPoints,
    // Params that affect curves
    c: paramsStore.concentration(),
    ionType: paramsStore.ionType,
    electrolyteType: paramsStore.electrolyteType,
    calcMode: paramsStore.calcMode,
    T: paramsStore.temperature,
    R: paramsStore.gasConstant,
    F: paramsStore.faradayConstant,
    CEC: paramsStore.cec,
    S: paramsStore.specificSurface,
    epsilon: paramsStore.permittivity(),
    A: paramsStore.hamakerConstant(),
    psi0: paramsStore.manualPsi0,
  }),
  debouncedUpdate,
  { deep: true },
)
</script>

<template>
  <div class="w-full overflow-hidden">
    <div ref="chartEl" class="w-full h-[320px] sm:h-[420px]" />
  </div>
</template>
