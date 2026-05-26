import Plotly from 'plotly.js-dist-min'

/**
 * Wrapper around Plotly.react() that triggers a resize after rendering
 * to ensure the chart fits its container, even when the container
 * appeared via v-if in the same tick.
 */
export function plotReact(
  el: HTMLElement,
  data: Plotly.Data[],
  layout: Partial<Plotly.Layout>,
  config: Partial<Plotly.Config>,
): void {
  Plotly.react(el, data, layout, config)
  requestAnimationFrame(() => Plotly.Plots.resize(el))
}
