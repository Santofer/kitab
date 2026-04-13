"use client"

import type { EditorNode } from "@/types/editor-nodes"
import { useDetailPage } from "@/lib/detail-page-context"
import { sanitizeHTML } from "@/lib/sanitize"
import { BookOpen } from "lucide-react"

interface ElementBlogContentProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementBlogContent({ node, isEditor }: ElementBlogContentProps) {
  const detail = useDetailPage()
  const {
    showBlogTitle = true,
    showBlogImage = true,
    showBlogMeta = true,
    showBlogContent = true,
    showBlogTags = true,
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
            border: "2px dashed color-mix(in srgb, var(--primary, #3b82f6) 40%, transparent)",
            borderRadius: "12px",
            padding: "32px",
            textAlign: "center",
            backgroundColor: "color-mix(in srgb, var(--primary, #3b82f6) 5%, var(--background, #fff))",
          }}
        >
          <BookOpen
            style={{ width: 32, height: 32, margin: "0 auto 12px", color: "var(--primary, #3b82f6)", opacity: 0.6 }}
          />
          <div style={{ fontWeight: 600, fontSize: "14px", marginBottom: "4px", color: "var(--foreground, #111)" }}>
            Blog Post Content
          </div>
          <div style={{ fontSize: "12px", color: "color-mix(in srgb, var(--foreground, #111) 55%, transparent)" }}>
            Affiche le contenu de l&apos;article de blog actuel
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px", marginTop: "12px" }}>
            {showBlogTitle && <span style={pillStyle}>Titre</span>}
            {showBlogImage && <span style={pillStyle}>Image</span>}
            {showBlogMeta && <span style={pillStyle}>Auteur & Date</span>}
            {showBlogContent && <span style={pillStyle}>Contenu</span>}
            {showBlogTags && <span style={pillStyle}>Tags</span>}
          </div>
        </div>
      </div>
    )
  }

  // ── Public rendering ──
  const post = detail?.blogPost
  if (!post) return null

  const tagsList = post.tags
    ? post.tags.split(",").map((t) => t.trim()).filter(Boolean)
    : []

  return (
    <article data-node-id={node.id} style={styles}>
      {/* Category */}
      {showBlogMeta && post.category && (
        <a
          href={`/blog/category/${encodeURIComponent(post.category)}`}
          style={{
            display: "inline-block",
            fontSize: "12px",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            color: "var(--primary, #0d9488)",
            marginBottom: "16px",
            textDecoration: "none",
          }}
        >
          {post.category}
        </a>
      )}

      {/* Title */}
      {showBlogTitle && (
        <h1
          style={{
            fontSize: "clamp(1.875rem, 4vw, 3rem)",
            fontWeight: 700,
            lineHeight: 1.15,
            color: "var(--foreground, #111827)",
            marginBottom: "16px",
          }}
        >
          {post.title}
        </h1>
      )}

      {/* Author & Date */}
      {showBlogMeta && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            fontSize: "14px",
            color: "color-mix(in srgb, var(--foreground, #111) 55%, transparent)",
            marginBottom: "32px",
            paddingBottom: "32px",
            borderBottom: "1px solid color-mix(in srgb, var(--foreground, #111) 12%, transparent)",
          }}
        >
          {post.author && (
            <span style={{ fontWeight: 500, color: "var(--foreground, #374151)" }}>{post.author}</span>
          )}
          {post.author && post.publishedAt && <span>&middot;</span>}
          {post.publishedAt && (
            <time>
              {new Date(post.publishedAt).toLocaleDateString("fr-FR", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </time>
          )}
        </div>
      )}

      {/* Featured Image */}
      {showBlogImage && post.featuredImage && (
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
            src={post.featuredImage}
            alt={post.title}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      )}

      {/* Content */}
      {showBlogContent && post.content && (
        <div
          className="tiptap-content prose prose-lg max-w-none"
          dangerouslySetInnerHTML={{ __html: sanitizeHTML(post.content) }}
        />
      )}

      {/* Tags */}
      {showBlogTags && tagsList.length > 0 && (
        <div
          style={{
            marginTop: "48px",
            paddingTop: "32px",
            borderTop: "1px solid color-mix(in srgb, var(--foreground, #111) 12%, transparent)",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {tagsList.map((tag) => (
              <a
                key={tag}
                href={`/blog/tag/${encodeURIComponent(tag)}`}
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
    </article>
  )
}

const pillStyle: React.CSSProperties = {
  display: "inline-block",
  padding: "2px 8px",
  fontSize: "11px",
  fontWeight: 500,
  borderRadius: "4px",
  backgroundColor: "color-mix(in srgb, var(--primary, #3b82f6) 15%, var(--background, #fff))",
  color: "var(--primary, #3b82f6)",
}
