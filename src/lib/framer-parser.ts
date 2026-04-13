/**
 * Framer-specific HTML parser
 * Detects data-framer-* attributes and maps them to Kitab EditorNode types.
 * Uses htmlparser2 (works server-side) instead of DOMParser (browser-only).
 */

import { parseDocument } from "htmlparser2"
import type { Element, Text, ChildNode } from "domhandler"
import type { EditorNode, NodeType, NodeStyles } from "@/types/editor-nodes"
import type { ConvertResult } from "@/lib/html-to-nodes"

// Check if a URL is likely a Framer site
export function isFramerUrl(url: string): boolean {
  return /\.framer\.(website|app|wiki)/.test(url) || /framer\.site/.test(url)
}

// Detect if HTML has Framer-specific markers
export function hasFramerMarkers(html: string): boolean {
  return (
    html.includes("data-framer") ||
    html.includes("__framer-") ||
    html.includes("framer-page") ||
    html.includes("framerInternalRepresentationType")
  )
}

let nodeIdCounter = 0
function genId(): string {
  return `frm_${(nodeIdCounter++).toString(36)}_${Math.random().toString(36).slice(2, 6)}`
}

// ---- Style parsing ----

const CSS_PROP_MAP: Record<string, string> = {
  "background-color": "backgroundColor",
  "color": "color",
  "width": "width",
  "height": "height",
  "min-height": "minHeight",
  "max-width": "maxWidth",
  "padding": "padding",
  "padding-top": "paddingTop",
  "padding-bottom": "paddingBottom",
  "padding-left": "paddingLeft",
  "padding-right": "paddingRight",
  "margin": "margin",
  "margin-top": "marginTop",
  "margin-bottom": "marginBottom",
  "margin-left": "marginLeft",
  "margin-right": "marginRight",
  "border-radius": "borderRadius",
  "font-size": "fontSize",
  "font-weight": "fontWeight",
  "font-family": "fontFamily",
  "line-height": "lineHeight",
  "letter-spacing": "letterSpacing",
  "text-align": "textAlign",
  "text-transform": "textTransform",
  "gap": "gap",
  "display": "display",
  "flex-direction": "flexDirection",
  "justify-content": "justifyContent",
  "align-items": "alignItems",
  "opacity": "opacity",
  "overflow": "overflow",
  "position": "position",
  "top": "top",
  "left": "left",
  "right": "right",
  "bottom": "bottom",
  "z-index": "zIndex",
  "background-image": "backgroundImage",
  "background-size": "backgroundSize",
  "background-position": "backgroundPosition",
  "box-shadow": "boxShadow",
  "aspect-ratio": "aspectRatio",
  "object-fit": "objectFit",
  "grid-template-columns": "gridTemplateColumns",
  "flex-wrap": "flexWrap",
}

