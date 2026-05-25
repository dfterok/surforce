<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useParametersStore } from '../../stores/parameters'
import SciNotationInput from './SciNotationInput.vue'

const { t } = useI18n()
const params = useParametersStore()

const needsCEC = computed(() => params.calcMode !== 'manual')
const disCls = (active: boolean) => active ? '' : 'opacity-40 pointer-events-none'
</script>

<template>
  <div class="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
    <h2 class="text-sm font-semibold text-gray-700 border-b pb-2">
      {{ t('input.title') }}
    </h2>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
      <!-- R -->
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.gasConstant') }}</label>
        <div class="flex items-center gap-1">
          <input v-model.number="params.gasConstant" type="number" step="any"
            class="w-20 sm:w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.jKmol') }}</span>
        </div>
      </div>

      <!-- T -->
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.temperature') }}</label>
        <div class="flex items-center gap-1">
          <input v-model.number="params.temperature" type="number" step="any"
            class="w-20 sm:w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.K') }}</span>
        </div>
      </div>

      <!-- F -->
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.faradayConstant') }}</label>
        <div class="flex items-center gap-1">
          <input v-model.number="params.faradayConstant" type="number" step="any"
            class="w-20 sm:w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.Cmol') }}</span>
        </div>
      </div>

      <!-- CEC — only used in equation/ph mode -->
      <div :class="disCls(needsCEC)" class="flex items-center justify-between gap-2 transition-opacity">
        <label class="text-gray-600 shrink-0">{{ t('input.cec') }}</label>
        <div class="flex items-center gap-1">
          <input v-model.number="params.cec" type="number" step="any"
            class="w-20 sm:w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.cmolkg') }}</span>
        </div>
      </div>

      <!-- S — only used in equation/ph mode -->
      <div :class="disCls(needsCEC)" class="flex items-center justify-between gap-2 transition-opacity">
        <label class="text-gray-600 shrink-0">{{ t('input.specificSurface') }}</label>
        <div class="flex items-center gap-1">
          <input v-model.number="params.specificSurface" type="number" step="any"
            class="w-20 sm:w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.m2g') }}</span>
        </div>
      </div>

      <!-- x (distance) -->
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.distance') }}</label>
        <div class="flex items-center gap-1">
          <input v-model.number="params.distance" type="number" step="any"
            class="w-20 sm:w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.nm') }}</span>
        </div>
      </div>

      <!-- ε (scientific notation) -->
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.permittivity') }}</label>
        <div class="flex items-center gap-1">
          <SciNotationInput v-model:mantissa="params.epsilonMantissa" v-model:exponent="params.epsilonExponent" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.c2jdm') }}</span>
        </div>
      </div>

      <!-- A (scientific notation) -->
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.hamakerConstant') }}</label>
        <div class="flex items-center gap-1">
          <SciNotationInput v-model:mantissa="params.hamakerMantissa" v-model:exponent="params.hamakerExponent" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.j') }}</span>
        </div>
      </div>

      <!-- c (scientific notation) -->
      <div class="flex items-center justify-between gap-2">
        <label class="text-gray-600 shrink-0">{{ t('input.concentration') }}</label>
        <div class="flex items-center gap-1">
          <SciNotationInput v-model:mantissa="params.concMantissa" v-model:exponent="params.concExponent" />
          <span class="text-xs text-gray-400 shrink-0">{{ t('units.molL') }}</span>
        </div>
      </div>
    </div>

    <!-- Mode & Type selectors -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 pt-2 border-t border-gray-100">
      <!-- Calculation mode -->
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span class="text-gray-600 text-sm">{{ t('input.calcMode') }}</span>
        <label class="flex items-center gap-1 text-sm">
          <input type="radio" v-model="params.calcMode" value="equation" />
          {{ t('input.equation') }}
        </label>
        <label class="flex items-center gap-1 text-sm">
          <input type="radio" v-model="params.calcMode" value="manual" />
          {{ t('input.manual') }}
        </label>
      </div>

      <!-- Manual psi0 -->
      <div v-if="params.calcMode === 'manual'" class="flex items-center gap-1">
        <span class="text-gray-600 text-sm">{{ t('input.manualPsi0') }}</span>
        <input v-model.number="params.manualPsi0" type="number" step="any"
          class="w-20 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
        <span class="text-xs text-gray-400">{{ t('units.v') }}</span>
      </div>

      <!-- Ion type -->
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span class="text-gray-600 text-sm">{{ t('input.ionType') }}</span>
        <label v-for="ion in ['Li', 'Na', 'K', 'Cs']" :key="ion" class="flex items-center gap-1 text-sm">
          <input type="radio" v-model="params.ionType" :value="ion" />
          {{ ion }}
        </label>
      </div>

      <!-- Electrolyte type -->
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span class="text-gray-600 text-sm">{{ t('input.electrolyte') }}</span>
        <label class="flex items-center gap-1 text-sm">
          <input type="radio" v-model="params.electrolyteType" :value="11" />
          1:1
        </label>
        <label class="flex items-center gap-1 text-sm">
          <input type="radio" v-model="params.electrolyteType" :value="12" />
          1:2
        </label>
        <label class="flex items-center gap-1 text-sm">
          <input type="radio" v-model="params.electrolyteType" :value="21" />
          2:1
        </label>
      </div>
    </div>
  </div>
</template>
