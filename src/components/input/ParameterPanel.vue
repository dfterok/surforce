<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useParametersStore } from '../../stores/parameters'
import { useChartStore } from '../../stores/chart'
import SciNotationInput from './SciNotationInput.vue'
import { GeometryType } from '../../engine/types'

const { t } = useI18n()
const params = useParametersStore()
const chartStore = useChartStore()

const needsCEC = computed(() => params.calcMode !== 'manual')
const needsR1 = computed(() => params.geometry !== GeometryType.PlatePlate)
const needsR2 = computed(() => params.geometry === GeometryType.SphereSphere)
const showXdlvo = computed(() => params.enableHydrophobic || params.enableAcidBase)
const abContactAngleMode = computed(() => params.abInputMode === 'contactAngle')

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
      <div class="flex items-center justify-between gap-2" :class="disCls(!chartStore.multiConc)">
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
      <div class="space-y-1">
        <span class="text-gray-600 text-sm">{{ t('input.calcMode') }}</span>
        <div class="flex items-center gap-x-4">
          <label class="flex items-center gap-1 text-sm">
            <input type="radio" v-model="params.calcMode" value="equation" />
            {{ t('input.equation') }}
          </label>
          <label class="flex items-center gap-1 text-sm">
            <input type="radio" v-model="params.calcMode" value="manual" />
            {{ t('input.manual') }}
          </label>
        </div>
      </div>

      <!-- Manual psi0 -->
      <div :class="disCls(params.calcMode === 'manual')" class="flex items-center gap-1 transition-opacity">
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

      <!-- Geometry -->
      <div class="col-span-2 space-y-1">
        <span class="text-gray-600 text-sm">{{ t('input.geometry') }}</span>
        <div class="flex items-center gap-x-4">
          <label class="flex items-center gap-1 text-sm">
            <input type="radio" v-model="params.geometry" :value="'plate-plate'" />
            {{ t('input.platePlate') }}
          </label>
          <label class="flex items-center gap-1 text-sm">
            <input type="radio" v-model="params.geometry" :value="'sphere-plate'" />
            {{ t('input.spherePlate') }}
          </label>
          <label class="flex items-center gap-1 text-sm">
            <input type="radio" v-model="params.geometry" :value="'sphere-sphere'" />
            {{ t('input.sphereSphere') }}
          </label>
        </div>
      </div>

      <!-- Sphere radii -->
      <div :class="disCls(needsR1)" class="col-span-2 flex items-center gap-3 transition-opacity">
        <span class="text-gray-600 text-sm shrink-0">{{ t('input.sphereRadius1') }}</span>
        <input v-model.number="params.sphereRadius1" type="number" step="any" min="0.1"
          class="w-20 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
        <span class="text-xs text-gray-400">nm</span>
        <template v-if="needsR2">
          <span class="text-gray-600 text-sm shrink-0">{{ t('input.sphereRadius2') }}</span>
          <input v-model.number="params.sphereRadius2" type="number" step="any" min="0.1"
            class="w-20 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500" />
          <span class="text-xs text-gray-400">nm</span>
        </template>
      </div>
    </div>

    <!-- XDLVO Parameters (collapsible) -->
    <details class="pt-2 border-t border-gray-100">
      <summary class="text-sm font-medium text-gray-600 cursor-pointer select-none">
        {{ t('input.nonDlvoForces') }}
      </summary>

      <div class="mt-2 space-y-2">
        <!-- Hydrophobic force -->
        <div class="bg-gray-50 rounded p-2 space-y-1">
          <label class="flex items-center gap-2 text-sm">
            <input type="checkbox" v-model="params.enableHydrophobic" />
            <span class="text-gray-700 font-medium">{{ t('input.hydrophobicForce') }}</span>
          </label>
          <div v-if="params.enableHydrophobic" class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-sm pl-5">
            <div class="flex items-center justify-between gap-2">
              <label class="text-gray-600">K<sub>123</sub></label>
              <div class="flex items-center gap-1">
                <SciNotationInput v-model:mantissa="params.hydrophobicMantissa" v-model:exponent="params.hydrophobicExponent" />
                <span class="text-xs text-gray-400">J</span>
              </div>
            </div>
            <div class="flex items-center justify-between gap-2">
              <label class="text-gray-600">λ</label>
              <div class="flex items-center gap-1">
                <input v-model.number="params.lambdaHydrophobic" type="number" step="any"
                  class="w-20 px-2 py-1 border border-gray-300 rounded text-sm" />
                <span class="text-xs text-gray-400">nm</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Lewis acid-base force -->
        <div class="bg-gray-50 rounded p-2 space-y-1">
          <label class="flex items-center gap-2 text-sm">
            <input type="checkbox" v-model="params.enableAcidBase" />
            <span class="text-gray-700 font-medium">{{ t('input.acidBaseForce') }}</span>
          </label>
          <div v-if="params.enableAcidBase" class="pl-5 space-y-1">
            <!-- Mode switch -->
            <div class="flex items-center gap-x-3 gap-y-1 text-sm">
              <label class="flex items-center gap-1">
                <input type="radio" v-model="params.abInputMode" value="direct" />
                {{ t('input.directParams') }}
              </label>
              <label class="flex items-center gap-1">
                <input type="radio" v-model="params.abInputMode" value="contactAngle" />
                {{ t('input.contactAngle') }}
              </label>
            </div>

            <!-- Direct mode -->
            <div v-if="!abContactAngleMode" class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-sm">
              <div class="flex items-center justify-between gap-2">
                <label class="text-gray-600">K<sub>AB</sub></label>
                <div class="flex items-center gap-1">
                  <SciNotationInput v-model:mantissa="params.acidBaseMantissa" v-model:exponent="params.acidBaseExponent" />
                  <span class="text-xs text-gray-400">Pa</span>
                </div>
              </div>
              <div class="flex items-center justify-between gap-2">
                <label class="text-gray-600">λ<sub>AB</sub></label>
                <div class="flex items-center gap-1">
                  <input v-model.number="params.lambdaAcidBase" type="number" step="any"
                    class="w-20 px-2 py-1 border border-gray-300 rounded text-sm" />
                  <span class="text-xs text-gray-400">nm</span>
                </div>
              </div>
            </div>

            <!-- Contact angle mode -->
            <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-sm">
              <div class="flex items-center justify-between gap-2">
                <label class="text-gray-600">θ<sub>1</sub></label>
                <div class="flex items-center gap-1">
                  <input v-model.number="params.contactAngle1" type="number" step="1"
                    class="w-20 px-2 py-1 border border-gray-300 rounded text-sm" />
                  <span class="text-xs text-gray-400">deg</span>
                </div>
              </div>
              <div class="flex items-center justify-between gap-2">
                <label class="text-gray-600">θ<sub>2</sub></label>
                <div class="flex items-center gap-1">
                  <input v-model.number="params.contactAngle2" type="number" step="1"
                    class="w-20 px-2 py-1 border border-gray-300 rounded text-sm" />
                  <span class="text-xs text-gray-400">deg</span>
                </div>
              </div>
              <div class="flex items-center justify-between gap-2">
                <label class="text-gray-600">γ<sup>LW</sup><sub>1</sub></label>
                <div class="flex items-center gap-1">
                  <input v-model.number="params.gammaLW1" type="number" step="any"
                    class="w-20 px-2 py-1 border border-gray-300 rounded text-sm" />
                  <span class="text-xs text-gray-400">mJ/m²</span>
                </div>
              </div>
              <div class="flex items-center justify-between gap-2">
                <label class="text-gray-600">γ<sup>LW</sup><sub>2</sub></label>
                <div class="flex items-center gap-1">
                  <input v-model.number="params.gammaLW2" type="number" step="any"
                    class="w-20 px-2 py-1 border border-gray-300 rounded text-sm" />
                  <span class="text-xs text-gray-400">mJ/m²</span>
                </div>
              </div>
              <!-- Show computed K_AB -->
              <div class="col-span-2 text-xs text-gray-500">
                Computed K<sub>AB</sub> = {{ params.KAcidBaseComputed().toExponential(3) }} Pa
              </div>
            </div>
          </div>
        </div>
      </div>
    </details>
  </div>
</template>
