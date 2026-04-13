"use client"

import { useEffect, useState } from "react"
import type { EditorNode } from "@/types/editor-nodes"
import { useDetailPage } from "@/lib/detail-page-context"
import { useSiteContext } from "@/contexts/site-context"
import { useEditorStore } from "@/stores/editor-store"
import { LinkIcon } from "lucide-react"

interface ElementRelatedContentProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

type RelatedItem = {
  id: string
  title: string
  slug: string
  excerpt?: string | null
  shortDescription?: string | null
  featuredImage?: string | null
  category?: string | null
  type: "blog" | "portfolio" | "services"
}

export function ElementRelatedContent({ node, isEditor }: ElementRelatedContentProps) {
  const detail = useDetailPage()
  const {
    relatedModel = "blog",
    relatedBy = "tags",
    relatedLimit = 3,
    relatedLayout = "grid",
    relatedShowImage = true,
    relatedShowExcerpt = true,
  } = node.props

  const styles: React.CSSProperties = {
    ...(node.styles as React.CSSProperties),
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
          <LinkIcon
            style={{ width: 32, height: 32, margin: "0 auto 12px", color: "var(--primary, #f59e0b)", opacity: 0.6 }}
          />
          <div style={{ fontWeight: 600, fontSize: "14px", marginBottom: "4px", color: "var(--foreground, #111)" }}>
            Related Content
          </div>
          <div style={{ fontSize: "12px", color: "color-mix(in srgb, var(--foreground, #111) 55%, transparent)" }}>
            Affiche du contenu similaire bas&eacute; sur les tags, cat&eacute;gorie ou client
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px", marginTop: "12px" }}>
            <span style={pillStyle}>{relatedModel}</span>
            <span style={pillStyle}>{relatedBy}</span>
            <span style={pillStyle}>{relatedLimit} items</span>
            <span style={pillStyle}>{relatedLayout}</span>
          </div>
        </div>
      </div>
    )
  }

  // ── Public rendering ──
  const storeSiteId = useEditorStore((s) => s.siteId)
  const { siteId: contextSiteId } = useSiteContext()
  const siteId = storeSiteId || contextSiteId

  return (
    <RelatedContentPublic
      node={node}
      detail={detail}
      siteId={siteId}
      relatedModel={relatedModel as "blog" | "portfolio" | "services"}
      relatedBy={relatedBy as "tags" | "category" | "same-client"}
      relatedLimit={relatedLimit as number}
      relatedLayout={relatedLayout as "grid" | "list"}
      relatedShowImage={relatedShowImage as boolean}
      relatedShowExcerpt={relatedShowExcerpt as boolean}
      styles={styles}
    />
  )
}

