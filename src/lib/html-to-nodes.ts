// ============================================================
// HTML → EditorNode Converter
// Parses HTML and converts it into our flat EditorNode tree format
// ============================================================

import { parseDocument } from "htmlparser2"
import { default as render } from "dom-serializer"
import type { Element, Text, ChildNode } from "domhandler"
import type { EditorNode, NodeType, NodeStyles, NodeProps, FormField } from "@/types/editor-nodes"

// ---- Public API ----

export interface ConvertResult {
  nodes: Record<string, EditorNode>
  rootNodeIds: string[]
  stats: {
    totalElements: number
    sections: number
    skippedTags: string[]
  }
}

export function convertHtmlToNodes(html: string): ConvertResult {
  const converter = new HtmlConverter()
  return converter.convert(html)
}

// ---- Internal Converter ----

let idCounter = 0
function uid(): string {
  return `imp_${(idCounter++).toString(36)}_${Math.random().toString(36).slice(2, 6)}`
}

/** Serialize an element (including children) back to HTML string */
function serializeElement(elem: Element): string {
  return render(elem, { xmlMode: false })
}

/** Map of HTML tag → NodeType */
const TAG_MAP: Record<string, NodeType> = {
  // Container/Section types
  section: "section",
  header: "section",
  footer: "section",
  main: "section",
  nav: "section",
  article: "container",
  aside: "container",
  div: "container",
  // Flex patterns detected by style
  // Headings
  h1: "heading",
  h2: "heading",
  h3: "heading",
  h4: "heading",
  h5: "heading",
  h6: "heading",
  // Text
  p: "text",
  span: "text",
  li: "text",
  blockquote: "text",
  label: "text",
  // Media
  img: "image",
  picture: "image",
  video: "video",
  iframe: "video",
  // Links
  a: "link-block",
  // Form
  form: "form",
  // Divider
  hr: "divider",
  // Button
  button: "button",
}

/** Tags we skip entirely */
const SKIP_TAGS = new Set([
  "script", "style", "link", "meta", "head", "title", "noscript",
  // SVG sub-elements are skipped individually (top-level svg is handled as code-embed)
  "path", "circle", "rect", "polygon", "polyline", "line",
  "defs", "use", "clippath", "g", "mask", "filter",
  "br", "wbr", "template", "slot",
])

/** Tags we skip but process children */
const PASSTHROUGH_TAGS = new Set([
  "html", "body", "ul", "ol", "figure", "figcaption", "dl", "dt", "dd",
  "thead", "tbody", "tfoot", "tr", "td", "th",
  "details", "summary", "dialog", "menu",
  "strong", "em", "b", "i", "u", "s", "small", "mark", "sub", "sup",
  "code", "pre", "kbd", "var", "samp", "abbr", "cite", "q", "dfn",
  "time", "data", "output", "progress", "meter",
])

/** Table tag — converted to code-embed to preserve structure */
const TABLE_TAG = "table"

/** CSS property name → NodeStyles camelCase key */
const STYLE_PROP_MAP: Record<string, string> = {
  "display": "display",
  "flex-direction": "flexDirection",
  "justify-content": "justifyContent",
  "align-items": "alignItems",
  "gap": "gap",
  "flex-wrap": "flexWrap",
  "flex-grow": "flexGrow",
  "flex-shrink": "flexShrink",
  "flex-basis": "flexBasis",
  "grid-template-columns": "gridTemplateColumns",
  "grid-template-rows": "gridTemplateRows",
  "grid-column": "gridColumn",
  "grid-row": "gridRow",
  "position": "position",
  "top": "top",
  "right": "right",
  "bottom": "bottom",
  "left": "left",
  "z-index": "zIndex",
  "overflow": "overflow",
  "overflow-x": "overflowX",
  "overflow-y": "overflowY",
  "width": "width",
  "height": "height",
  "min-width": "minWidth",
  "max-width": "maxWidth",
  "min-height": "minHeight",
  "max-height": "maxHeight",
  "aspect-ratio": "aspectRatio",
  "margin-top": "marginTop",
  "margin-right": "marginRight",
  "margin-bottom": "marginBottom",
  "margin-left": "marginLeft",
  "padding-top": "paddingTop",
  "padding-right": "paddingRight",
  "padding-bottom": "paddingBottom",
  "padding-left": "paddingLeft",
  "font-family": "fontFamily",
  "font-size": "fontSize",
  "font-weight": "fontWeight",
  "font-style": "fontStyle",
  "line-height": "lineHeight",
  "letter-spacing": "letterSpacing",
  "text-align": "textAlign",
  "text-decoration": "textDecoration",
  "text-transform": "textTransform",
  "white-space": "whiteSpace",
  "word-break": "wordBreak",
  "color": "color",
  "background-color": "backgroundColor",
  "background-image": "backgroundImage",
  "background-size": "backgroundSize",
  "background-position": "backgroundPosition",
  "background-repeat": "backgroundRepeat",
  "background": "backgroundColor", // simplified
  "border-width": "borderWidth",
  "border-style": "borderStyle",
  "border-color": "borderColor",
  "border-radius": "borderRadius",
  "opacity": "opacity",
  "box-shadow": "boxShadow",
  "filter": "filter",
  "backdrop-filter": "backdropFilter",
  "transform": "transform",
  "transition": "transition",
  "cursor": "cursor",
}

