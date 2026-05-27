import { defineStore } from 'pinia'
import { ref } from 'vue'

export type CurveType = 'edl' | 'vdw' | 'hydration' | 'hydrophobic' | 'acidBase' | 'dlvo' | 'xdlvo' | 'net' | 'efield'

export const CURVE_COLORS: Record<string, string> = {
  edl: '#3b82f6',
  vdw: '#ef4444',
  hydration: '#10b981',
  hydrophobic: '#ec4899',
  acidBase: '#14b8a6',
  dlvo: '#f59e0b',
  xdlvo: '#f97316',
  net: '#8b5cf6',
  efield: '#6b7280',
}

export const useChartStore = defineStore('chart', () => {
  const enabledCurves = ref<Set<CurveType>>(new Set(['dlvo', 'net']))
  const xMin = ref(0.2) // nm
  const xMax = ref(100) // nm
  const xLog = ref(true) // default log for distance axis
  const yAuto = ref(true)
  const yLog = ref(false) // default linear so negatives are visible
  const yMin = ref(0) // Pa
  const yMax = ref(0) // Pa, 0 = auto
  const nPoints = ref(200)
  const concentrations = ref<number[]>([]) // mol/L, empty = use main params concentration
  const multiConc = ref(false) // show multi-concentration editor

  function toggleCurve(type: CurveType) {
    if (enabledCurves.value.has(type)) {
      enabledCurves.value.delete(type)
    } else {
      enabledCurves.value.add(type)
    }
    // Trigger reactivity
    enabledCurves.value = new Set(enabledCurves.value)
  }

  function setConcentrations(text: string) {
    const vals = text
      .split(/[,;\s]+/)
      .map(s => s.trim())
      .filter(s => s.length > 0)
      .map(Number)
      .filter(n => !isNaN(n) && n > 0)
    concentrations.value = [...new Set(vals)]
  }

  function isCurveEnabled(type: CurveType): boolean {
    return enabledCurves.value.has(type)
  }

  return {
    enabledCurves, xMin, xMax, xLog, yAuto, yLog, yMin, yMax, nPoints, concentrations, multiConc,
    toggleCurve, setConcentrations, isCurveEnabled,
  }
})
