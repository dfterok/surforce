<script setup lang="ts">
import { useChartStore } from '../../stores/chart'

const chartStore = useChartStore()
</script>

<template>
  <div class="grid grid-cols-2 gap-2 text-sm">
    <div>
      <label class="text-gray-600 text-xs">x min (nm)</label>
      <input
        v-model.number="chartStore.xMin"
        type="number"
        step="0.1"
        min="0.01"
        class="w-full border rounded px-2 py-1 text-xs"
      />
    </div>
    <div>
      <label class="text-gray-600 text-xs">x max (nm)</label>
      <input
        v-model.number="chartStore.xMax"
        type="number"
        step="1"
        min="1"
        class="w-full border rounded px-2 py-1 text-xs"
      />
    </div>
    <div class="col-span-2">
      <label class="flex items-center gap-2 text-xs text-gray-600">
        <input v-model="chartStore.yAuto" type="checkbox" />
        Auto y-range
      </label>
    </div>
    <div class="col-span-2">
      <label class="flex items-center gap-2 text-xs text-gray-600">
        <input v-model="chartStore.xLog" type="checkbox" />
        Log x-axis
      </label>
    </div>
    <div class="col-span-2">
      <label class="flex items-center gap-2 text-xs text-gray-600">
        <input v-model="chartStore.yLog" type="checkbox" />
        Log y-axis (|value|)
      </label>
    </div>
    <template v-if="!chartStore.yAuto">
      <div>
        <label class="text-gray-600 text-xs">y min (Pa)</label>
        <input
          v-model.number="chartStore.yMin"
          type="number"
          class="w-full border rounded px-2 py-1 text-xs"
        />
      </div>
      <div>
        <label class="text-gray-600 text-xs">y max (Pa)</label>
        <input
          v-model.number="chartStore.yMax"
          type="number"
          class="w-full border rounded px-2 py-1 text-xs"
        />
      </div>
    </template>
  </div>
</template>