/** Tailwind class → partial NodeStyles mapping */
const TAILWIND_MAP: Record<string, Partial<NodeStyles>> = {
  // Display
  "flex": { display: "flex" },
  "grid": { display: "grid" },
  "block": { display: "block" },
  "inline-block": { display: "inline-block" },
  "inline-flex": { display: "inline-flex" },
  "hidden": { display: "none" },
  // Flex direction
  "flex-row": { flexDirection: "row" },
  "flex-col": { flexDirection: "column" },
  "flex-row-reverse": { flexDirection: "row-reverse" },
  "flex-col-reverse": { flexDirection: "column-reverse" },
  // Justify
  "justify-start": { justifyContent: "flex-start" },
  "justify-end": { justifyContent: "flex-end" },
  "justify-center": { justifyContent: "center" },
  "justify-between": { justifyContent: "space-between" },
  "justify-around": { justifyContent: "space-around" },
  "justify-evenly": { justifyContent: "space-evenly" },
  // Align
  "items-start": { alignItems: "flex-start" },
  "items-end": { alignItems: "flex-end" },
  "items-center": { alignItems: "center" },
  "items-stretch": { alignItems: "stretch" },
  "items-baseline": { alignItems: "baseline" },
  // Wrap
  "flex-wrap": { flexWrap: "wrap" },
  "flex-nowrap": { flexWrap: "nowrap" },
  // Position
  "relative": { position: "relative" },
  "absolute": { position: "absolute" },
  "fixed": { position: "fixed" },
  "sticky": { position: "sticky" },
  // Text align
  "text-left": { textAlign: "left" },
  "text-center": { textAlign: "center" },
  "text-right": { textAlign: "right" },
  "text-justify": { textAlign: "justify" },
  // Font weight
  "font-thin": { fontWeight: "100" },
  "font-extralight": { fontWeight: "200" },
  "font-light": { fontWeight: "300" },
  "font-normal": { fontWeight: "400" },
  "font-medium": { fontWeight: "500" },
  "font-semibold": { fontWeight: "600" },
  "font-bold": { fontWeight: "700" },
  "font-extrabold": { fontWeight: "800" },
  "font-black": { fontWeight: "900" },
  // Font style
  "italic": { fontStyle: "italic" },
  "not-italic": { fontStyle: "normal" },
  // Text decoration
  "underline": { textDecoration: "underline" },
  "line-through": { textDecoration: "line-through" },
  "no-underline": { textDecoration: "none" },
  // Text transform
  "uppercase": { textTransform: "uppercase" },
  "lowercase": { textTransform: "lowercase" },
  "capitalize": { textTransform: "capitalize" },
  "normal-case": { textTransform: "none" },
  // Overflow
  "overflow-hidden": { overflow: "hidden" },
  "overflow-auto": { overflow: "auto" },
  "overflow-scroll": { overflow: "scroll" },
  "overflow-visible": { overflow: "visible" },
  // Width/Height
  "w-full": { width: "100%" },
  "w-screen": { width: "100vw" },
  "h-full": { height: "100%" },
  "h-screen": { height: "100vh" },
  // White space
  "whitworkspace-nowrap": { whiteSpace: "nowrap" },
  "whitworkspace-pre": { whiteSpace: "pre" },
  "whitworkspace-pre-wrap": { whiteSpace: "pre-wrap" },
  "whitworkspace-normal": { whiteSpace: "normal" },
}

// Tailwind spacing scale (rem values)
const TW_SPACING: Record<string, string> = {
  "0": "0px", "0.5": "2px", "1": "4px", "1.5": "6px", "2": "8px",
  "2.5": "10px", "3": "12px", "3.5": "14px", "4": "16px", "5": "20px",
  "6": "24px", "7": "28px", "8": "32px", "9": "36px", "10": "40px",
  "11": "44px", "12": "48px", "14": "56px", "16": "64px", "20": "80px",
  "24": "96px", "28": "112px", "32": "128px", "36": "144px", "40": "160px",
  "44": "176px", "48": "192px", "52": "208px", "56": "224px", "60": "240px",
  "64": "256px", "72": "288px", "80": "320px", "96": "384px",
  "px": "1px", "auto": "auto",
}

// Tailwind font size scale
const TW_FONT_SIZES: Record<string, string> = {
  "xs": "12px", "sm": "14px", "base": "16px", "lg": "18px",
  "xl": "20px", "2xl": "24px", "3xl": "30px", "4xl": "36px",
  "5xl": "48px", "6xl": "60px", "7xl": "72px", "8xl": "96px", "9xl": "128px",
}

