// ─────────────────────────────────────────────
// Template Variable Resolver
// Resolves variable keys to actual values from
// the DetailPageContext at render time.
// ─────────────────────────────────────────────

import type { DetailPageContextValue } from "@/lib/detail-page-context"

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Maps a variable key to a field accessor function.
 * The data object can be a blog post, portfolio project, or service.
 */
const FIELD_MAP: Record<string, (d: any) => string | null> = {
  // Universal keys (with cross-model fallbacks for query loops)
  title: (d) => d.title ?? d.personName ?? d.question ?? null,
  slug: (d) => d.slug ?? null,
  featured_image: (d) => d.featuredImage ?? d.personPhoto ?? null,
  category: (d) => d.category ?? null,
  tags: (d) => d.tags ?? null,
  // Blog
  content: (d) => d.content ?? null,
  excerpt: (d) => d.excerpt ?? d.shortDescription ?? d.quote ?? d.answer ?? null,
  author: (d) => d.author ?? null,
  date: (d) => d.publishedAt ?? d.createdAt ?? null,
  // Portfolio
  client: (d) => d.clientName ?? null,
  short_description: (d) => d.shortDescription ?? d.excerpt ?? d.quote ?? d.answer ?? null,
  description: (d) => d.description ?? d.shortDescription ?? d.excerpt ?? d.quote ?? d.answer ?? null,
  banner_image: (d) => d.bannerImage ?? null,
  services_used: (d) => d.servicesUsed ?? null,
  images: (d) => d.images ?? null,
  videos: (d) => d.videos ?? null,
  results: (d) => d.results ?? null,
  testimonial_quote: (d) => d.testimonialQuote ?? null,
  testimonial_author: (d) => d.testimonialAuthor ?? null,
  // Service
  icon: (d) => d.icon ?? null,
  // Testimonial
  person_name: (d) => d.personName ?? null,
  person_role: (d) => d.personRole ?? null,
  person_photo: (d) => d.personPhoto ?? null,
  quote: (d) => d.quote ?? null,
  rating: (d) => d.rating != null ? String(d.rating) : null,
  // FAQ
  question: (d) => d.question ?? null,
  answer: (d) => d.answer ?? null,
}

/**
 * Get the data object from the context based on type.
 */
function getContextData(context: DetailPageContextValue): any | null {
  if (context.type === "blog") return context.blogPost ?? null
  if (context.type === "portfolio") return context.portfolioProject ?? null
  if (context.type === "service") return context.service ?? null
  if (context.type === "testimonial") return context.testimonial ?? null
  if (context.type === "faq") return context.faq ?? null
  return null
}

/**
 * Resolve a single variable key to its string value.
 * Returns null if the variable is not found or has no value.
 */
export function resolveVariable(
  key: string,
  context: DetailPageContextValue,
  format?: string
): string | null {
  const data = getContextData(context)
  if (!data) return null

  const resolver = FIELD_MAP[key]
  if (!resolver) return null

  let value = resolver(data)
  if (value == null) return null

  // Apply optional format transformations
  if (format) {
    if (format.startsWith("date:")) {
      const locale = format.split(":")[1] || "fr-FR"
      try {
        value = new Date(value).toLocaleDateString(locale, {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      } catch {
        // keep original
      }
    } else if (format === "date") {
      try {
        value = new Date(value).toLocaleDateString("fr-FR", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      } catch {
        // keep original
      }
    } else if (format.startsWith("truncate:")) {
      const max = parseInt(format.split(":")[1], 10)
      if (!isNaN(max) && value.length > max) {
        value = value.slice(0, max) + "…"
      }
    } else if (format === "uppercase") {
      value = value.toUpperCase()
    } else if (format === "lowercase") {
      value = value.toLowerCase()
    }
  }

  return value
}

/**
 * Resolve inline {variable} patterns within a text string.
 * E.g., "Article: {title} par {author}" → "Article: Mon titre par Amine"
 */
export function resolveInlineVariables(
  text: string,
  context: DetailPageContextValue
): string {
  return text.replace(/\{(\w+)(?::([^}]+))?\}/g, (_match, key, format) => {
    const resolved = resolveVariable(key, context, format)
    return resolved ?? _match // Keep original if not found
  })
}

/**
 * Check if a variable key is a rich-text type (HTML content).
 */
export function isRichTextVariable(key: string): boolean {
  return key === "content" || key === "description"
}
