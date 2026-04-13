// ─────────────────────────────────────────────
// Template Variable Registry
// Defines available dynamic variables per template type.
// Used by the Variable Picker in the style panel
// and resolved at render time by template-variable-resolver.ts
// ─────────────────────────────────────────────

export type VariableType = "text" | "rich-text" | "image" | "date" | "list" | "json"

export type TemplateType = "blog" | "portfolio" | "service"

export interface TemplateVariable {
  key: string
  label: string
  type: VariableType
  description: string
  applicableTypes: TemplateType[]
}

export const TEMPLATE_VARIABLES: TemplateVariable[] = [
  // ── Universal (all template types) ──
  { key: "title", label: "Title", type: "text", description: "Element title", applicableTypes: ["blog", "portfolio", "service"] },
  { key: "slug", label: "Slug", type: "text", description: "URL slug", applicableTypes: ["blog", "portfolio", "service"] },
  { key: "featured_image", label: "Featured image", type: "image", description: "Image principale", applicableTypes: ["blog", "portfolio", "service"] },
  { key: "category", label: "Category", type: "text", description: "Category", applicableTypes: ["blog", "portfolio", "service"] },
  { key: "tags", label: "Tags", type: "list", description: "Tag list (comma-separated)", applicableTypes: ["blog", "portfolio", "service"] },

  // ── Blog-specific ──
  { key: "content", label: "Content", type: "rich-text", description: "HTML content of the article", applicableTypes: ["blog"] },
  { key: "excerpt", label: "Excerpt", type: "text", description: "Short article summary", applicableTypes: ["blog"] },
  { key: "author", label: "Auteur", type: "text", description: "Nom de l'auteur", applicableTypes: ["blog"] },
  { key: "date", label: "Date de publication", type: "date", description: "Date de publication", applicableTypes: ["blog"] },

  // ── Portfolio-specific ──
  { key: "client", label: "Client", type: "text", description: "Nom du client", applicableTypes: ["portfolio"] },
  { key: "short_description", label: "Description courte", type: "text", description: "Summary du projet", applicableTypes: ["portfolio", "service"] },
  { key: "description", label: "Description", type: "rich-text", description: "Full description (HTML)", applicableTypes: ["portfolio", "service"] },
  { key: "banner_image", label: "Banner image", type: "image", description: "Hero background image", applicableTypes: ["portfolio"] },
  { key: "services_used", label: "Services used", type: "list", description: "List of services", applicableTypes: ["portfolio"] },
  { key: "images", label: "Galerie d'images", type: "json", description: "Tableau d'URLs d'images", applicableTypes: ["portfolio"] },
  { key: "videos", label: "Videos", type: "json", description: "Tableau d'URLs de videos", applicableTypes: ["portfolio"] },
  { key: "results", label: "Results", type: "json", description: "Results metrics", applicableTypes: ["portfolio"] },
  { key: "testimonial_quote", label: "Testimonial quote", type: "text", description: "Client quote", applicableTypes: ["portfolio"] },
  { key: "testimonial_author", label: "Testimonial author", type: "text", description: "Testimonial author", applicableTypes: ["portfolio"] },

  // ── Service-specific ──
  { key: "icon", label: "Icon", type: "text", description: "Icon du service", applicableTypes: ["service"] },
]

/**
 * Get variables available for a specific template type,
 * optionally filtered by compatible variable type.
 */
export type ElementType = "heading" | "text" | "image" | "section" | "button" | "counter"

export function getVariablesForType(
  templateType: TemplateType,
  elementType?: ElementType
): TemplateVariable[] {
  const vars = TEMPLATE_VARIABLES.filter((v) =>
    v.applicableTypes.includes(templateType)
  )

  if (!elementType) return vars

  // Filter by compatible types
  if (elementType === "image" || elementType === "section") {
    return vars.filter((v) => v.type === "image")
  }
  if (elementType === "heading") {
    return vars.filter((v) => v.type === "text" || v.type === "date" || v.type === "list")
  }
  if (elementType === "text") {
    return vars.filter((v) => v.type === "text" || v.type === "rich-text" || v.type === "date" || v.type === "list")
  }
  if (elementType === "button") {
    // Buttons can bind text and also slug (for href)
    return vars.filter((v) => v.type === "text" || v.type === "date")
  }
  if (elementType === "counter") {
    // Counter can bind to text/number values (metrics, results)
    return vars.filter((v) => v.type === "text" || v.type === "json")
  }

  return vars
}