// Tailwind border radius scale
const TW_RADIUS: Record<string, string> = {
  "none": "0px", "sm": "2px", "": "4px", "md": "6px", "lg": "8px",
  "xl": "12px", "2xl": "16px", "3xl": "24px", "full": "9999px",
}

// Tailwind color classes → hex (subset of common ones)
const TW_COLORS: Record<string, string> = {
  "white": "#ffffff", "black": "#000000", "transparent": "transparent",
  "slate-50": "#f8fafc", "slate-100": "#f1f5f9", "slate-200": "#e2e8f0",
  "slate-300": "#cbd5e1", "slate-400": "#94a3b8", "slate-500": "#64748b",
  "slate-600": "#475569", "slate-700": "#334155", "slate-800": "#1e293b",
  "slate-900": "#0f172a", "slate-950": "#020617",
  "gray-50": "#f9fafb", "gray-100": "#f3f4f6", "gray-200": "#e5e7eb",
  "gray-300": "#d1d5db", "gray-400": "#9ca3af", "gray-500": "#6b7280",
  "gray-600": "#4b5563", "gray-700": "#374151", "gray-800": "#1f2937",
  "gray-900": "#111827", "gray-950": "#030712",
  "neutral-50": "#fafafa", "neutral-100": "#f5f5f5", "neutral-200": "#e5e5e5",
  "neutral-300": "#d4d4d4", "neutral-400": "#a3a3a3", "neutral-500": "#737373",
  "neutral-600": "#525252", "neutral-700": "#404040", "neutral-800": "#262626",
  "neutral-900": "#171717", "neutral-950": "#0a0a0a",
  "red-500": "#ef4444", "red-600": "#dc2626",
  "blue-500": "#3b82f6", "blue-600": "#2563eb",
  "green-500": "#22c55e", "green-600": "#16a34a",
  "yellow-500": "#eab308",
  "purple-500": "#a855f7", "purple-600": "#9333ea",
  "pink-500": "#ec4899",
  "indigo-500": "#6366f1", "indigo-600": "#4f46e5",
}

// ---- Auto-add responsive styles to converted nodes ----

export function addDefaultResponsiveStyles(nodes: Record<string, EditorNode>) {
  for (const node of Object.values(nodes)) {
    const s = node.styles
    if (!s) continue

    // Grids with 2+ columns → stack on mobile
    if (s.display === "grid" && s.gridTemplateColumns) {
      const cols = (s.gridTemplateColumns.match(/1fr/g) || []).length
      if (cols >= 2) {
        node.responsiveStyles = {
          ...node.responsiveStyles,
          mobile: {
            ...node.responsiveStyles?.mobile,
            gridTemplateColumns: "1fr",
          },
        }
        if (cols >= 3) {
          node.responsiveStyles = {
            ...node.responsiveStyles,
            tablet: {
              ...node.responsiveStyles?.tablet,
              gridTemplateColumns: "1fr 1fr",
            },
          }
        }
      }
    }

    // Side-by-side flex (row with children) → stack on mobile
    if (
      (s.display === "flex" || s.display === "inline-flex") &&
      (!s.flexDirection || s.flexDirection === "row") &&
      node.children.length >= 2
    ) {
      node.responsiveStyles = {
        ...node.responsiveStyles,
        mobile: {
          ...node.responsiveStyles?.mobile,
          flexDirection: "column",
        },
      }
    }

    // Large headings → scale down on mobile
    if (node.type === "heading" && s.fontSize) {
      const px = parseFloat(s.fontSize)
      if (px >= 36) {
        node.responsiveStyles = {
          ...node.responsiveStyles,
          mobile: {
            ...node.responsiveStyles?.mobile,
            fontSize: `${Math.round(px * 0.65)}px`,
          },
          tablet: {
            ...node.responsiveStyles?.tablet,
            fontSize: `${Math.round(px * 0.8)}px`,
          },
        }
      }
    }

    // Sections with large padding → reduce on mobile
    if (node.type === "section") {
      const pt = parseFloat(s.paddingTop || "0")
      const pb = parseFloat(s.paddingBottom || "0")
      if (pt >= 60 || pb >= 60) {
        node.responsiveStyles = {
          ...node.responsiveStyles,
          mobile: {
            ...node.responsiveStyles?.mobile,
            paddingTop: `${Math.round(Math.min(pt, 48))}px`,
            paddingBottom: `${Math.round(Math.min(pb, 48))}px`,
          },
        }
      }
    }
  }
}

class HtmlConverter {
  nodes: Record<string, EditorNode> = {}
  rootNodeIds: string[] = []
  skippedTags: string[] = []

