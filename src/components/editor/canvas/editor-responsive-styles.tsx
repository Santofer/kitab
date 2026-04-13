"use client"

import { useMemo } from "react"
import { useEditorStore } from "@/stores/editor-store"
import type { NodeStyles } from "@/types/editor-nodes"

/**
 * EditorResponsiveStyles
 *
 * In the editor, the viewport is always desktop-width — only the canvas container
 * is constrained to the active breakpoint width. This means standard @media queries
 * (used by V2ResponsiveStyles on the public site) never fire.
 *
 * This component watches the active breakpoint and injects CSS rules DIRECTLY
 * (without @media wrappers) so responsive overrides apply in the editor preview.
 *
 * When base (desktop) breakpoint is active, no overrides are injected.
 */
export function EditorResponsiveStyles() {
  const breakpoints = useEditorStore((s) => s.breakpoints)
  const activeBreakpointId = useEditorStore((s) => s.activeBreakpointId)
  const nodes = useEditorStore((s) => s.nodes)

  const css = useMemo(() => {
    const activeBp = breakpoints.find((b) => b.id === activeBreakpointId)
    if (!activeBp) return ""

    // Base breakpoint = desktop view — no overrides needed
    if (activeBp.isBase) return ""

    // Sort all breakpoints descending by width (largest first)
    const sortedBreakpoints = [...breakpoints].sort((a, b) => b.width - a.width)

    // Collect breakpoints that should apply for the active width.
    // Any non-base breakpoint whose width >= the active breakpoint's width should apply.
    // Apply them in order from largest to smallest so smaller breakpoints override larger ones.
    const applicableBreakpoints = sortedBreakpoints.filter(
      (bp) => !bp.isBase && bp.width >= activeBp.width
    )

    if (applicableBreakpoints.length === 0) return ""

    const output: string[] = []

    // Emit per-node responsive style overrides in cascade order (largest bp first)
    for (const bp of applicableBreakpoints) {
      const bpRules: string[] = []

      for (const node of Object.values(nodes)) {
        if (!node.responsiveStyles) continue
        const styles = node.responsiveStyles[bp.id]
        if (!styles) continue

        const css = stylesToCSS(styles)
        if (!css) continue

        bpRules.push(`.gs-page-content [data-node-id="${node.id}"] { ${css} }`)
      }

      if (bpRules.length > 0) {
        output.push(`/* Editor responsive: ${bp.label} (${bp.width}px) */`)
        output.push(...bpRules)
      }
    }

    // Apply global mobile rules when active breakpoint width <= 640px
    if (activeBp.width <= 640) {
      output.push(`/* Editor global mobile rules */`)
      output.push(`.gs-page-content [data-node-type="columns"] { --cols-layout: 1fr !important; }`)
      output.push(`.gs-page-content [data-node-type="grid"] { grid-template-columns: 1fr !important; }`)
      output.push(`.gs-page-content [data-node-type="flex"] { flex-wrap: wrap !important; }`)
      output.push(`.gs-page-content [data-node-type="flex"] > * { flex-shrink: 0 !important; min-width: 0 !important; }`)
      output.push(`.gs-page-content [data-node-type="section"] { padding-left: 16px !important; padding-right: 16px !important; }`)
    }

    return output.join("\n")
  }, [breakpoints, activeBreakpointId, nodes])

  if (!css) return null

  return <style dangerouslySetInnerHTML={{ __html: css }} />
}

// ---- Helpers ----

function stylesToCSS(styles: Partial<NodeStyles>): string {
  return Object.entries(styles)
    .filter(([_, v]) => v !== undefined && v !== null && v !== "")
    .map(([key, value]) => {
      // Map custom backgroundGradient to background-image
      if (key === "backgroundGradient") return `background-image: ${value}`
      // Skip internal keys
      if (key.startsWith("__")) return null
      return `${camelToKebab(key)}: ${value}`
    })
    .filter(Boolean)
    .join("; ")
}

function camelToKebab(str: string): string {
  return str.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)
}
