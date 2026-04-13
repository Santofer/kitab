"use client"

import { useState } from "react"
import type { EditorNode } from "@/types/editor-nodes"
import { useDetailPage } from "@/lib/detail-page-context"
import { sanitizeHTML } from "@/lib/sanitize"
import { Lightbox } from "@/components/public/lightbox"
import { FolderOpen } from "lucide-react"

interface ElementPortfolioContentProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

type ResultItem = {
  metric: string
  value: string
  description: string
}

function getVideoEmbedUrl(url: string): string | null {
  // Gumlet
  const gumletId =
    url.match(/play\.gumlet\.io\/embed\/([a-zA-Z0-9_-]+)/)?.[1] ||
    url.match(/gumlet\.tv\/watch\/([a-zA-Z0-9_-]+)/)?.[1] ||
    url.match(/share\.gumlet\.io\/([a-zA-Z0-9_-]+)/)?.[1] ||
    url.match(/video\.gumlet\.io\/watch\/([a-zA-Z0-9_-]+)/)?.[1] ||
    url.match(/gumlet\.com\/watch\/([a-zA-Z0-9_-]+)/)?.[1]
  if (gumletId) return `https://play.gumlet.io/embed/${gumletId}`
  // YouTube
  const ytId = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/)?.[1]
  if (ytId) return `https://www.youtube.com/embed/${ytId}`
  // Vimeo
  const vimeoId = url.match(/vimeo\.com\/(\d+)/)?.[1]
  if (vimeoId) return `https://player.vimeo.com/video/${vimeoId}`
  // Direct URL - try as iframe src
  if (url.startsWith("http")) return url
  return null
}

