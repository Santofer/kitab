// ============================================================
// Shared helpers for component definitions
// ============================================================

import type { EditorNode, NodeStyles, NodeProps } from "@/types/editor-nodes"

// ---- Types ----

export type ComponentCategory =
  | "navigation"
  | "hero"
  | "features"
  | "testimonials"
  | "cta"
  | "pricing"
  | "content"
  | "headers"
  | "footers"
  | "blog"
  | "portfolio"
  | "services"
  | "forms"
  | "ecommerce"
  | "social-proof"
  | "utility"
  | "media"
  | "team"
  | "contact"
  | "gallery"
  | "timeline"
  | "tabs"
  | "faq"
  | "misc"
  | "layouts"

export interface ComponentDefinition {
  id: string
  name: string
  category: ComponentCategory
  description: string
  build: () => {
    nodes: Record<string, EditorNode>
    rootNodeIds: string[]
  }
}

// ---- ID generator ----

export function uid(): string {
  return crypto.randomUUID().slice(0, 12)
}

// ---- Themed palette (uses CSS variables from GlobalStylesInjector) ----

export const N = {
  bg: "var(--background, #ffffff)",
  bgAlt: "var(--muted, #fafafa)",
  bgDark: "var(--foreground, #0a0a0a)",
  text: "var(--foreground, #0a0a0a)",
  textLight: "var(--background, #fafafa)",
  textMuted: "color-mix(in srgb, var(--foreground, #0a0a0a) 55%, transparent)",
  border: "var(--muted, #e5e5e5)",
  borderLight: "color-mix(in srgb, var(--muted, #e5e5e5) 50%, transparent)",
  primary: "var(--primary, #171717)",
  primaryLight: "var(--primary-light, #404040)",
  accent: "var(--accent, #f5f5f5)",
  cardShadow: "0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)",
  cardShadowLg: "0 4px 6px rgba(0,0,0,0.05), 0 10px 15px rgba(0,0,0,0.1)",
}

export const FONT = "var(--gs-font-body, 'Inter', sans-serif)"
export const FONT_HEADING = "var(--gs-font-heading, 'Inter', sans-serif)"

// ---- Node builder ----

export function mkNode(
  id: string,
  type: EditorNode["type"],
  parentId: string | null,
  children: string[],
  styles: NodeStyles,
  props: NodeProps = {},
  label?: string
): EditorNode {
  return { id, type, parentId, children, styles, props, label }
}

// ---- Shorthand builders ----

export function section(
  styles: NodeStyles = {},
  children: string[] = [],
  props: NodeProps = {},
  label?: string
): { id: string; node: EditorNode } {
  const id = uid()
  return {
    id,
    node: mkNode(id, "section", null, children, {
      backgroundColor: N.bg,
      paddingTop: "80px", paddingBottom: "80px",
      paddingLeft: "24px", paddingRight: "24px",
      display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
      position: "relative", overflow: "hidden",
      ...styles,
    }, props, label),
  }
}

export function container(
  parentId: string,
  children: string[] = [],
  styles: NodeStyles = {}
): { id: string; node: EditorNode } {
  const id = uid()
  return {
    id,
    node: mkNode(id, "container", parentId, children, {
      display: "flex", flexDirection: "column",
      maxWidth: "1280px", width: "100%",
      margin: "0 auto",
      ...styles,
    }),
  }
}

export function flex(
  parentId: string,
  children: string[] = [],
  styles: NodeStyles = {},
  label?: string
): { id: string; node: EditorNode } {
  const id = uid()
  return {
    id,
    node: mkNode(id, "flex", parentId, children, {
      display: "flex",
      ...styles,
    }, {}, label),
  }
}

export function grid(
  parentId: string,
  children: string[] = [],
  styles: NodeStyles = {}
): { id: string; node: EditorNode } {
  const id = uid()
  return {
    id,
    node: mkNode(id, "grid", parentId, children, {
      display: "grid",
      width: "100%",
      ...styles,
    }),
  }
}

export function heading(
  parentId: string,
  text: string,
  level: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" = "h2",
  styles: NodeStyles = {}
): { id: string; node: EditorNode } {
  const id = uid()
  return {
    id,
    node: mkNode(id, "heading", parentId, [], {
      fontFamily: FONT_HEADING,
      color: N.text,
      fontWeight: "700",
      ...styles,
    }, { text, level }),
  }
}

