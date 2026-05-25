<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useChartStore } from '../../stores/chart'

const { t } = useI18n()
const chartStore = useChartStore()
</script>

<template>
  <div class="grid grid-cols-2 gap-2 text-sm">
    <div>
      <label class="text-gray-600 text-xs">{{ t('chart.xMin') }}</label>
      <input
        v-model.number="chartStore.xMin"
        type="number"
        step="0.1"
        min="0.01"
        class="w-full border rounded px-2 py-1 text-xs"
      />
    </div>
    <div>
      <label class="text-gray-600 text-xs">{{ t('chart.xMax') }}</label>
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
        {{ t('chart.yAuto') }}
      </label>
    </div>
    <div class="col-span-2">
      <label class="flex items-center gap-2 text-xs text-gray-600">
        <input v-model="chartStore.xLog" type="checkbox" />
        {{ t('chart.xLog') }}
      </label>
    </div>
    <div class="col-span-2">
      <label class="flex items-center gap-2 text-xs text-gray-600">
        <input v-model="chartStore.yLog" type="checkbox" />
        {{ t('chart.yLog') }}
      </label>
    </div>
    <template v-if="!chartStore.yAuto">
      <div>
        <label class="text-gray-600 text-xs">{{ t('chart.yMin') }}</label>
        <input
          v-model.number="chartStore.yMin"
          type="number"
          class="w-full border rounded px-2 py-1 text-xs"
        />
      </div>
      <div>
        <label class="text-gray-600 text-xs">{{ t('chart.yMax') }}</label>
        <input
          v-model.number="chartStore.yMax"
          type="number"
          class="w-full border rounded px-2 py-1 text-xs"
        />
      </div>
    </template>
  </div>
</template>
