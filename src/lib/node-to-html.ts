// ============================================================
// Node-to-HTML — Client-side converter for copying element HTML
// Lighter-weight version of the server export system
// ============================================================

import type { EditorNode, NodeStyles } from "@/types/editor-nodes"

export interface NodeToHtmlOptions {
  /** Include inline styles in the output (default: true) */
  includeStyles?: boolean
  /** Pretty-print with indentation (default: true) */
  prettyPrint?: boolean
}

/**
 * Convert a node subtree into a clean HTML string.
 * Recursively renders the node and all its descendants.
 */
export function nodeToHtml(
  nodeId: string,
  nodes: Record<string, EditorNode>,
  options?: NodeToHtmlOptions
): string {
  const node = nodes[nodeId]
  if (!node) return ""

  const opts: Required<NodeToHtmlOptions> = {
    includeStyles: options?.includeStyles ?? true,
    prettyPrint: options?.prettyPrint ?? true,
  }

  return renderNode(node, nodes, opts, 0)
}

// ---- Style conversion ----

/** Map of camelCase NodeStyles keys to their CSS property equivalents */
const STYLE_KEYS: (keyof NodeStyles)[] = [
  "display", "flexDirection", "justifyContent", "alignItems", "gap", "flexWrap",
  "flexGrow", "flexShrink", "flexBasis",
  "gridTemplateColumns", "gridTemplateRows", "gridColumn", "gridRow",
  "position", "top", "right", "bottom", "left",
  "overflow", "overflowX", "overflowY",
  "width", "height", "minWidth", "maxWidth", "minHeight", "maxHeight", "aspectRatio",
  "marginTop", "marginRight", "marginBottom", "marginLeft",
  "paddingTop", "paddingRight", "paddingBottom", "paddingLeft",
  "fontFamily", "fontSize", "fontWeight", "fontStyle", "lineHeight", "letterSpacing",
  "textAlign", "textDecoration", "textTransform", "whiteSpace", "wordBreak", "color",
  "backgroundColor", "backgroundImage", "backgroundSize", "backgroundPosition", "backgroundRepeat",
  "borderWidth", "borderTopWidth", "borderRightWidth", "borderBottomWidth", "borderLeftWidth",
  "borderStyle", "borderColor", "borderRadius",
  "borderTopLeftRadius", "borderTopRightRadius", "borderBottomRightRadius", "borderBottomLeftRadius",
  "boxShadow", "filter", "backdropFilter", "transform", "transition", "cursor", "mixBlendMode",
]

function camelToKebab(str: string): string {
  return str.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)
}

function stylesToCss(styles: NodeStyles): string {
  const parts: string[] = []

  for (const key of STYLE_KEYS) {
    const val = styles[key]
    if (val !== undefined && val !== null && val !== "") {
      parts.push(`${camelToKebab(key as string)}: ${val}`)
    }
  }

  // Special handling for numeric-only properties
  if (styles.opacity !== undefined) parts.push(`opacity: ${styles.opacity}`)
  if (styles.zIndex !== undefined) parts.push(`z-index: ${styles.zIndex}`)

  // Background gradient overrides background-image
  if (styles.backgroundGradient) {
    parts.push(`background-image: ${styles.backgroundGradient}`)
  }

  return parts.join("; ")
}

// ---- HTML escaping ----

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

// ---- Indentation helper ----

function indent(level: number, pretty: boolean): string {
  return pretty ? "  ".repeat(level) : ""
}

function newline(pretty: boolean): string {
  return pretty ? "\n" : ""
}

// ---- Node rendering ----

function buildStyleAttr(styles: NodeStyles, includeStyles: boolean): string {
  if (!includeStyles) return ""
  const css = stylesToCss(styles)
  return css ? ` style="${css}"` : ""
}

function renderChildren(
  childIds: string[],
  nodes: Record<string, EditorNode>,
  opts: Required<NodeToHtmlOptions>,
  depth: number
): string {
  return childIds
    .map((childId) => {
      const child = nodes[childId]
      if (!child) return ""
      return renderNode(child, nodes, opts, depth)
    })
    .filter(Boolean)
    .join(newline(opts.prettyPrint))
}

