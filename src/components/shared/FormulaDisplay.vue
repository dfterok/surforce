<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import katex from 'katex'

const props = defineProps<{
  latex: string
  display?: boolean
}>()

const el = ref<HTMLElement | null>(null)

const html = computed(() => {
  try {
    return katex.renderToString(props.latex, {
      displayMode: props.display !== false,
      throwOnError: false,
    })
  } catch {
    return props.latex
  }
})

watch(html, () => {
  if (el.value) el.value.innerHTML = html.value
})

onMounted(() => {
  if (el.value) el.value.innerHTML = html.value
})
</script>

<template>
  <span ref="el" class="formula-display" />
</template>

<style>
@import 'katex/dist/katex.min.css';

.formula-display {
  display: inline-block;
  overflow-x: auto;
  max-width: 100%;
}
</style>
