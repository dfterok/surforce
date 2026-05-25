<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import Plotly from 'plotly.js-dist-min'
import { usePhStore } from '../../stores/ph'
import { CURVE_COLORS, type CurveType } from '../../stores/chart'

const phStore = usePhStore()
const chartEl = ref<HTMLDivElement>()

const FORCE_KEYS: Record<CurveType, { key: string; label: string }> = {
  edl: { key: 'pedl', label: 'EDL' },
  vdw: { key: 'pvdW', label: 'van der Waals' },
  hydration: { key: 'phy', label: 'Hydration' },
  dlvo: { key: 'pdlvo', label: 'DLVO' },
  net: { key: 'pnet', label: 'Net' },
  efield: { key: 'E', label: 'Electric Field' },
}

const enabledCurves = ref<Set<CurveType>>(new Set(['dlvo', 'net']))

function toggleCurve(type: CurveType) {
  if (enabledCurves.value.has(type)) {
    enabledCurves.value.delete(type)
  } else {
    enabledCurves.value.add(type)
  }
  enabledCurves.value = new Set(enabledCurves.value)
  updateChart()
}

function updateChart() {
  if (!chartEl.value) return
  const data = phStore.results
  if (data.length === 0) {
    Plotly.react(chartEl.value, [], getLayout(), getConfig())
    return
  }

  const pHs = data.map(r => r.pH)
  const traces: Plotly.Data[] = []

  for (const curveType of enabledCurves.value) {
    const info = FORCE_KEYS[curveType]
    traces.push({
      x: pHs,
      y: data.map(r => (r.result as any)[info.key]),
      name: info.label,
      type: 'scatter',
      mode: 'lines+markers',
      line: { color: CURVE_COLORS[curveType], width: 2 },
      marker: { size: 6 },
    })
  }

  Plotly.react(chartEl.value, traces, getLayout(), getConfig())
}

function getLayout(): Partial<Plotly.Layout> {
  return {
    autosize: true,
    title: { text: 'Force–pH Curve' },
    xaxis: { title: { text: 'pH' } },
    yaxis: { title: { text: 'Force (Pa)' }, zeroline: true, zerolinecolor: '#999', zerolinewidth: 1 },
    showlegend: true,
    legend: { x: 1.02, y: 1, xanchor: 'left', bgcolor: 'rgba(255,255,255,0.8)', bordercolor: '#e5e7eb', borderwidth: 1 },
    margin: { l: 70, r: 140, t: 40, b: 60 },
    paper_bgcolor: 'transparent',
    plot_bgcolor: 'transparent',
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

watch(() => [phStore.results.length, enabledCurves.value], updateChart, { deep: true })
onMounted(() => { updateChart() })
</script>

<template>
  <div v-if="phStore.results.length > 1" class="mt-4 space-y-2">
    <div class="flex flex-wrap gap-2">
      <label v-for="(info, type) in FORCE_KEYS" :key="type" class="flex items-center gap-1 text-xs">
        <input
          type="checkbox"
          :checked="enabledCurves.has(type as CurveType)"
          @change="toggleCurve(type as CurveType)"
        />
        <span class="inline-block w-2.5 h-2.5 rounded-full" :style="{ backgroundColor: CURVE_COLORS[type as CurveType] }"></span>
        {{ info.label }}
      </label>
    </div>
    <div ref="chartEl" class="w-full h-[320px] sm:h-[420px]" />
  </div>
</template>