function parseInlineStyle(style: string): NodeStyles {
  const styles: NodeStyles = {}
  if (!style) return styles

  const pairs = style.split(";").map((s) => s.trim()).filter(Boolean)
  for (const pair of pairs) {
    const colonIdx = pair.indexOf(":")
    if (colonIdx === -1) continue
    const key = pair.slice(0, colonIdx).trim().toLowerCase()
    const value = pair.slice(colonIdx + 1).trim()

    // Handle gradient backgrounds specially
    if (key === "background" && value.includes("gradient")) {
      styles.backgroundGradient = value
      continue
    }
    if (key === "background" && value.includes("url(")) {
      const urlMatch = value.match(/url\(['"]?(.+?)['"]?\)/)
      if (urlMatch) styles.backgroundImage = urlMatch[1]
      continue
    }

    const camelKey = CSS_PROP_MAP[key]
    if (camelKey) {
      if (camelKey === "opacity" || camelKey === "zIndex") {
        const num = parseFloat(value)
        if (!isNaN(num)) (styles as Record<string, unknown>)[camelKey] = num
      } else {
        (styles as Record<string, unknown>)[camelKey] = value
      }
    }

    // Shorthand padding/margin
    if (key === "padding" || key === "margin") {
      const parts = value.trim().split(/\s+/)
      const prefix = key === "padding" ? "padding" : "margin"
      if (parts.length === 1) {
        (styles as Record<string, string>)[`${prefix}Top`] = parts[0];
        (styles as Record<string, string>)[`${prefix}Right`] = parts[0];
        (styles as Record<string, string>)[`${prefix}Bottom`] = parts[0];
        (styles as Record<string, string>)[`${prefix}Left`] = parts[0]
      } else if (parts.length === 2) {
        (styles as Record<string, string>)[`${prefix}Top`] = parts[0];
        (styles as Record<string, string>)[`${prefix}Bottom`] = parts[0];
        (styles as Record<string, string>)[`${prefix}Right`] = parts[1];
        (styles as Record<string, string>)[`${prefix}Left`] = parts[1]
      } else if (parts.length === 4) {
        (styles as Record<string, string>)[`${prefix}Top`] = parts[0];
        (styles as Record<string, string>)[`${prefix}Right`] = parts[1];
        (styles as Record<string, string>)[`${prefix}Bottom`] = parts[2];
        (styles as Record<string, string>)[`${prefix}Left`] = parts[3]
      }
    }
  }
  return styles
}

// ---- Node type detection ----

const SKIP_TAGS = new Set([
  "script", "style", "link", "meta", "head", "title", "noscript",
  "br", "wbr", "template", "slot",
])

const PASSTHROUGH_TAGS = new Set([
  "html", "body", "ul", "ol", "figure", "figcaption",
  "strong", "em", "b", "i", "u", "s", "small", "mark",
  "code", "pre", "kbd",
])

function detectNodeType(elem: Element, attribs: Record<string, string>): NodeType {
  const tag = elem.name?.toLowerCase() || ""
  const framerType = attribs["data-framer-component-type"] || ""
  const framerName = (attribs["data-framer-name"] || "").toLowerCase()
  const style = attribs.style || ""

  // Framer-specific detection
  if (framerType === "Text" || framerType === "RichText") {
    return /^h[1-6]$/.test(tag) ? "heading" : "text"
  }
  if (framerType === "SVG" || framerType === "Icon") return "icon"
  if (framerType === "Image") return "image"
  if (framerType === "Video") return "video"
  if (framerType === "Link" || framerType === "LinkTo") return "link-block"
  if (framerType === "Stack" || framerType === "Scroll") return "flex"
  if (framerType === "Navigation" || framerType === "NavBar") return "navbar"

  // Framer-name based detection
  if (framerName.includes("section") || framerName.includes("hero") || framerName.includes("footer") || framerName.includes("header")) return "section"
  if (framerName.includes("nav")) return "navbar"

  // Generic tag detection
  if (tag === "section" || tag === "header" || tag === "footer" || tag === "main") return "section"
  if (tag === "nav") return "navbar"
  if (/^h[1-6]$/.test(tag)) return "heading"
  if (tag === "p" || tag === "span" || tag === "label") return "text"
  if (tag === "img" || tag === "picture") return "image"
  if (tag === "video") return "video"
  if (tag === "a") return "link-block"
  if (tag === "button") return "button"
  if (tag === "hr") return "divider"
  if (tag === "form") return "form"
  if (tag === "svg") return "code-embed"

  // Layout detection via inline style
  if (style.includes("display:grid") || style.includes("display: grid")) return "grid"
  if (style.includes("display:flex") || style.includes("display: flex")) return "flex"

  // Check if element has children or just text
  const hasChildElements = elem.children?.some((c) => c.type === "tag")
  if (hasChildElements) return "container"

  // Leaf node with text
  const textContent = getTextContent(elem)
  if (textContent) return "text"

  return "container"
}

// ---- Text extraction ----

function getTextContent(elem: Element | ChildNode): string {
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
        if (["span", "strong", "em", "b", "i", "u", "a", "small", "mark", "code", "p"].includes(tag || "")) {
          text += getTextContent(child as Element)
        }
      }
    }
  }

  return text.replace(/\s+/g, " ").trim()
}

// ---- SVG serialization ----

function serializeSvg(elem: Element): string {
  let html = `<${elem.name}`
  const attribs = elem.attribs || {}
  for (const [key, val] of Object.entries(attribs)) {
    html += ` ${key}="${val}"`
  }
  html += ">"

  for (const child of elem.children || []) {
    if (child.type === "text") {
      html += (child as Text).data || ""
    } else if (child.type === "tag") {
      html += serializeSvg(child as Element)
    }
  }

  html += `</${elem.name}>`
  return html
}

// ---- Main parser ----

class FramerConverter {
  nodes: Record<string, EditorNode> = {}
  rootNodeIds: string[] = []
  skippedTags: string[] = []

