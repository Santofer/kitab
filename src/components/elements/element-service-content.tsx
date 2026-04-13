"use client"

import type { EditorNode } from "@/types/editor-nodes"
import { useDetailPage } from "@/lib/detail-page-context"
import { sanitizeHTML } from "@/lib/sanitize"
import { Wrench } from "lucide-react"

interface ElementServiceContentProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementServiceContent({ node, isEditor }: ElementServiceContentProps) {
  const detail = useDetailPage()
  const {
    showServiceTitle = true,
    showServiceImage = true,
    showServiceDescription = true,
    showServiceIcon = true,
  } = node.props

  const styles: React.CSSProperties = {
    ...(node.styles as React.CSSProperties),
    margin: "0 auto",
  }

  // ── Editor placeholder ──
  if (isEditor) {
    return (
      <div data-node-id={node.id} style={styles}>
        <div
          style={{
            border: "2px dashed color-mix(in srgb, var(--primary, #f59e0b) 40%, transparent)",
            borderRadius: "12px",
            padding: "32px",
            textAlign: "center",
            backgroundColor: "color-mix(in srgb, var(--primary, #f59e0b) 5%, var(--background, #fff))",
          }}
        >
          <Wrench
            style={{ width: 32, height: 32, margin: "0 auto 12px", color: "var(--primary, #f59e0b)", opacity: 0.6 }}
          />
          <div style={{ fontWeight: 600, fontSize: "14px", marginBottom: "4px", color: "var(--foreground, #111)" }}>
            Service Content
          </div>
          <div style={{ fontSize: "12px", color: "color-mix(in srgb, var(--foreground, #111) 55%, transparent)" }}>
            Affiche le contenu du service actuel
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px", marginTop: "12px" }}>
            {showServiceTitle && <span style={pillStyle}>Titre</span>}
            {showServiceIcon && <span style={pillStyle}>Icon</span>}
            {showServiceImage && <span style={pillStyle}>Image</span>}
            {showServiceDescription && <span style={pillStyle}>Description</span>}
          </div>
        </div>
      </div>
    )
  }

  // ── Public rendering ──
  const service = detail?.service
  if (!service) return null

  const tagsList = service.tags
    ? service.tags.split(",").map((t) => t.trim()).filter(Boolean)
    : []

  return (
    <article data-node-id={node.id} style={styles}>
      {/* Category */}
      {service.category && (
        <span
          style={{
            display: "inline-block",
            fontSize: "12px",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            color: "var(--primary, #0d9488)",
            marginBottom: "16px",
          }}
        >
          {service.category}
        </span>
      )}

      {/* Icon */}
      {showServiceIcon && service.icon && (
        <div style={{ fontSize: "48px", marginBottom: "16px" }}>{service.icon}</div>
      )}

      {/* Title */}
      {showServiceTitle && (
        <h1
          style={{
            fontSize: "clamp(1.875rem, 4vw, 3rem)",
            fontWeight: 700,
            lineHeight: 1.15,
            color: "var(--foreground, #111827)",
            marginBottom: "16px",
          }}
        >
          {service.title}
        </h1>
      )}

      {/* Short description */}
      {showServiceDescription && service.shortDescription && (
        <p
          style={{
            fontSize: "18px",
            marginBottom: "32px",
            paddingBottom: "32px",
            color: "color-mix(in srgb, var(--foreground, #111) 55%, transparent)",
            borderBottom: "1px solid color-mix(in srgb, var(--foreground, #111) 12%, transparent)",
          }}
        >
          {service.shortDescription}
        </p>
      )}

      {/* Featured Image */}
      {showServiceImage && service.featuredImage && (
        <div
          style={{
            aspectRatio: "16/9",
            borderRadius: "12px",
            overflow: "hidden",
            marginBottom: "40px",
            backgroundColor: "color-mix(in srgb, var(--primary, #0d9488) 15%, var(--background, #fff))",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={service.featuredImage}
            alt={service.title}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      )}

      {/* Content */}
      {showServiceDescription && service.description && (
        <div
          className="tiptap-content prose prose-lg max-w-none"
          dangerouslySetInnerHTML={{ __html: sanitizeHTML(service.description) }}
        />
      )}

      {/* Tags */}
      {tagsList.length > 0 && (
        <div
          style={{
            marginTop: "48px",
            paddingTop: "32px",
            borderTop: "1px solid color-mix(in srgb, var(--foreground, #111) 12%, transparent)",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {tagsList.map((tag) => (
              <span
                key={tag}
                style={{
                  display: "inline-block",
                  padding: "4px 12px",
                  fontSize: "12px",
                  fontWeight: 500,
                  borderRadius: "9999px",
                  backgroundColor: "color-mix(in srgb, var(--primary, #0d9488) 15%, var(--background, #fff))",
                  color: "var(--primary-dark, var(--primary, #0d9488))",
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </article>
  )
}

const pillStyle: React.CSSProperties = {
  display: "inline-block",
  padding: "2px 8px",
  fontSize: "11px",
  fontWeight: 500,
  borderRadius: "4px",
  backgroundColor: "color-mix(in srgb, var(--primary, #f59e0b) 15%, var(--background, #fff))",
  color: "var(--primary, #f59e0b)",
}
