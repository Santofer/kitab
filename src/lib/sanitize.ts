import DOMPurify from "isomorphic-dompurify"

/**
 * Sanitize HTML content to prevent XSS attacks.
 * Allows standard rich-text formatting tags from TipTap editor.
 */
export function sanitizeHTML(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: [
      // Headings
      "h1", "h2", "h3", "h4", "h5", "h6",
      // Block elements
      "p", "div", "blockquote", "pre", "code", "hr", "br",
      // Lists
      "ul", "ol", "li",
      // Inline formatting
      "strong", "b", "em", "i", "u", "s", "strike", "del", "sub", "sup",
      "mark", "small", "span",
      // Links & media
      "a", "img",
      // Tables
      "table", "thead", "tbody", "tfoot", "tr", "th", "td",
      // Other
      "figure", "figcaption", "details", "summary",
    ],
    ALLOWED_ATTR: [
      "href", "target", "rel", "title",
      "src", "alt", "width", "height", "loading",
      "class", "id", "style",
      "colspan", "rowspan",
      "data-type",
    ],
    ALLOW_DATA_ATTR: false,
  })
}
