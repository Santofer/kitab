import type { PageDocument, NodeStyles } from "@/types/editor-nodes"
import { getTextureSVGFilter } from "@/lib/texture-overlays"

// Default breakpoints if none specified in document
const FALLBACK_BREAKPOINTS = [
  { id: "tablet", width: 1024 },
  { id: "mobile", width: 640 },
]

interface V2ResponsiveStylesProps {
  document: PageDocument
}

export function V2ResponsiveStyles({ document }: V2ResponsiveStylesProps) {
  // Use document breakpoints if available, otherwise fallback
  const breakpoints = document.breakpoints?.length
    ? document.breakpoints
    : FALLBACK_BREAKPOINTS

  // Sort breakpoints descending by width (largest first)
  const sortedBreakpoints = [...breakpoints].sort((a, b) => b.width - a.width)

  // Build a map of breakpoint ID to width
  const bpWidthMap = new Map(sortedBreakpoints.map((bp) => [bp.id, bp.width]))

  // Collect all responsive rules grouped by breakpoint
  const rulesByBreakpoint = new Map<string, string[]>()

  for (const node of Object.values(document.nodes)) {
    if (!node.responsiveStyles) continue

    for (const [bpId, styles] of Object.entries(node.responsiveStyles)) {
      const width = bpWidthMap.get(bpId)
      if (width === undefined) continue // unknown breakpoint, skip

      const css = stylesToCSS(styles)
      if (!css) continue

      if (!rulesByBreakpoint.has(bpId)) {
        rulesByBreakpoint.set(bpId, [])
      }
      rulesByBreakpoint.get(bpId)!.push(
        `[data-node-id="${node.id}"] { ${css} }`
      )
    }
  }

  // Generate @media blocks sorted by width descending
  const output: string[] = []
  for (const bp of sortedBreakpoints) {
    const rules = rulesByBreakpoint.get(bp.id)
    if (!rules || rules.length === 0) continue
    output.push(`@media (max-width: ${bp.width}px) {\n  ${rules.join("\n  ")}\n}`)
  }

  // ---- Conditional Visibility: hideOnBreakpoints ----
  // Generate display:none rules for nodes hidden on specific breakpoints.
  // Uses ranged media queries so hiding on "tablet" doesn't cascade to mobile.
  // Build breakpoint ranges: each breakpoint covers from (next-smaller-width + 1) to its own width.
  // The base (desktop) covers everything above the largest non-base breakpoint.

  // Include the base breakpoint for visibility rules
  const ALL_BREAKPOINTS = [
    { id: "desktop", width: 1200, isBase: true },
    ...sortedBreakpoints.filter((bp) => bp.id !== "desktop"),
  ]
  // Sort descending
  ALL_BREAKPOINTS.sort((a, b) => b.width - a.width)

  // Collect hide rules per node
  const hideRules = new Map<string, string[]>() // breakpointId -> CSS rules

  for (const node of Object.values(document.nodes)) {
    const hideBps = node.props?.hideOnBreakpoints as string[] | undefined
    if (!hideBps || hideBps.length === 0) continue

    for (const bpId of hideBps) {
      if (!hideRules.has(bpId)) {
        hideRules.set(bpId, [])
      }
      hideRules.get(bpId)!.push(
        `[data-node-id="${node.id}"] { display: none !important; }`
      )
    }
  }

  if (hideRules.size > 0) {
    for (let i = 0; i < ALL_BREAKPOINTS.length; i++) {
      const bp = ALL_BREAKPOINTS[i]
      const rules = hideRules.get(bp.id)
      if (!rules || rules.length === 0) continue

      // Determine the media query range for this breakpoint
      const nextSmaller = ALL_BREAKPOINTS[i + 1]
      let mediaQuery: string

      if (i === 0) {
        // Largest breakpoint (desktop/base): applies when viewport > next-smaller width
        if (nextSmaller) {
          mediaQuery = `@media (min-width: ${nextSmaller.width + 1}px)`
        } else {
          // Only one breakpoint — no media query needed
          mediaQuery = ""
        }
      } else if (i === ALL_BREAKPOINTS.length - 1) {
        // Smallest breakpoint: applies when viewport <= this width
        mediaQuery = `@media (max-width: ${bp.width}px)`
      } else {
        // Middle breakpoint: applies in a range
        mediaQuery = `@media (max-width: ${bp.width}px) and (min-width: ${nextSmaller ? nextSmaller.width + 1 : 0}px)`
      }

      if (mediaQuery) {
        output.push(`${mediaQuery} {\n  ${rules.join("\n  ")}\n}`)
      } else {
        // No media query — always apply
        output.push(rules.join("\n"))
      }
    }
  }

  // Texture overlay CSS — render SVG noise/grain as ::after pseudo-element
  for (const node of Object.values(document.nodes)) {
    const tex = node.styles.textureOverlay as string | undefined
    if (!tex) continue
    const svgFilter = getTextureSVGFilter(tex)
    if (svgFilter) {
      output.push(
        `[data-node-id="${node.id}"] { position: relative; }`,
        `[data-node-id="${node.id}"]::after { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: 0.15; background-image: url("${svgFilter}"); background-repeat: repeat; z-index: 1; border-radius: inherit; }`
      )
    }
  }

  // Global mobile rules — stack columns, wrap flex, collapse grids
  output.push(`@media (max-width: 640px) {
  [data-node-type="columns"] { --cols-layout: 1fr !important; }
  [data-node-type="grid"] { grid-template-columns: 1fr !important; }
  [data-node-type="flex"] { flex-wrap: wrap !important; }
  [data-node-type="flex"] > * { flex-shrink: 0 !important; min-width: 0 !important; }
  [data-node-type="section"] { padding-left: 16px !important; padding-right: 16px !important; }
}`)

  return <style dangerouslySetInnerHTML={{ __html: output.join("\n") }} />
}

function stylesToCSS(styles: Partial<NodeStyles>): string {
  return Object.entries(styles)
    .filter(([_, v]) => v !== undefined && v !== null && v !== "")
    .map(([key, value]) => {
      // Map our custom backgroundGradient to background-image
      if (key === "backgroundGradient") return `background-image: ${value}`
      if (key === "textureOverlay") return null // custom prop, rendered separately
      if (key.startsWith("__")) return null // skip internal keys
      return `${camelToKebab(key)}: ${value}`
    })
    .filter(Boolean)
    .join("; ")
}

function camelToKebab(str: string): string {
  return str.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)
}