  convert(html: string): ConvertResult {
    nodeIdCounter = 0
    const dom = parseDocument(html)

    // Find main content: look for framer-page marker or body/main
    const mainContent = this.findMainContent(dom.children as Element[])
    const childIds = this.processChildren(mainContent, null)

    // Ensure all root elements are sections
    if (childIds.length > 0) {
      const hasSections = childIds.some((id) => this.nodes[id]?.type === "section")
      if (!hasSections) {
        // Wrap all in a section > container
        const sectionId = genId()
        const containerId = genId()

        this.nodes[containerId] = {
          id: containerId, type: "container", parentId: sectionId,
          children: childIds, props: {},
          styles: { maxWidth: "1280px", width: "100%", display: "flex", flexDirection: "column", gap: "24px" },
        }
        for (const cid of childIds) {
          if (this.nodes[cid]) this.nodes[cid].parentId = containerId
        }

        this.nodes[sectionId] = {
          id: sectionId, type: "section", parentId: null,
          children: [containerId], props: {},
          styles: { display: "flex", flexDirection: "column", alignItems: "center", paddingTop: "80px", paddingBottom: "80px", width: "100%" },
        }
        this.rootNodeIds = [sectionId]
      } else {
        // Some are sections, wrap non-sections
        for (const id of childIds) {
          const node = this.nodes[id]
          if (node?.type === "section") {
            this.rootNodeIds.push(id)
          } else if (node) {
            const sectionId = genId()
            const containerId = genId()

            this.nodes[containerId] = {
              id: containerId, type: "container", parentId: sectionId,
              children: [id], props: {},
              styles: { maxWidth: "1280px", width: "100%" },
            }
            node.parentId = containerId

            this.nodes[sectionId] = {
              id: sectionId, type: "section", parentId: null,
              children: [containerId], props: {},
              styles: { display: "flex", flexDirection: "column", alignItems: "center", paddingTop: "40px", paddingBottom: "40px", width: "100%" },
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

  findMainContent(children: ChildNode[]): ChildNode[] {
    // Look for data-framer-page or body/main
    for (const child of children) {
      if (child.type !== "tag") continue
      const elem = child as Element
      const attribs = elem.attribs || {}

      if (attribs["data-framer-page"] !== undefined) {
        return elem.children || []
      }

      if (elem.name === "body" || elem.name === "main") {
        // Check if body has a framer-page child
        const framerPage = this.findFramerPage(elem.children as Element[])
        if (framerPage) return framerPage
        return elem.children || []
      }

      if (elem.name === "html") {
        return this.findMainContent(elem.children as Element[])
      }
    }
    return children
  }

  findFramerPage(children: ChildNode[]): ChildNode[] | null {
    for (const child of children) {
      if (child.type !== "tag") continue
      const elem = child as Element
      if (elem.attribs?.["data-framer-page"] !== undefined) {
        return elem.children || []
      }
      // Recurse one level
      const found = this.findFramerPage(elem.children as Element[])
      if (found) return found
    }
    return null
  }

  processChildren(children: ChildNode[], parentId: string | null): string[] {
    const ids: string[] = []

    for (const child of children) {
      if (child.type === "text") {
        const text = (child as Text).data?.trim()
        if (text && parentId) {
          const id = genId()
          this.nodes[id] = {
            id, type: "text", parentId, children: [],
            props: { text }, styles: {},
          }
          ids.push(id)
        }
        continue
      }

      if (child.type !== "tag") continue
      const elem = child as Element
      const tag = elem.name?.toLowerCase()
      if (!tag) continue

      // Skip tags
      if (SKIP_TAGS.has(tag)) {
        if (!this.skippedTags.includes(tag)) this.skippedTags.push(tag)
        continue
      }

      // SVGs → code-embed (preserve the SVG markup)
      if (tag === "svg") {
        const id = genId()
        const svgHtml = serializeSvg(elem)
        this.nodes[id] = {
          id, type: "code-embed", parentId, children: [],
          props: { codeContent: svgHtml, codeLanguage: "html" },
          styles: { width: "auto", minHeight: "24px" },
        }
        ids.push(id)
        continue
      }

      // Passthrough tags
      if (PASSTHROUGH_TAGS.has(tag)) {
        const childIds = this.processChildren(elem.children as Element[], parentId)
        ids.push(...childIds)
        continue
      }

      // Skip form inputs
      if (["input", "select", "textarea"].includes(tag)) continue

      const nodeId = this.processElement(elem, parentId)
      if (nodeId) ids.push(nodeId)
    }

    return ids
  }

  processElement(elem: Element, parentId: string | null): string | null {
    const tag = elem.name?.toLowerCase() || ""
    const attribs = elem.attribs || {}
    const style = attribs.style || ""

    // Skip hidden elements
    if (style.includes("display:none") || style.includes("display: none")) return null

    const nodeType = detectNodeType(elem, attribs)
    const id = genId()
    const styles = parseInlineStyle(style)
    const framerName = attribs["data-framer-name"]

    // Build props
    const props: Record<string, unknown> = {}

    switch (nodeType) {
      case "heading": {
        const m = tag.match(/^h(\d)$/)
        props.level = m ? `h${m[1]}` : "h2"
        props.text = getTextContent(elem)
        break
      }
      case "text": {
        props.text = getTextContent(elem)
        break
      }
      case "image": {
        // Look for img tag (might be nested)
        if (tag === "img") {
          props.src = attribs.src || attribs["data-src"] || ""
          props.alt = attribs.alt || ""
          // Preserve dimensions
          if (attribs.width) styles.width = attribs.width.includes("px") ? attribs.width : `${attribs.width}px`
          if (attribs.height) styles.height = attribs.height.includes("px") ? attribs.height : `${attribs.height}px`
        } else {
          // Find nested img
          const img = this.findTag(elem, "img")
          if (img) {
            props.src = img.attribs?.src || img.attribs?.["data-src"] || ""
            props.alt = img.attribs?.alt || ""
            if (img.attribs?.width) styles.width = img.attribs.width.includes("px") ? img.attribs.width : `${img.attribs.width}px`
            if (img.attribs?.height) styles.height = img.attribs.height.includes("px") ? img.attribs.height : `${img.attribs.height}px`
          }
        }
        props.objectFit = "cover"
        break
      }
      case "button": {
        props.text = getTextContent(elem) || "Button"
        props.href = attribs.href || "#"
        props.variant = "primary"
        props.size = "md"
        break
      }
      case "link-block": {
        props.href = attribs.href || "#"
        props.target = attribs.target || "_self"
        break
      }
      case "video": {
        if (tag === "iframe") {
          const src = attribs.src || ""
          if (src.includes("youtube")) { props.videoType = "youtube"; props.videoUrl = src }
          else if (src.includes("vimeo")) { props.videoType = "vimeo"; props.videoUrl = src }
          else { props.videoType = "html5"; props.videoUrl = src }
        } else {
          props.videoType = "html5"
          props.videoUrl = attribs.src || ""
        }
        break
      }
      case "code-embed": {
        // For SVGs and other embeds
        props.codeContent = serializeSvg(elem)
        props.codeLanguage = "html"
        break
      }
      case "divider": {
        props.dividerStyle = "solid"
        break
      }
      default:
        break
    }

    // For sections, ensure proper defaults
    if (nodeType === "section") {
      if (!styles.display) styles.display = "flex"
      if (!styles.flexDirection) styles.flexDirection = "column"
      if (!styles.alignItems) styles.alignItems = "center"
      if (!styles.width) styles.width = "100%"
    }

    // Detect flex/grid from styles
    let finalType = nodeType
    if (nodeType === "container") {
      if (styles.display === "flex" || styles.display === "inline-flex") finalType = "flex"
      else if (styles.display === "grid") finalType = "grid"
    }

    const node: EditorNode = {
      id, type: finalType, parentId,
      children: [], props, styles,
      label: framerName || undefined,
    }

    this.nodes[id] = node

    // Process children for container types
    const isContainer = ["section", "container", "flex", "grid", "columns", "link-block", "navbar"].includes(finalType)

    if (isContainer && elem.children) {
      const childIds = this.processChildren(elem.children as Element[], id)
      node.children = childIds
    }

    // Link-block with only text → convert to button
    if (finalType === "link-block") {
      const textContent = getTextContent(elem)
      if (node.children.length === 0 && textContent) {
        node.type = "button"
        node.props.text = textContent
        node.props.variant = "primary"
      }
    }

    return id
  }

  findTag(elem: Element, tagName: string): Element | null {
    for (const child of elem.children || []) {
      if (child.type === "tag") {
        const el = child as Element
        if (el.name?.toLowerCase() === tagName) return el
        const found = this.findTag(el, tagName)
        if (found) return found
      }
    }
    return null
  }
}

/**
 * Convert Framer HTML to EditorNode tree.
 * Uses htmlparser2 (server-safe) instead of DOMParser.
 */
export function convertFramerHtmlToNodes(html: string): ConvertResult {
  const converter = new FramerConverter()
  return converter.convert(html)
}

// Keep backward compatibility
export function parseFramerHtml(html: string): { isFramerSite: boolean; nodes: Record<string, EditorNode>; rootNodeIds: string[] } {
  const result = convertFramerHtmlToNodes(html)
  return {
    isFramerSite: hasFramerMarkers(html),
    nodes: result.nodes,
    rootNodeIds: result.rootNodeIds,
  }
}