export function text(
  parentId: string,
  content: string,
  styles: NodeStyles = {}
): { id: string; node: EditorNode } {
  const id = uid()
  return {
    id,
    node: mkNode(id, "text", parentId, [], {
      fontFamily: FONT,
      color: N.textMuted,
      fontSize: "16px",
      lineHeight: "1.6",
      ...styles,
    }, { text: content }),
  }
}

export function image(
  parentId: string,
  src: string,
  alt: string,
  styles: NodeStyles = {}
): { id: string; node: EditorNode } {
  const id = uid()
  return {
    id,
    node: mkNode(id, "image", parentId, [], {
      width: "100%",
      borderRadius: "8px",
      ...styles,
    }, { src, alt, objectFit: "cover" }),
  }
}

export function button(
  parentId: string,
  label: string,
  variant: "primary" | "secondary" | "outline" | "ghost" = "primary",
  styles: NodeStyles = {},
  props: NodeProps = {}
): { id: string; node: EditorNode } {
  const id = uid()
  const isPrimary = variant === "primary"
  return {
    id,
    node: mkNode(id, "button", parentId, [], {
      fontSize: "14px", fontWeight: "500", fontFamily: FONT,
      backgroundColor: isPrimary ? N.text : "transparent",
      color: isPrimary ? N.textLight : N.text,
      borderRadius: "8px",
      borderWidth: variant === "outline" ? "1px" : "0",
      borderStyle: variant === "outline" ? "solid" : "none",
      borderColor: variant === "outline" ? N.border : undefined,
      whiteSpace: "nowrap",
      ...styles,
    }, { text: label, variant, size: "md", ...props }),
  }
}

export function icon(
  parentId: string,
  iconName: string,
  size: number = 24,
  styles: NodeStyles = {}
): { id: string; node: EditorNode } {
  const id = uid()
  return {
    id,
    node: mkNode(id, "icon", parentId, [], {
      color: N.text,
      ...styles,
    }, { iconName, iconSize: size }),
  }
}

export function divider(
  parentId: string,
  styles: NodeStyles = {}
): { id: string; node: EditorNode } {
  const id = uid()
  return {
    id,
    node: mkNode(id, "divider", parentId, [], {
      width: "100%",
      ...styles,
    }, { dividerStyle: "solid" }),
  }
}

export function spacer(
  parentId: string,
  height: string = "48px"
): { id: string; node: EditorNode } {
  const id = uid()
  return {
    id,
    node: mkNode(id, "spacer", parentId, [], {}, { spacerHeight: height }),
  }
}

export function video(
  parentId: string,
  url: string,
  type: "youtube" | "vimeo" | "html5" = "youtube",
  styles: NodeStyles = {}
): { id: string; node: EditorNode } {
  const id = uid()
  return {
    id,
    node: mkNode(id, "video", parentId, [], {
      width: "100%",
      aspectRatio: "16/9",
      borderRadius: "12px",
      overflow: "hidden",
      ...styles,
    }, { videoUrl: url, videoType: type }),
  }
}

// ---- Section presets ----

export const SECTION_RESPONSIVE = {
  tablet: { paddingTop: "60px", paddingBottom: "60px" },
  mobile: { paddingTop: "48px", paddingBottom: "48px" },
}

export const HEADING_RESPONSIVE = {
  h1: { tablet: { fontSize: "40px" }, mobile: { fontSize: "32px" } },
  h2: { tablet: { fontSize: "30px" }, mobile: { fontSize: "26px" } },
  h3: { tablet: { fontSize: "22px" }, mobile: { fontSize: "20px" } },
}

export const GRID_RESPONSIVE_3COL = {
  tablet: { gridTemplateColumns: "1fr 1fr" },
  mobile: { gridTemplateColumns: "1fr" },
}

export const GRID_RESPONSIVE_2COL = {
  mobile: { gridTemplateColumns: "1fr" },
}

// ---- Collect helpers ----

export type NodeMap = Record<string, EditorNode>

export function collect(...items: { id: string; node: EditorNode }[]): NodeMap {
  const map: NodeMap = {}
  for (const { id, node } of items) {
    map[id] = node
  }
  return map
}