  convert(html: string): ConvertResult {
    idCounter = 0

    // Parse HTML into DOM tree
    const dom = parseDocument(html)

    // Process all child nodes
    const childIds = this.processChildren(dom.children as Element[], null)

    // If no sections were created, wrap everything in section > container
    if (childIds.length > 0) {
      const hasSections = childIds.some((id) => this.nodes[id]?.type === "section")
      if (!hasSections) {
        // Wrap all children in a section > container
        const sectionId = uid()
        const containerId = uid()

        this.nodes[containerId] = {
          id: containerId,
          type: "container",
          parentId: sectionId,
          children: childIds,
          props: {},
          styles: {
            maxWidth: "1280px",
            width: "100%",
            paddingLeft: "24px",
            paddingRight: "24px",
          },
        }

        // Re-parent children
        for (const cid of childIds) {
          if (this.nodes[cid]) {
            this.nodes[cid].parentId = containerId
          }
        }

        this.nodes[sectionId] = {
          id: sectionId,
          type: "section",
          parentId: null,
          children: [containerId],
          props: {},
          styles: {
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            paddingTop: "80px",
            paddingBottom: "80px",
          },
        }

        this.rootNodeIds = [sectionId]
      } else {
        this.rootNodeIds = childIds.filter((id) => this.nodes[id]?.type === "section")
        // For non-section root elements, wrap in sections
        for (const id of childIds) {
          const node = this.nodes[id]
          if (node && node.type !== "section") {
            const sectionId = uid()
            const containerId = uid()

            this.nodes[containerId] = {
              id: containerId,
              type: "container",
              parentId: sectionId,
              children: [id],
              props: {},
              styles: { maxWidth: "1280px", width: "100%" },
            }
            node.parentId = containerId

            this.nodes[sectionId] = {
              id: sectionId,
              type: "section",
              parentId: null,
              children: [containerId],
              props: {},
              styles: {
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                paddingTop: "40px",
                paddingBottom: "40px",
              },
            }

            this.rootNodeIds.push(sectionId)
          }
        }
      }
    }

    return {
      nodes: this.nodes,
      rootNodeIds: this.rootNodeIds,
      stats: {
        totalElements: Object.keys(this.nodes).length,
        sections: this.rootNodeIds.length,
        skippedTags: [...new Set(this.skippedTags)],
      },
    }
  }

  processChildren(children: ChildNode[], parentId: string | null): string[] {
    const ids: string[] = []

    for (const child of children) {
      if (child.type === "text") {
        const text = (child as Text).data?.trim()
        if (text && parentId) {
          // Add as text node only if parent exists (don't create root text nodes)
          const id = uid()
          this.nodes[id] = {
            id,
            type: "text",
            parentId,
            children: [],
            props: { text },
            styles: {},
          }
          ids.push(id)
        }
        continue
      }

      if (child.type !== "tag" && child.type !== "script" && child.type !== "style") continue

      const elem = child as Element
      const tag = elem.name?.toLowerCase()

      if (!tag) continue

      // SVG → convert to code-embed with preserved markup
      if (tag === "svg") {
        const svgMarkup = serializeElement(elem)
        if (svgMarkup && parentId) {
          const id = uid()
          this.nodes[id] = {
            id,
            type: "code-embed",
            parentId,
            children: [],
            props: { code: svgMarkup, language: "html" },
            styles: {},
          }
          ids.push(id)
        }
        continue
      }

      // Table → convert to code-embed to preserve structure
      if (tag === TABLE_TAG) {
        const tableMarkup = serializeElement(elem)
        if (tableMarkup && parentId) {
          const id = uid()
          this.nodes[id] = {
            id,
            type: "code-embed",
            parentId,
            children: [],
            props: { code: tableMarkup, language: "html" },
            styles: { width: "100%", overflow: "auto" },
          }
          ids.push(id)
        }
        continue
      }

      // Skip entirely
      if (SKIP_TAGS.has(tag)) {
        if (!this.skippedTags.includes(tag)) this.skippedTags.push(tag)
        continue
      }

      // Passthrough: process children but don't create a node for this tag
      if (PASSTHROUGH_TAGS.has(tag)) {
        const childIds = this.processChildren(elem.children as Element[], parentId)
        ids.push(...childIds)
        continue
      }

      // Handle input/select/textarea inside forms (skip — handled by form processor)
      if (["input", "select", "textarea"].includes(tag)) continue

      const nodeType = TAG_MAP[tag]
      if (!nodeType) {
        // Unknown tag — treat as container and process children
        if (elem.children && elem.children.length > 0) {
          const childIds = this.processChildren(elem.children as Element[], parentId)
          ids.push(...childIds)
        }
        continue
      }

      const nodeId = this.processElement(elem, tag, nodeType, parentId)
      if (nodeId) ids.push(nodeId)
    }

    return ids
  }

