"use client"

import type { PageDocument, ComponentDefinition, ComponentVariant, NodeStyles } from "@/types/editor-nodes"

interface V2VariantStylesProps {
  document: PageDocument
  savedComponents: ComponentDefinition[]
}

/**
 * Generates CSS for component variant triggers on the public site.
 *
 * - Hover trigger: `:hover` pseudo-class with transition
 * - Active trigger: `:active` pseudo-class
 * - Focus trigger: `:focus-within` pseudo-class
 * - Click trigger: JavaScript toggle class `.np-variant-active`
 *
 * Each variant's style overrides are applied to the matching nodes
 * using the `[data-node-id="..."]` selector.
 */
export function V2VariantStyles({ document, savedComponents }: V2VariantStylesProps) {
  if (!savedComponents || savedComponents.length === 0) return null

  // Find all component instances in the document
  const instanceNodes = Object.values(document.nodes).filter((n) => n.componentId)

  if (instanceNodes.length === 0) return null

  const rules: string[] = []
  const clickVariants: { instanceRootId: string; variantClassName: string; nodeRules: string }[] = []

  for (const instanceNode of instanceNodes) {
    const component = savedComponents.find((c) => c.id === instanceNode.componentId)
    if (!component?.variants || component.variants.length === 0) continue

    // Build a mapping from instance node IDs to component master node IDs
    // Since instance nodes get remapped IDs, we need to match by tree position
    // However, variant styleOverrides currently use instance node IDs (captured at runtime)
    // So we apply overrides directly to the nodes referenced in the variant

    for (const variant of component.variants) {
      if (variant.trigger === "none") continue

      const transitionRule = `transition: all ${variant.transitionDuration} ${variant.transitionEasing};`

      for (const [nodeId, overrides] of Object.entries(variant.styleOverrides)) {
        // Only process if the node exists in the document
        if (!document.nodes[nodeId]) continue
        if (Object.keys(overrides).length === 0) continue

        const styleStr = buildCSSFromOverrides(overrides)
        if (!styleStr) continue

        // Base transition on the node (for smooth animation)
        rules.push(`[data-node-id="${nodeId}"] { ${transitionRule} }`)

        const selector = `[data-node-id="${nodeId}"]`
        const rootSelector = `[data-node-id="${instanceNode.id}"]`

        switch (variant.trigger) {
          case "hover":
            // Apply overrides when the component root is hovered
            rules.push(`${rootSelector}:hover ${selector}, ${rootSelector}:hover${selector} { ${styleStr} }`)
            break

          case "active":
            rules.push(`${rootSelector}:active ${selector}, ${rootSelector}:active${selector} { ${styleStr} }`)
            break

          case "focus":
            rules.push(`${rootSelector}:focus-within ${selector}, ${rootSelector}:focus-within${selector} { ${styleStr} }`)
            break

          case "click": {
            const variantClass = `np-var-${variant.id}`
            clickVariants.push({
              instanceRootId: instanceNode.id,
              variantClassName: variantClass,
              nodeRules: `${rootSelector}.${variantClass} ${selector}, ${rootSelector}.${variantClass}${selector} { ${styleStr} }`,
            })
            rules.push(`${rootSelector}.${variantClass} ${selector}, ${rootSelector}.${variantClass}${selector} { ${styleStr} }`)
            break
          }
        }
      }
    }
  }

  if (rules.length === 0 && clickVariants.length === 0) return null

  // Build click toggle script
  let clickScript = ""
  if (clickVariants.length > 0) {
    const toggleMap = new Map<string, string[]>()
    for (const cv of clickVariants) {
      if (!toggleMap.has(cv.instanceRootId)) {
        toggleMap.set(cv.instanceRootId, [])
      }
      toggleMap.get(cv.instanceRootId)!.push(cv.variantClassName)
    }

    const entries = Array.from(toggleMap.entries())
      .map(([rootId, classes]) => {
        const classStr = classes.join(" ")
        return `
      var el${rootId.replace(/[^a-zA-Z0-9]/g, "")} = document.querySelector('[data-node-id="${rootId}"]');
      if (el${rootId.replace(/[^a-zA-Z0-9]/g, "")}) {
        el${rootId.replace(/[^a-zA-Z0-9]/g, "")}.addEventListener('click', function() {
          this.classList.toggle('${classStr}');
        });
      }`
      })
      .join("\n")

    clickScript = `<script>document.addEventListener('DOMContentLoaded', function() {${entries}});</script>`
  }

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `/* Component Variant Styles */\n${rules.join("\n")}`,
        }}
      />
      {clickScript && (
        <div dangerouslySetInnerHTML={{ __html: clickScript }} />
      )}
    </>
  )
}

// ---- Helpers ----

/**
 * Convert a Partial<NodeStyles> override object into a CSS property string.
 */
function buildCSSFromOverrides(overrides: Partial<NodeStyles>): string {
  const parts: string[] = []

  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined || value === null || value === "") continue

    const cssProperty = camelToKebab(key)

    // Handle special cases
    if (key === "backgroundGradient") {
      parts.push(`background-image: ${value}`)
      continue
    }

    // Standard CSS property
    if (typeof value === "number") {
      // Properties that need units vs unitless
      const unitless = ["opacity", "zIndex", "flexGrow", "flexShrink", "fontWeight"]
      if (unitless.includes(key)) {
        parts.push(`${cssProperty}: ${value}`)
      } else {
        parts.push(`${cssProperty}: ${value}px`)
      }
    } else {
      parts.push(`${cssProperty}: ${value}`)
    }
  }

  return parts.join("; ")
}

/**
 * Convert camelCase to kebab-case for CSS properties.
 */
function camelToKebab(str: string): string {
  return str.replace(/([A-Z])/g, "-$1").toLowerCase()
}