function renderNode(
  node: EditorNode,
  nodes: Record<string, EditorNode>,
  opts: Required<NodeToHtmlOptions>,
  depth: number
): string {
  const ind = indent(depth, opts.prettyPrint)
  const nl = newline(opts.prettyPrint)
  const styleAttr = buildStyleAttr(node.styles, opts.includeStyles)

  switch (node.type) {
    // ---- Text elements ----
    case "heading": {
      const tag = node.props.level || "h2"
      const text = (node.props.richText as string) || (node.props.text as string) || ""
      // If richText contains HTML tags, use it directly; otherwise escape
      const content = node.props.richText ? text : escapeHtml(text)
      return `${ind}<${tag}${styleAttr}>${content}</${tag}>`
    }

    case "text": {
      const text = (node.props.richText as string) || (node.props.text as string) || ""
      const content = node.props.richText ? text : escapeHtml(text)
      return `${ind}<p${styleAttr}>${content}</p>`
    }

    // ---- Interactive elements ----
    case "button": {
      const href = escapeHtml((node.props.href as string) || "#")
      const text = escapeHtml((node.props.text as string) || "")
      const target = node.props.target === "_blank" ? ` target="_blank" rel="noopener noreferrer"` : ""
      return `${ind}<a href="${href}"${target}${styleAttr}>${text}</a>`
    }

    // ---- Media elements ----
    case "image": {
      const src = escapeHtml((node.props.src as string) || "")
      const alt = escapeHtml((node.props.alt as string) || "")
      return `${ind}<img src="${src}" alt="${alt}"${styleAttr} />`
    }

    case "video": {
      const url = (node.props.videoUrl as string) || ""
      const videoType = (node.props.videoType as string) || "youtube"
      if (videoType === "html5") {
        const autoplay = node.props.autoplay ? " autoplay" : ""
        const muted = node.props.muted ? " muted" : ""
        const loop = node.props.loop ? " loop" : ""
        return `${ind}<video src="${escapeHtml(url)}"${autoplay}${muted}${loop}${styleAttr}></video>`
      }
      // YouTube / Vimeo / Gumlet — iframe embed
      return `${ind}<iframe src="${escapeHtml(url)}" style="width: 100%; height: 100%; border: none;" allowfullscreen></iframe>`
    }

    case "icon": {
      const iconName = (node.props.iconName as string) || "star"
      const iconSize = (node.props.iconSize as number) || 24
      return `${ind}<span${styleAttr} data-icon="${escapeHtml(iconName)}" style="display: inline-flex; width: ${iconSize}px; height: ${iconSize}px;">${escapeHtml(iconName)}</span>`
    }

    case "lottie": {
      const lottieUrl = (node.props.lottieUrl as string) || ""
      if (!lottieUrl) return `${ind}<div${styleAttr}></div>`
      return `${ind}<div${styleAttr} data-lottie-url="${escapeHtml(lottieUrl)}"></div>`
    }

    // ---- Utility elements ----
    case "divider":
      return `${ind}<hr${styleAttr} />`

    case "spacer": {
      const height = (node.props.spacerHeight as string) || (node.styles.height as string) || "48px"
      if (opts.includeStyles) {
        return `${ind}<div style="height: ${height};"></div>`
      }
      return `${ind}<div></div>`
    }

    case "link-block": {
      const href = escapeHtml((node.props.href as string) || "#")
      const target = node.props.target === "_blank" ? ` target="_blank" rel="noopener noreferrer"` : ""
      const children = renderChildren(node.children, nodes, opts, depth + 1)
      if (children) {
        return `${ind}<a href="${href}"${target}${styleAttr}>${nl}${children}${nl}${ind}</a>`
      }
      return `${ind}<a href="${href}"${target}${styleAttr}></a>`
    }

    // ---- Code embed ----
    case "code-embed": {
      const code = (node.props.codeContent as string) || ""
      return `${ind}${code}`
    }

    // ---- Form ----
    case "form": {
      const formFields = (node.props.formFields || []) as Array<{
        id: string; type: string; label: string; placeholder: string; required: boolean; options?: string[]
      }>
      const submitText = escapeHtml((node.props.submitText as string) || "Send")
      const formLayout = (node.props.formLayout as string) || "stacked"
      const isInline = formLayout === "inline"
      const innerInd = indent(depth + 1, opts.prettyPrint)
      const fieldInd = indent(depth + 2, opts.prettyPrint)

      const fieldsHtml = formFields.map((f) => {
        const req = f.required ? " required" : ""
        const label = f.label ? `${fieldInd}<label>${escapeHtml(f.label)}${f.required ? " *" : ""}</label>${nl}` : ""

        if (f.type === "textarea") {
          return `${innerInd}<div>${nl}${label}${fieldInd}<textarea name="${f.id}" placeholder="${escapeHtml(f.placeholder)}"${req}></textarea>${nl}${innerInd}</div>`
        }
        if (f.type === "select") {
          const options = (f.options || [])
            .map((o) => `<option value="${escapeHtml(o)}">${escapeHtml(o)}</option>`)
            .join("")
          return `${innerInd}<div>${nl}${label}${fieldInd}<select name="${f.id}"${req}><option value="">${escapeHtml(f.placeholder)}</option>${options}</select>${nl}${innerInd}</div>`
        }
        if (f.type === "checkbox") {
          return `${innerInd}<label><input type="checkbox" name="${f.id}"${req} /> ${escapeHtml(f.placeholder)}</label>`
        }
        return `${innerInd}<div>${nl}${label}${fieldInd}<input type="${f.type}" name="${f.id}" placeholder="${escapeHtml(f.placeholder)}"${req} />${nl}${innerInd}</div>`
      }).join(nl)

      const formStyleAttr = opts.includeStyles
        ? ` style="display: flex; flex-direction: ${isInline ? "row" : "column"}; gap: ${isInline ? "8px" : "16px"};${isInline ? " align-items: flex-end; flex-wrap: wrap;" : ""}"`
        : ""

      return `${ind}<form${formStyleAttr}>${nl}${fieldsHtml}${nl}${innerInd}<button type="submit">${submitText}</button>${nl}${ind}</form>`
    }

    // ---- Marquee ----
    case "marquee": {
      const gap = (node.props.marqueeGap as string) || "24px"
      const speed = (node.props.marqueeSpeed as string) || "30s"
      const dir = (node.props.marqueeDirection as string) || "left"
      const innerInd = indent(depth + 1, opts.prettyPrint)
      const trackInd = indent(depth + 2, opts.prettyPrint)

      const childrenHtml = renderChildren(node.children, nodes, opts, depth + 3)
      const animDir = dir === "right" ? "; animation-direction: reverse" : ""
      const trackStyle = opts.includeStyles
        ? ` style="display: flex; gap: ${gap}; align-items: center; flex-shrink: 0;"`
        : ""
      const outerTrackStyle = opts.includeStyles
        ? ` style="display: flex; gap: ${gap}; align-items: center; animation: marquee-scroll ${speed} linear infinite${animDir}; width: max-content;"`
        : ""

      return [
        `${ind}<div${styleAttr}>`,
        `${innerInd}<div${outerTrackStyle}>`,
        `${trackInd}<div${trackStyle}>`,
        childrenHtml,
        `${trackInd}</div>`,
        `${trackInd}<div${trackStyle} aria-hidden="true">`,
        childrenHtml,
        `${trackInd}</div>`,
        `${innerInd}</div>`,
        `${ind}</div>`,
      ].join(nl)
    }

    // ---- Section ----
    case "section": {
      const children = renderChildren(node.children, nodes, opts, depth + 1)
      if (children) {
        return `${ind}<section${styleAttr}>${nl}${children}${nl}${ind}</section>`
      }
      return `${ind}<section${styleAttr}></section>`
    }

    // ---- Container types (container, flex, grid, columns, and any other container) ----
    default: {
      const tag = node.tag || "div"
      const children = renderChildren(node.children, nodes, opts, depth + 1)
      if (children) {
        return `${ind}<${tag}${styleAttr}>${nl}${children}${nl}${ind}</${tag}>`
      }
      return `${ind}<${tag}${styleAttr}></${tag}>`
    }
  }
}

/**
 * Copy HTML string to clipboard with fallback.
 * Returns true if successful.
 */
export async function copyHtmlToClipboard(html: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(html)
    return true
  } catch {
    // Fallback: use a temporary textarea
    try {
      const textarea = document.createElement("textarea")
      textarea.value = html
      textarea.style.position = "fixed"
      textarea.style.left = "-9999px"
      textarea.style.top = "-9999px"
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand("copy")
      document.body.removeChild(textarea)
      return true
    } catch {
      return false
    }
  }
}
