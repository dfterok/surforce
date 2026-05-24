<script setup lang="ts">
const mantissa = defineModel<number>('mantissa', { required: true })
const exponent = defineModel<number>('exponent', { required: true })

defineProps<{
  mantissaLabel?: string
  exponentLabel?: string
}>()
</script>

<template>
  <div class="flex items-center gap-1">
    <input
      v-model.number="mantissa"
      type="number"
      step="any"
      class="w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
    />
    <span class="text-xs text-gray-500">×10</span>
    <sup>
      <input
        v-model.number="exponent"
        type="number"
        step="1"
        class="w-12 px-1 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
      />
    </sup>
  </div>
</template>
