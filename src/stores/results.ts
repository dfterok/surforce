import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { CalculationResult } from '../engine/types'

export const useResultsStore = defineStore('results', () => {
  const result = ref<CalculationResult | null>(null)
  const calculated = ref(false)
  const error = ref<string | null>(null)

  function setResult(r: CalculationResult) {
    result.value = r
    calculated.value = true
    error.value = null
  }

  function setError(msg: string) {
    error.value = msg
    result.value = null
    calculated.value = false
  }

  function clear() {
    result.value = null
    calculated.value = false
    error.value = null
  }

  return { result, calculated, error, setResult, setError, clear }
})
