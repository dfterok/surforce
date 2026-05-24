declare module 'plotly.js-dist-min' {
  interface PlotData {
    x?: number[]
    y?: number[]
    name?: string
    type?: string
    mode?: string
    line?: { color?: string; width?: number }
  }

  interface LayoutAxis {
    title?: { text: string }
    type?: string
    range?: number[]
    autorange?: boolean
  }

  interface Layout {
    title?: { text: string }
    xaxis?: LayoutAxis
    yaxis?: LayoutAxis
    showlegend?: boolean
    legend?: { orientation?: string; y?: number }
    margin?: { l?: number; r?: number; t?: number; b?: number }
    paper_bgcolor?: string
    plot_bgcolor?: string
  }

  interface Config {
    responsive?: boolean
    scrollZoom?: boolean
    modeBarButtonsToAdd?: string[]
    displaylogo?: boolean
  }

  function react(root: HTMLElement, data: PlotData[], layout?: Partial<Layout>, config?: Partial<Config>): void

  const Plotly: {
    react: typeof react
    Data: PlotData
    Layout: Layout
    Config: Config
  }

  export default Plotly
  export { react, type PlotData as Data, type Layout, type Config }
}
