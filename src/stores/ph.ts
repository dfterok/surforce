import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { phSweep } from '../engine/ph-sweep'
import type { InputParameters, PhSweepRow } from '../engine/types'

const STORAGE_KEY = 'surforce-ph'

function parseNumberList(text: string): number[] {
  return text
    .split(/[,;\s]+/)
    .map(s => s.trim())
    .filter(s => s.length > 0)
    .map(Number)
    .filter(n => !isNaN(n) && n > 0)
}

export const usePhStore = defineStore('ph', () => {
  const siteDensity = ref(10)     // Ns, μmol/m²
  const pKa1 = ref(4.0)
  const pKa2 = ref(8.0)
  const pHText = ref('3, 5, 7, 9, 11')

  const pHValues = computed(() => parseNumberList(pHText.value))

  const results = ref<PhSweepRow[]>([])
  const computing = ref(false)

  function runPhSweep(baseParams: InputParameters) {
    if (pHValues.value.length === 0) return
    computing.value = true
    try {
      const params: InputParameters = {
        ...baseParams,
        calcMode: 'ph' as any,
        Ns: siteDensity.value,
        pKa1: pKa1.value,
        pKa2: pKa2.value,
      }
      results.value = phSweep(params, pHValues.value)
    } finally {
      computing.value = false
    }
  }

  function clearResults() {
    results.value = []
  }

  function saveToStorage() {
    const data = {
      siteDensity: siteDensity.value,
      pKa1: pKa1.value,
      pKa2: pKa2.value,
      pHText: pHText.value,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }

  function loadFromStorage() {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    try {
      const data = JSON.parse(raw)
      if (data.siteDensity != null) siteDensity.value = data.siteDensity
      if (data.pKa1 != null) pKa1.value = data.pKa1
      if (data.pKa2 != null) pKa2.value = data.pKa2
      if (data.pHText) pHText.value = data.pHText
    } catch { /* ignore corrupt data */ }
  }

  watch([siteDensity, pKa1, pKa2, pHText], saveToStorage)

  return {
    siteDensity, pKa1, pKa2, pHText, pHValues,
    results, computing,
    runPhSweep, clearResults, loadFromStorage,
  }
})
