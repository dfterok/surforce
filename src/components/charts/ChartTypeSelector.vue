<script setup lang="ts">
import { useChartStore, CURVE_COLORS, type CurveType } from '../../stores/chart'

const chartStore = useChartStore()

const curveOptions: { type: CurveType; label: string }[] = [
  { type: 'edl', label: 'EDL' },
  { type: 'vdw', label: 'van der Waals' },
  { type: 'hydration', label: 'Hydration' },
  { type: 'hydrophobic', label: 'Hydrophobic' },
  { type: 'acidBase', label: 'Acid-Base' },
  { type: 'dlvo', label: 'DLVO' },
  { type: 'xdlvo', label: 'XDLVO' },
  { type: 'net', label: 'Net' },
  { type: 'efield', label: 'Electric Field' },
]
</script>

<template>
  <div class="flex flex-wrap gap-3">
    <label
      v-for="opt in curveOptions"
      :key="opt.type"
      class="flex items-center gap-1.5 cursor-pointer select-none text-sm"
    >
      <input
        type="checkbox"
        :checked="chartStore.isCurveEnabled(opt.type)"
        @change="chartStore.toggleCurve(opt.type)"
        class="sr-only"
      />
      <span
        class="w-3 h-3 rounded-full border-2"
        :style="{
          borderColor: CURVE_COLORS[opt.type],
          backgroundColor: chartStore.isCurveEnabled(opt.type) ? CURVE_COLORS[opt.type] : 'transparent',
        }"
      />
      <span class="text-gray-700">{{ opt.label }}</span>
    </label>
  </div>
</template>
