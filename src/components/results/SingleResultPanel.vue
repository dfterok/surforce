<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useResultsStore } from '../../stores/results'
import { GeometryType } from '../../engine/types'

const { t } = useI18n()
const store = useResultsStore()

const isPlatePlate = computed(() => store.result?.geometry === GeometryType.PlatePlate)
const forceUnit = computed(() => isPlatePlate.value ? 'Pa' : 'N')

function fmt(val: number | undefined, precision: number): string {
  if (val === undefined || val === null || isNaN(val)) return '—'
  return val.toPrecision(precision)
}

function hasXdlvo(): boolean {
  if (!store.result) return false
  return (store.result.phydrophobic !== 0 || store.result.pacidBase !== 0)
}
</script>

<template>
  <div class="bg-white rounded-lg border border-gray-200 p-4">
    <h2 class="text-sm font-semibold text-gray-700 border-b pb-2 mb-3">
      {{ t('result.title') }}
    </h2>

    <div v-if="store.error" class="p-3 bg-red-50 text-red-700 text-sm rounded">
      {{ store.error }}
    </div>

    <div v-else-if="store.result" class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
      <!-- ψ₀ -->
      <div class="flex items-center justify-between">
        <span class="text-gray-600">{{ t('result.surfacePotential') }}</span>
        <span class="font-mono">{{ fmt(store.result.psi0, 6) }}</span>
        <span class="text-xs text-gray-400 w-12 text-right">{{ t('units.v') }}</span>
      </div>

      <!-- ψmid -->
      <div class="flex items-center justify-between">
        <span class="text-gray-600">{{ t('result.midPotential') }}</span>
        <span class="font-mono">{{ fmt(store.result.psimid, 6) }}</span>
        <span class="text-xs text-gray-400 w-12 text-right">{{ t('units.v') }}</span>
      </div>

      <!-- ψx -->
      <div class="flex items-center justify-between">
        <span class="text-gray-600">{{ t('result.xPotential') }}</span>
        <span class="font-mono">{{ fmt(store.result.psix, 6) }}</span>
        <span class="text-xs text-gray-400 w-12 text-right">{{ t('units.v') }}</span>
      </div>

      <!-- σ -->
      <div class="flex items-center justify-between">
        <span class="text-gray-600">{{ t('result.chargeDensity') }}</span>
        <span class="font-mono">{{ fmt(store.result.sigma, 4) }}</span>
        <span class="text-xs text-gray-400 w-12 text-right">{{ t('units.cm2') }}</span>
      </div>

      <!-- κ -->
      <div class="flex items-center justify-between">
        <span class="text-gray-600">{{ t('result.debyeLength') }}</span>
        <span class="font-mono">{{ fmt(store.result.kappa, 4) }}</span>
        <span class="text-xs text-gray-400 w-12 text-right">{{ t('units.1m') }}</span>
      </div>

      <!-- 1/κ -->
      <div class="flex items-center justify-between">
        <span class="text-gray-600">{{ t('result.debyeLengthInverse') }}</span>
        <span class="font-mono">{{ fmt(store.result.debyeLength, 4) }}</span>
        <span class="text-xs text-gray-400 w-12 text-right">{{ t('units.nm') }}</span>
      </div>

      <!-- Forces -->
      <div class="col-span-1 sm:col-span-2 border-t border-gray-100 pt-2 mt-1">
        <div class="grid grid-cols-1 gap-y-2">
          <div class="flex items-center justify-between">
            <span class="text-gray-600">{{ t('result.edlForce') }}</span>
            <span class="font-mono">{{ fmt(store.result.pedl, 4) }}</span>
            <span class="text-xs text-gray-400 w-12 text-right">{{ forceUnit }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-gray-600">{{ t('result.vdwForce') }}</span>
            <span class="font-mono">{{ fmt(store.result.pvdW, 4) }}</span>
            <span class="text-xs text-gray-400 w-12 text-right">{{ forceUnit }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-gray-600">{{ t('result.hydrationForce') }}</span>
            <span class="font-mono">{{ fmt(store.result.phy, 4) }}</span>
            <span class="text-xs text-gray-400 w-12 text-right">{{ forceUnit }}</span>
          </div>
          <!-- XDLVO forces (show only if non-zero) -->
          <template v-if="hasXdlvo()">
            <div class="flex items-center justify-between">
              <span class="text-gray-600">{{ t('result.hydrophobicForce') }}</span>
              <span class="font-mono">{{ fmt(store.result.phydrophobic, 4) }}</span>
              <span class="text-xs text-gray-400 w-12 text-right">{{ forceUnit }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-gray-600">{{ t('result.acidBaseForce') }}</span>
              <span class="font-mono">{{ fmt(store.result.pacidBase, 4) }}</span>
              <span class="text-xs text-gray-400 w-12 text-right">{{ forceUnit }}</span>
            </div>
            <div class="flex items-center justify-between font-medium">
              <span class="text-orange-700">{{ t('result.xdlvoForce') }}</span>
              <span class="font-mono text-orange-700">{{ fmt(store.result.pxdlvo, 4) }}</span>
              <span class="text-xs text-gray-400 w-12 text-right">{{ forceUnit }}</span>
            </div>
          </template>
          <div class="flex items-center justify-between font-medium">
            <span class="text-gray-700">{{ t('result.dlvoForce') }}</span>
            <span class="font-mono text-blue-700">{{ fmt(store.result.pdlvo, 4) }}</span>
            <span class="text-xs text-gray-400 w-12 text-right">{{ forceUnit }}</span>
          </div>
          <div class="flex items-center justify-between font-semibold">
            <span class="text-gray-800">{{ t('result.netForce') }}</span>
            <span class="font-mono text-indigo-700">{{ fmt(store.result.pnet, 4) }}</span>
            <span class="text-xs text-gray-400 w-12 text-right">{{ forceUnit }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-gray-600">{{ t('result.electricField') }}</span>
            <span class="font-mono">{{ fmt(store.result.E, 5) }}</span>
            <span class="text-xs text-gray-400 w-12 text-right">{{ t('units.vm') }}</span>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="text-gray-400 text-sm text-center py-8">
      输入参数后点击「计算」/ Click "Calculate"
    </div>
  </div>
</template>