// ---- Dark palette (inverted from N for dark-themed blocks) ----

export const ND = {
  bg: "var(--foreground, #0a0a0a)",
  bgAlt: "color-mix(in srgb, var(--foreground, #0a0a0a) 92%, var(--background, #ffffff))",
  bgDark: "var(--background, #ffffff)",
  text: "var(--background, #fafafa)",
  textLight: "var(--foreground, #0a0a0a)",
  textMuted: "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)",
  border: "color-mix(in srgb, var(--background, #fafafa) 15%, transparent)",
  borderLight: "color-mix(in srgb, var(--background, #fafafa) 10%, transparent)",
  primary: "var(--primary-light, #e0e0e0)",
  primaryLight: "var(--primary-light, #d0d0d0)",
  accent: "color-mix(in srgb, var(--foreground, #0a0a0a) 85%, var(--background, #ffffff))",
  cardShadow: "0 1px 3px rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.25)",
  cardShadowLg: "0 4px 6px rgba(0,0,0,0.3), 0 10px 15px rgba(0,0,0,0.35)",
}

// ---- Dark mode node transformer ----
// Walks a built node tree, finds light-background sections, and
// swaps all N palette values to ND (dark) equivalents.

export function makeDarkNodes(nodes: NodeMap): NodeMap {
  // 1. Find sections with light backgrounds (need darkening)
  const lightSections = new Set<string>()
  for (const [id, node] of Object.entries(nodes)) {
    if (node.type === "section") {
      const bg = node.styles.backgroundColor
      if (bg === N.bg || bg === N.bgAlt || !bg) {
        lightSections.add(id)
      }
    }
  }

  // 2. Walk up parent chain to find section ancestor
  function findSection(nodeId: string): string | null {
    const node = nodes[nodeId]
    if (!node) return null
    if (node.type === "section") return nodeId
    if (node.parentId) return findSection(node.parentId)
    return null
  }

  // 3. Transform nodes
  const darkNodes: NodeMap = {}
  for (const [id, node] of Object.entries(nodes)) {
    const sectionId = findSection(id)
    // If node belongs to a light section → swap. If no section found (navbar etc.) → swap.
    // If node belongs to an already-dark section → keep as-is.
    const needsSwap = sectionId ? lightSections.has(sectionId) : true

    if (needsSwap) {
      darkNodes[id] = {
        ...node,
        styles: swapStylesToDark({ ...node.styles }, node.type),
      }
    } else {
      darkNodes[id] = { ...node }
    }
  }

  return darkNodes
}

function swapStylesToDark(s: NodeStyles, nodeType: string): NodeStyles {
  // ── Background ──
  if (typeof s.backgroundColor === "string") {
    if (s.backgroundColor === N.bg) s.backgroundColor = ND.bg
    else if (s.backgroundColor === N.bgAlt) s.backgroundColor = ND.bgAlt
    else if (s.backgroundColor === N.accent) s.backgroundColor = ND.accent
    // N.text/N.bgDark used as button bg — swap to light (only for non-sections)
    else if (nodeType !== "section" && s.backgroundColor === N.text) {
      s.backgroundColor = ND.text
    }
    // N.textLight used as inverse button bg — swap to dark
    else if (nodeType !== "section" && s.backgroundColor === N.textLight) {
      s.backgroundColor = ND.textLight
    }
  }

  // ── Text color ──
  if (typeof s.color === "string") {
    if (s.color === N.text) s.color = ND.text
    else if (s.color === N.textMuted) s.color = ND.textMuted
    else if (s.color === N.primary) s.color = ND.text
    else if (s.color === N.primaryLight) s.color = ND.text
    else if (s.color === N.textLight) s.color = ND.textLight
  }

  // ── Border ──
  if (typeof s.borderColor === "string") {
    if (s.borderColor === N.border) s.borderColor = ND.border
    else if (s.borderColor === N.borderLight) s.borderColor = ND.borderLight
  }

  // ── Shadow ──
  if (s.boxShadow === N.cardShadow) s.boxShadow = ND.cardShadow
  else if (s.boxShadow === N.cardShadowLg) s.boxShadow = ND.cardShadowLg

  return s
}