  processElement(elem: Element, tag: string, nodeType: NodeType, parentId: string | null): string | null {
    const id = uid()
    const attribs = elem.attribs || {}

    // Extract styles
    const styles = this.extractStyles(attribs)

    // Extract props
    const props = this.extractProps(elem, tag, nodeType, attribs)

    // Detect flex/grid from styles
    let finalType = nodeType
    if (nodeType === "container") {
      if (styles.display === "flex" || styles.display === "inline-flex") {
        finalType = "flex"
      } else if (styles.display === "grid") {
        finalType = "grid"
      }
    }

    // For sections, ensure proper defaults
    if (finalType === "section") {
      if (!styles.display) styles.display = "flex"
      if (!styles.flexDirection) styles.flexDirection = "column"
      if (!styles.alignItems) styles.alignItems = "center"
    }

    // Transfer image dimensions from props to styles
    if (finalType === "image") {
      if (props._width && !styles.width) styles.width = props._width as string
      if (props._height && !styles.height) styles.height = props._height as string
      delete props._width
      delete props._height
    }

    // Create node
    const node: EditorNode = {
      id,
      type: finalType,
      parentId,
      children: [],
      props,
      styles,
    }

    // Add label based on tag/class/id
    const label = this.inferLabel(elem, tag, finalType)
    if (label) node.label = label

    this.nodes[id] = node

    // Process children for container types
    const isContainer = ["section", "container", "flex", "grid", "columns", "link-block"].includes(finalType)

    if (isContainer && elem.children) {
      const childIds = this.processChildren(elem.children as Element[], id)
      node.children = childIds
    } else if (finalType === "form") {
      // Extract form fields from children
      const fields = this.extractFormFields(elem)
      if (fields.length > 0) {
        node.props.formFields = fields
      }
    }

    // Link-block: if it has only text content (no element children), convert to button
    if (finalType === "link-block") {
      const textContent = this.getTextContent(elem).trim()
      if (node.children.length === 0 && textContent) {
        node.type = "button"
        node.props.text = textContent
        node.props.variant = "primary"
      }
    }

    return id
  }

