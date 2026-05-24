import { defineStore } from 'pinia'
import { ref } from 'vue'
import { batchCalculate } from '../engine/batch'
import type { InputParameters, BatchRow } from '../engine/types'

export const useBatchStore = defineStore('batch', () => {
  const concentrations = ref<number[]>([])
  const distances = ref<number[]>([])
  const results = ref<BatchRow[]>([])
  const computing = ref(false)

  function setConcentrations(text: string) {
    concentrations.value = text
      .split(/[,;\s]+/)
      .map(s => s.trim())
      .filter(s => s.length > 0)
      .map(Number)
      .filter(n => !isNaN(n) && n > 0)
  }

  function setDistances(text: string) {
    distances.value = text
      .split(/[,;\s]+/)
      .map(s => s.trim())
      .filter(s => s.length > 0)
      .map(Number)
      .filter(n => !isNaN(n) && n > 0)
  }

  function runBatch(baseParams: InputParameters) {
    if (concentrations.value.length === 0 || distances.value.length === 0) return
    computing.value = true
    try {
      results.value = batchCalculate(baseParams, concentrations.value, distances.value)
    } finally {
      computing.value = false
    }
  }

  function clearResults() {
    results.value = []
  }

  return { concentrations, distances, results, computing, setConcentrations, setDistances, runBatch, clearResults }
})