export function ElementPortfolioContent({ node, isEditor }: ElementPortfolioContentProps) {
  const detail = useDetailPage()
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const {
    showPortfolioTitle = true,
    showPortfolioImage = true,
    showPortfolioGallery = true,
    showPortfolioDescription = true,
    showPortfolioResults = true,
    showPortfolioTestimonial = true,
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
            border: "2px dashed color-mix(in srgb, var(--primary, #8b5cf6) 40%, transparent)",
            borderRadius: "12px",
            padding: "32px",
            textAlign: "center",
            backgroundColor: "color-mix(in srgb, var(--primary, #8b5cf6) 5%, var(--background, #fff))",
          }}
        >
          <FolderOpen
            style={{ width: 32, height: 32, margin: "0 auto 12px", color: "var(--primary, #8b5cf6)", opacity: 0.6 }}
          />
          <div style={{ fontWeight: 600, fontSize: "14px", marginBottom: "4px", color: "var(--foreground, #111)" }}>
            Portfolio Project Content
          </div>
          <div style={{ fontSize: "12px", color: "color-mix(in srgb, var(--foreground, #111) 55%, transparent)" }}>
            Affiche le contenu du projet portfolio actuel
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px", marginTop: "12px" }}>
            {showPortfolioTitle && <span style={pillStyle}>Titre</span>}
            {showPortfolioImage && <span style={pillStyle}>Image</span>}
            {showPortfolioGallery && <span style={pillStyle}>Galerie</span>}
            {showPortfolioDescription && <span style={pillStyle}>Description</span>}
            {showPortfolioResults && <span style={pillStyle}>Results</span>}
            {showPortfolioTestimonial && <span style={pillStyle}>Testimonial</span>}
          </div>
        </div>
      </div>
    )
  }

  // ── Public rendering ──
  const project = detail?.portfolioProject
  if (!project) return null

  const tagsList = project.tags
    ? project.tags.split(",").map((t) => t.trim()).filter(Boolean)
    : []

  const servicesList = project.servicesUsed
    ? project.servicesUsed.split(",").map((s) => s.trim()).filter(Boolean)
    : []

  let imageUrls: string[] = []
  try {
    imageUrls = project.images ? JSON.parse(project.images) : []
  } catch {
    imageUrls = []
  }

  let videoUrls: string[] = []
  try {
    videoUrls = project.videos ? JSON.parse(project.videos) : []
  } catch {
    videoUrls = []
  }

  let resultItems: ResultItem[] = []
  try {
    resultItems = project.results ? JSON.parse(project.results) : []
  } catch {
    resultItems = []
  }

  return (
    <div data-node-id={node.id} style={styles}>
      {/* Featured Image */}
      {showPortfolioImage && project.featuredImage && (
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
            src={project.featuredImage}
            alt={project.title}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      )}

      {/* Title & Info */}
      {showPortfolioTitle && (
        <div style={{ marginBottom: "40px" }}>
          {project.category && (
            <a
              href={`/portfolio/category/${encodeURIComponent(project.category)}`}
              style={{
                display: "inline-block",
                fontSize: "12px",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "var(--primary, #0d9488)",
                marginBottom: "12px",
                textDecoration: "none",
              }}
            >
              {project.category}
            </a>
          )}
          <h1
            style={{
              fontSize: "clamp(1.875rem, 4vw, 3rem)",
              fontWeight: 700,
              marginBottom: "16px",
              color: "var(--foreground, #111827)",
            }}
          >
            {project.title}
          </h1>

          {/* Meta badges */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", fontSize: "14px", color: "color-mix(in srgb, var(--foreground, #111) 55%, transparent)" }}>
            {project.clientName && (
              <div>
                <span style={{ fontWeight: 500, color: "var(--foreground, #111827)" }}>Client :</span>{" "}
                <a
                  href={`/portfolio/client/${encodeURIComponent(project.clientName)}`}
                  style={{ color: "inherit", textDecoration: "underline", textUnderlineOffset: "2px" }}
                >
                  {project.clientName}
                </a>
              </div>
            )}
            {servicesList.length > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontWeight: 500, color: "var(--foreground, #111827)" }}>Services :</span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                  {servicesList.map((service) => (
                    <span
                      key={service}
                      style={{
                        display: "inline-block",
                        padding: "2px 8px",
                        fontSize: "12px",
                        borderRadius: "9999px",
                        backgroundColor: "color-mix(in srgb, var(--primary, #0d9488) 15%, var(--background, #fff))",
                        color: "var(--primary-dark, var(--primary, #0d9488))",
                      }}
                    >
                      {service}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Description */}
      {showPortfolioDescription && project.description && (
        <div
          className="tiptap-content prose prose-lg max-w-none"
          style={{ marginBottom: "48px" }}
          dangerouslySetInnerHTML={{ __html: sanitizeHTML(project.description) }}
        />
      )}

      {/* Image Gallery */}
      {showPortfolioGallery && imageUrls.length > 0 && (
        <div style={{ marginBottom: "48px" }}>
          <h2
            style={{
              fontSize: "24px",
              fontWeight: 700,
              marginBottom: "24px",
              color: "var(--foreground, #111827)",
            }}
          >
            Galerie
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: "16px",
            }}
          >
            {imageUrls.map((url, index) => (
              <div
                key={index}
                onClick={() => setLightboxIndex(index)}
                style={{
                  aspectRatio: "16/9",
                  borderRadius: "8px",
                  overflow: "hidden",
                  cursor: "pointer",
                  transition: "transform 0.2s, box-shadow 0.2s",
                  backgroundColor: "color-mix(in srgb, var(--primary, #0d9488) 15%, var(--background, #fff))",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.02)"
                  e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,0,0,0.15)"
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)"
                  e.currentTarget.style.boxShadow = "none"
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`${project.title} - ${index + 1}`}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Videos */}
      {videoUrls.length > 0 && (
        <div style={{ marginBottom: "48px" }}>
          <h2
            style={{
              fontSize: "24px",
              fontWeight: 700,
              marginBottom: "24px",
              color: "var(--foreground, #111827)",
            }}
          >
            Vid&eacute;os
          </h2>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "24px",
            }}
          >
            {videoUrls.map((url, index) => {
              const embedUrl = getVideoEmbedUrl(url)
              if (!embedUrl) return null
              return (
                <div
                  key={index}
                  style={{
                    aspectRatio: "16/9",
                    borderRadius: "8px",
                    overflow: "hidden",
                    backgroundColor: "#000",
                  }}
                >
                  <iframe
                    src={embedUrl}
                    style={{ width: "100%", height: "100%", border: "none" }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    allowFullScreen
                  />
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Results / Metrics */}
      {showPortfolioResults && resultItems.length > 0 && (
        <div style={{ marginBottom: "48px" }}>
          <h2
            style={{
              fontSize: "24px",
              fontWeight: 700,
              marginBottom: "24px",
              color: "var(--foreground, #111827)",
            }}
          >
            R&eacute;sultats
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
              gap: "16px",
            }}
          >
            {resultItems.map((result, index) => (
              <div
                key={index}
                style={{
                  borderRadius: "12px",
                  padding: "24px",
                  textAlign: "center",
                  border: "1px solid color-mix(in srgb, var(--foreground, #111) 12%, transparent)",
                }}
              >
                <div
                  style={{
                    fontSize: "30px",
                    fontWeight: 700,
                    marginBottom: "4px",
                    color: "var(--primary, #0d9488)",
                  }}
                >
                  {result.value}
                </div>
                <div
                  style={{
                    fontSize: "14px",
                    fontWeight: 600,
                    marginBottom: "4px",
                    color: "var(--foreground, #111827)",
                  }}
                >
                  {result.metric}
                </div>
                {result.description && (
                  <div
                    style={{
                      fontSize: "12px",
                      color: "color-mix(in srgb, var(--foreground, #111) 55%, transparent)",
                    }}
                  >
                    {result.description}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Testimonial */}
      {showPortfolioTestimonial && project.testimonialQuote && (
        <div
          style={{
            marginBottom: "48px",
            borderRadius: "12px",
            padding: "32px",
            backgroundColor: "color-mix(in srgb, var(--primary, #0d9488) 15%, var(--background, #fff))",
          }}
        >
          <blockquote style={{ fontSize: "18px", fontStyle: "italic", marginBottom: "16px", color: "var(--foreground, #374151)" }}>
            &ldquo;{project.testimonialQuote}&rdquo;
          </blockquote>
          {project.testimonialAuthor && (
            <p style={{ fontSize: "14px", fontWeight: 500, color: "var(--foreground, #111827)" }}>
              &mdash; {project.testimonialAuthor}
            </p>
          )}
        </div>
      )}

      {/* Lightbox */}
      {lightboxIndex !== null && imageUrls.length > 0 && (
        <Lightbox
          images={imageUrls.map((url, i) => ({
            src: url,
            alt: `${project.title} - ${i + 1}`,
          }))}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}

      {/* Tags */}
      {tagsList.length > 0 && (
        <div
          style={{
            paddingTop: "32px",
            borderTop: "1px solid color-mix(in srgb, var(--foreground, #111) 12%, transparent)",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {tagsList.map((tag) => (
              <a
                key={tag}
                href={`/portfolio/tag/${encodeURIComponent(tag)}`}
                style={{
                  display: "inline-block",
                  padding: "4px 12px",
                  fontSize: "12px",
                  fontWeight: 500,
                  borderRadius: "9999px",
                  backgroundColor: "color-mix(in srgb, var(--primary, #0d9488) 15%, var(--background, #fff))",
                  color: "var(--primary-dark, var(--primary, #0d9488))",
                  textDecoration: "none",
                  transition: "opacity 0.2s",
                }}
              >
                {tag}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const pillStyle: React.CSSProperties = {
  display: "inline-block",
  padding: "2px 8px",
  fontSize: "11px",
  fontWeight: 500,
  borderRadius: "4px",
  backgroundColor: "color-mix(in srgb, var(--primary, #8b5cf6) 15%, var(--background, #fff))",
  color: "var(--primary, #8b5cf6)",
}