  extractStyles(attribs: Record<string, string>): NodeStyles {
    const styles: NodeStyles = {}

    // 1. Parse inline style attribute
    if (attribs.style) {
      const declarations = attribs.style.split(";")
      for (const decl of declarations) {
        const [prop, ...valueParts] = decl.split(":")
        if (!prop || valueParts.length === 0) continue

        const cssProp = prop.trim().toLowerCase()
        const value = valueParts.join(":").trim()
        const camelKey = STYLE_PROP_MAP[cssProp]

        if (camelKey) {
          // Handle special numeric properties
          if (camelKey === "opacity" || camelKey === "zIndex" || camelKey === "flexGrow" || camelKey === "flexShrink") {
            const num = parseFloat(value)
            if (!isNaN(num)) (styles as Record<string, unknown>)[camelKey] = num
          } else {
            (styles as Record<string, unknown>)[camelKey] = value
          }
        }

        // Handle shorthand properties
        if (cssProp === "margin") {
          this.parseSpacingShorthand(value, "margin", styles)
        } else if (cssProp === "padding") {
          this.parseSpacingShorthand(value, "padding", styles)
        } else if (cssProp === "border-radius" && !camelKey) {
          styles.borderRadius = value
        } else if ((cssProp === "background" || cssProp === "background-image") && value.includes("gradient")) {
          styles.backgroundGradient = value
        } else if (cssProp === "background-image" && value.includes("url(")) {
          // Extract background image URL
          const urlMatch = value.match(/url\(['"]?(.+?)['"]?\)/)
          if (urlMatch) {
            styles.backgroundImage = value
            if (!styles.backgroundSize) styles.backgroundSize = "cover"
            if (!styles.backgroundPosition) styles.backgroundPosition = "center"
          }
        }
      }
    }

    // 2. Parse Tailwind classes
    if (attribs.class) {
      const classes = attribs.class.split(/\s+/)
      for (const cls of classes) {
        // Direct mapping
        if (TAILWIND_MAP[cls]) {
          Object.assign(styles, TAILWIND_MAP[cls])
          continue
        }

        // Gap: gap-{n}
        const gapMatch = cls.match(/^gap-(\[.+?\]|[\w.]+)$/)
        if (gapMatch) {
          styles.gap = this.resolveTwValue(gapMatch[1])
          continue
        }

        // Padding: p-{n}, px-{n}, py-{n}, pt-{n}, etc.
        const padMatch = cls.match(/^(p|px|py|pt|pr|pb|pl)-(\[.+?\]|[\w.]+)$/)
        if (padMatch) {
          const val = this.resolveTwValue(padMatch[2])
          if (padMatch[1] === "p") {
            styles.paddingTop = val; styles.paddingRight = val
            styles.paddingBottom = val; styles.paddingLeft = val
          } else if (padMatch[1] === "px") {
            styles.paddingLeft = val; styles.paddingRight = val
          } else if (padMatch[1] === "py") {
            styles.paddingTop = val; styles.paddingBottom = val
          } else if (padMatch[1] === "pt") styles.paddingTop = val
          else if (padMatch[1] === "pr") styles.paddingRight = val
          else if (padMatch[1] === "pb") styles.paddingBottom = val
          else if (padMatch[1] === "pl") styles.paddingLeft = val
          continue
        }

        // Margin: m-{n}, mx-{n}, etc.
        const marMatch = cls.match(/^(m|mx|my|mt|mr|mb|ml)-(\[.+?\]|[\w.]+)$/)
        if (marMatch) {
          const val = this.resolveTwValue(marMatch[2])
          if (marMatch[1] === "m") {
            styles.marginTop = val; styles.marginRight = val
            styles.marginBottom = val; styles.marginLeft = val
          } else if (marMatch[1] === "mx") {
            styles.marginLeft = val; styles.marginRight = val
          } else if (marMatch[1] === "my") {
            styles.marginTop = val; styles.marginBottom = val
          } else if (marMatch[1] === "mt") styles.marginTop = val
          else if (marMatch[1] === "mr") styles.marginRight = val
          else if (marMatch[1] === "mb") styles.marginBottom = val
          else if (marMatch[1] === "ml") styles.marginLeft = val
          continue
        }

        // Width: w-{n}
        const wMatch = cls.match(/^w-(\[.+?\]|[\w.]+)$/)
        if (wMatch && !TAILWIND_MAP[cls]) {
          const val = this.resolveTwValue(wMatch[1])
          if (val) styles.width = val
          continue
        }

        // Height: h-{n}
        const hMatch = cls.match(/^h-(\[.+?\]|[\w.]+)$/)
        if (hMatch && !TAILWIND_MAP[cls]) {
          const val = this.resolveTwValue(hMatch[1])
          if (val) styles.height = val
          continue
        }

        // Max-width: max-w-{n}
        const maxWMatch = cls.match(/^max-w-(\[.+?\]|[\w.]+)$/)
        if (maxWMatch) {
          const mwMap: Record<string, string> = {
            "xs": "320px", "sm": "384px", "md": "448px", "lg": "512px",
            "xl": "576px", "2xl": "672px", "3xl": "768px", "4xl": "896px",
            "5xl": "1024px", "6xl": "1152px", "7xl": "1280px",
            "full": "100%", "none": "none", "screen": "100vw",
          }
          const v = maxWMatch[1]
          styles.maxWidth = mwMap[v] || this.resolveTwValue(v)
          continue
        }

        // Font size: text-{size}
        const textSizeMatch = cls.match(/^text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl|\[.+?\])$/)
        if (textSizeMatch) {
          const size = textSizeMatch[1]
          if (size.startsWith("[")) {
            styles.fontSize = size.slice(1, -1)
          } else {
            styles.fontSize = TW_FONT_SIZES[size] || size
          }
          continue
        }

        // Text color: text-{color}
        const textColorMatch = cls.match(/^text-(\w+-\d+|\w+)$/)
        if (textColorMatch && TW_COLORS[textColorMatch[1]]) {
          styles.color = TW_COLORS[textColorMatch[1]]
          continue
        }

        // Background color: bg-{color}
        const bgMatch = cls.match(/^bg-(\w+-\d+|\w+)$/)
        if (bgMatch && TW_COLORS[bgMatch[1]]) {
          styles.backgroundColor = TW_COLORS[bgMatch[1]]
          continue
        }

        // Border radius: rounded-{size}
        const roundedMatch = cls.match(/^rounded(-(\w+))?$/)
        if (roundedMatch) {
          const r = roundedMatch[2] || ""
          styles.borderRadius = TW_RADIUS[r] || "4px"
          continue
        }

        // Border width: border, border-{n}
        if (cls === "border") {
          styles.borderWidth = "1px"
          styles.borderStyle = "solid"
          continue
        }
        const borderWMatch = cls.match(/^border-(\d+)$/)
        if (borderWMatch) {
          styles.borderWidth = `${borderWMatch[1]}px`
          styles.borderStyle = "solid"
          continue
        }

        // Grid cols: grid-cols-{n}
        const gridColsMatch = cls.match(/^grid-cols-(\d+)$/)
        if (gridColsMatch) {
          styles.gridTemplateColumns = `repeat(${gridColsMatch[1]}, 1fr)`
          continue
        }

        // Opacity
        const opacityMatch = cls.match(/^opacity-(\d+)$/)
        if (opacityMatch) {
          styles.opacity = parseInt(opacityMatch[1]) / 100
          continue
        }

        // Arbitrary values: class-[value]
        const arbMatch = cls.match(/^(\w[\w-]*)-\[(.+)\]$/)
        if (arbMatch) {
          const prefix = arbMatch[1]
          const val = arbMatch[2]
          if (prefix === "w") styles.width = val
          else if (prefix === "h") styles.height = val
          else if (prefix === "max-w") styles.maxWidth = val
          else if (prefix === "min-h") styles.minHeight = val
          else if (prefix === "gap") styles.gap = val
          else if (prefix === "text") styles.fontSize = val
          else if (prefix === "leading") styles.lineHeight = val
          else if (prefix === "tracking") styles.letterSpacing = val
        }
      }
    }

    // Post-process: strip browser-default values that add noise
    this.stripDefaultStyles(styles)

    return styles
  }

  /** Remove computed style values that are just browser defaults */
  stripDefaultStyles(styles: NodeStyles) {
    // Trivial display values for common elements
    if (styles.display === "block") delete styles.display
    if ((styles.display as string) === "inline") delete styles.display

    // Position
    if (styles.position === "static") delete styles.position

    // Overflow
    if (styles.overflow === "visible") delete styles.overflow

    // Opacity = 1 is default
    if (styles.opacity === 1 || (styles.opacity as unknown) === "1") delete styles.opacity

    // Font weight 400 is default for most text
    if (styles.fontWeight === "400" || styles.fontWeight === "normal") delete styles.fontWeight

    // Transparent backgrounds
    if (styles.backgroundColor === "rgba(0, 0, 0, 0)" || styles.backgroundColor === "transparent") {
      delete styles.backgroundColor
    }

    // Zero margins/paddings
    const zeroValues = new Set(["0px", "0", "0em", "0rem"])
    for (const prop of ["marginTop", "marginRight", "marginBottom", "marginLeft",
                         "paddingTop", "paddingRight", "paddingBottom", "paddingLeft"] as const) {
      if (styles[prop] && zeroValues.has(styles[prop] as string)) {
        delete (styles as Record<string, unknown>)[prop]
      }
    }

    // Default border values
    if (styles.borderWidth === "0px" || styles.borderWidth === "0") delete styles.borderWidth
    if (styles.borderStyle === "none") delete styles.borderStyle
    if (!styles.borderWidth && !styles.borderStyle) delete styles.borderColor

    // Default none values
    if (styles.boxShadow === "none") delete styles.boxShadow
    if (styles.transform === "none") delete styles.transform
    if (styles.backgroundImage === "none") delete styles.backgroundImage
    if (styles.textDecoration === "none") delete styles.textDecoration
    if (styles.textTransform === "none") delete styles.textTransform
    if (styles.filter === "none") delete styles.filter

    // "normal" defaults
    if (styles.letterSpacing === "normal") delete styles.letterSpacing
    if (styles.lineHeight === "normal") delete styles.lineHeight
    if (styles.whiteSpace === "normal") delete styles.whiteSpace

    // Remove auto values
    if (styles.width === "auto") delete styles.width
    if (styles.height === "auto") delete styles.height
    if (styles.maxWidth === "none") delete styles.maxWidth
    if (styles.minHeight === "0px") delete styles.minHeight

    // Remove default cursor
    if (styles.cursor === "auto" || styles.cursor === "default") delete styles.cursor
  }

  extractProps(elem: Element, tag: string, nodeType: NodeType, attribs: Record<string, string>): NodeProps {
    const props: NodeProps = {}

    switch (nodeType) {
      case "heading": {
        props.level = tag as "h1" | "h2" | "h3" | "h4" | "h5" | "h6"
        props.text = this.getTextContent(elem)
        break
      }
      case "text": {
        props.text = this.getTextContent(elem)
        break
      }
      case "image": {
        props.src = attribs.src || attribs["data-src"] || ""
        props.alt = attribs.alt || ""
        props.objectFit = "cover"
        // Preserve image dimensions from HTML attributes
        if (attribs.width) props._width = attribs.width.includes("px") ? attribs.width : `${attribs.width}px`
        if (attribs.height) props._height = attribs.height.includes("px") ? attribs.height : `${attribs.height}px`
        break
      }
      case "button": {
        props.text = this.getTextContent(elem) || "Click me"
        props.variant = "primary"
        if (attribs.href) props.href = attribs.href
        break
      }
      case "link-block": {
        if (attribs.href) props.href = attribs.href
        if (attribs.target) props.target = attribs.target as "_self" | "_blank"
        break
      }
      case "video": {
        if (tag === "iframe") {
          const src = attribs.src || ""
          if (src.includes("youtube")) {
            props.videoType = "youtube"
            props.videoUrl = src
          } else if (src.includes("vimeo")) {
            props.videoType = "vimeo"
            props.videoUrl = src
          } else {
            props.videoType = "html5"
            props.videoUrl = src
          }
        } else {
          props.videoType = "html5"
          props.videoUrl = attribs.src || ""
        }
        break
      }
      case "divider": {
        props.dividerStyle = "solid"
        break
      }
      case "form": {
        props.submitText = "Submit"
        props.successMessage = "Thank you!"
        props.formLayout = "stacked"
        break
      }
    }

    return props
  }

  extractFormFields(elem: Element): FormField[] {
    const fields: FormField[] = []
    this.walkFormElements(elem, fields)
    return fields
  }

  walkFormElements(elem: Element, fields: FormField[]) {
    if (!elem.children) return

    for (const child of elem.children) {
      if (child.type !== "tag") continue
      const el = child as Element
      const tag = el.name?.toLowerCase()

      if (tag === "input") {
        const type = el.attribs?.type?.toLowerCase() || "text"
        if (["submit", "hidden", "reset", "button", "file", "image"].includes(type)) continue

        const fieldType = this.mapInputType(type)
        fields.push({
          id: uid(),
          type: fieldType,
          label: el.attribs?.placeholder || el.attribs?.name || type,
          placeholder: el.attribs?.placeholder || "",
          required: el.attribs?.required !== undefined,
        })
      } else if (tag === "textarea") {
        fields.push({
          id: uid(),
          type: "textarea",
          label: el.attribs?.placeholder || "Message",
          placeholder: el.attribs?.placeholder || "",
          required: el.attribs?.required !== undefined,
        })
      } else if (tag === "select") {
        const options: string[] = []
        for (const opt of el.children || []) {
          if ((opt as Element).name === "option") {
            options.push(this.getTextContent(opt as Element))
          }
        }
        fields.push({
          id: uid(),
          type: "select",
          label: el.attribs?.name || "Select",
          placeholder: "",
          required: el.attribs?.required !== undefined,
          options,
        })
      } else {
        // Recurse into other elements to find nested inputs
        this.walkFormElements(el, fields)
      }
    }
  }

  mapInputType(type: string): FormField["type"] {
    switch (type) {
      case "email": return "email"
      case "tel": return "tel"
      case "number": return "number"
      case "checkbox": return "checkbox"
      default: return "text"
    }
  }

  getTextContent(elem: Element | ChildNode): string {
    let text = ""

    if ("data" in elem && elem.type === "text") {
      return (elem as Text).data || ""
    }

    if ("children" in elem) {
      for (const child of (elem as Element).children || []) {
        if (child.type === "text") {
          text += (child as Text).data || ""
        } else if (child.type === "tag") {
          const tag = (child as Element).name?.toLowerCase()
          // Include inline elements' text
          if (["span", "strong", "em", "b", "i", "u", "a", "small", "mark", "code"].includes(tag || "")) {
            text += this.getTextContent(child as Element)
          }
        }
      }
    }

    return text.replace(/\s+/g, " ").trim()
  }

  inferLabel(elem: Element, tag: string, nodeType: NodeType): string | undefined {
    const attribs = elem.attribs || {}

    // Use id or aria-label
    if (attribs.id) return attribs.id
    if (attribs["aria-label"]) return attribs["aria-label"]

    // Use first meaningful class
    if (attribs.class) {
      const classes = attribs.class.split(/\s+/)
      const meaningful = classes.find((c) =>
        !c.match(/^(flex|grid|block|hidden|relative|absolute|w-|h-|p-|m-|text-|bg-|border|rounded|overflow|items-|justify-)/)
      )
      if (meaningful) return meaningful
    }

    return undefined
  }

  parseSpacingShorthand(value: string, prefix: "margin" | "padding", styles: NodeStyles) {
    const parts = value.trim().split(/\s+/)
    const p = prefix

    if (parts.length === 1) {
      (styles as Record<string, unknown>)[`${p}Top`] = parts[0];
      (styles as Record<string, unknown>)[`${p}Right`] = parts[0];
      (styles as Record<string, unknown>)[`${p}Bottom`] = parts[0];
      (styles as Record<string, unknown>)[`${p}Left`] = parts[0]
    } else if (parts.length === 2) {
      (styles as Record<string, unknown>)[`${p}Top`] = parts[0];
      (styles as Record<string, unknown>)[`${p}Bottom`] = parts[0];
      (styles as Record<string, unknown>)[`${p}Right`] = parts[1];
      (styles as Record<string, unknown>)[`${p}Left`] = parts[1]
    } else if (parts.length === 3) {
      (styles as Record<string, unknown>)[`${p}Top`] = parts[0];
      (styles as Record<string, unknown>)[`${p}Right`] = parts[1];
      (styles as Record<string, unknown>)[`${p}Left`] = parts[1];
      (styles as Record<string, unknown>)[`${p}Bottom`] = parts[2]
    } else if (parts.length >= 4) {
      (styles as Record<string, unknown>)[`${p}Top`] = parts[0];
      (styles as Record<string, unknown>)[`${p}Right`] = parts[1];
      (styles as Record<string, unknown>)[`${p}Bottom`] = parts[2];
      (styles as Record<string, unknown>)[`${p}Left`] = parts[3]
    }
  }

  resolveTwValue(val: string): string {
    // Arbitrary: [32px]
    if (val.startsWith("[") && val.endsWith("]")) {
      return val.slice(1, -1)
    }
    return TW_SPACING[val] || `${parseFloat(val) * 4}px`
  }
}

// ---- Preview / Statistics Helpers ----

export interface ImportPreview {
  totalElements: number
  byType: Record<string, number>
}

/** Get a preview of what will be imported (counts by type) */
export function getImportPreview(result: ConvertResult): ImportPreview {
  const byType: Record<string, number> = {}
  let total = 0

  for (const node of Object.values(result.nodes)) {
    byType[node.type] = (byType[node.type] || 0) + 1
    total++
  }

  return { totalElements: total, byType }
}

/** Human-readable label for a node type */
export function nodeTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    section: "section",
    container: "container",
    flex: "flex layout",
    grid: "grid layout",
    columns: "columns",
    heading: "heading",
    text: "text block",
    image: "image",
    button: "button",
    icon: "icon",
    video: "video",
    divider: "divider",
    spacer: "spacer",
    "link-block": "link block",
    form: "form",
    "code-embed": "code embed",
    marquee: "marquee",
  }
  return labels[type] || type
}