function RelatedContentPublic({
  node,
  detail,
  siteId,
  relatedModel,
  relatedBy,
  relatedLimit,
  relatedLayout,
  relatedShowImage,
  relatedShowExcerpt,
  styles,
}: {
  node: EditorNode
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  detail: any
  siteId: string
  relatedModel: "blog" | "portfolio" | "services"
  relatedBy: "tags" | "category" | "same-client"
  relatedLimit: number
  relatedLayout: "grid" | "list"
  relatedShowImage: boolean
  relatedShowExcerpt: boolean
  styles: React.CSSProperties
}) {
  const [items, setItems] = useState<RelatedItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!detail) {
      setLoading(false)
      return
    }

    // Determine siteId, excludeId, matchValue from context
    const data = detail.blogPost || detail.portfolioProject || detail.service
    if (!data) {
      setLoading(false)
      return
    }

    let matchValue = ""
    if (relatedBy === "tags") {
      matchValue = data.tags || ""
    } else if (relatedBy === "category") {
      matchValue = data.category || ""
    } else if (relatedBy === "same-client") {
      matchValue = data.clientName || ""
    }

    if (!matchValue) {
      setLoading(false)
      return
    }

    const params = new URLSearchParams({
      model: relatedModel,
      matchBy: relatedBy,
      matchValue,
      excludeId: data.id,
      limit: String(relatedLimit),
    })

    if (siteId) {
      params.set("siteId", siteId)
    }

    fetch(`/api/related-content?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setItems(data.items || [])
      })
      .catch(() => {
        setItems([])
      })
      .finally(() => {
        setLoading(false)
      })
  }, [detail, siteId, relatedModel, relatedBy, relatedLimit])

  if (loading) {
    return (
      <div data-node-id={node.id} style={styles}>
        <div style={{ display: "flex", gap: "16px", justifyContent: "center", padding: "24px" }}>
          {Array.from({ length: relatedLimit }).map((_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                maxWidth: "320px",
                aspectRatio: "16/10",
                borderRadius: "12px",
                backgroundColor: "color-mix(in srgb, var(--foreground, #111) 8%, transparent)",
                animation: "pulse 2s ease-in-out infinite",
              }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (items.length === 0) return null

  const basePath = relatedModel === "blog" ? "/blog" : relatedModel === "portfolio" ? "/portfolio" : "/services"

  return (
    <div data-node-id={node.id} style={styles}>
      <div
        style={
          relatedLayout === "grid"
            ? {
                display: "grid",
                gridTemplateColumns: `repeat(auto-fill, minmax(280px, 1fr))`,
                gap: "24px",
              }
            : {
                display: "flex",
                flexDirection: "column",
                gap: "16px",
              }
        }
      >
        {items.map((item) => (
          <a
            key={item.id}
            href={`${basePath}/${item.slug}`}
            style={{
              display: "block",
              textDecoration: "none",
              color: "inherit",
              borderRadius: "12px",
              overflow: "hidden",
              border: "1px solid color-mix(in srgb, var(--foreground, #111) 12%, transparent)",
              transition: "box-shadow 0.2s, transform 0.2s",
            }}
          >
            {relatedShowImage && relatedLayout === "grid" && (
              <div
                style={{
                  aspectRatio: "16/10",
                  backgroundColor: "color-mix(in srgb, var(--primary, #0d9488) 15%, var(--background, #fff))",
                  overflow: "hidden",
                }}
              >
                {item.featuredImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.featuredImage}
                    alt={item.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <svg
                      style={{ width: 32, height: 32, color: "color-mix(in srgb, var(--foreground, #111) 25%, transparent)" }}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
              </div>
            )}

            <div
              style={{
                padding: relatedLayout === "grid" ? "16px" : "16px 20px",
                display: "flex",
                flexDirection: relatedLayout === "list" ? "row" : "column",
                gap: relatedLayout === "list" ? "16px" : "8px",
                alignItems: relatedLayout === "list" ? "center" : "flex-start",
              }}
            >
              {relatedShowImage && relatedLayout === "list" && item.featuredImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.featuredImage}
                  alt={item.title}
                  style={{
                    width: 80,
                    height: 60,
                    objectFit: "cover",
                    borderRadius: "8px",
                    flexShrink: 0,
                  }}
                />
              )}
              <div style={{ flex: 1 }}>
                {item.category && (
                  <span
                    style={{
                      display: "inline-block",
                      fontSize: "11px",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      color: "var(--primary, #0d9488)",
                      marginBottom: "4px",
                    }}
                  >
                    {item.category}
                  </span>
                )}
                <h3
                  style={{
                    fontSize: relatedLayout === "grid" ? "16px" : "15px",
                    fontWeight: 600,
                    lineHeight: 1.3,
                    color: "var(--foreground, #111827)",
                    margin: 0,
                  }}
                >
                  {item.title}
                </h3>
                {relatedShowExcerpt && (item.excerpt || item.shortDescription) && (
                  <p
                    style={{
                      fontSize: "13px",
                      lineHeight: 1.5,
                      color: "color-mix(in srgb, var(--foreground, #111) 55%, transparent)",
                      marginTop: "6px",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {item.excerpt || item.shortDescription}
                  </p>
                )}
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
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
