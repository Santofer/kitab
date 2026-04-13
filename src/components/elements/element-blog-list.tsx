"use client"

import { useEffect, useState } from "react"
import type { EditorNode } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import { Newspaper, Loader2 } from "lucide-react"
import { useEditorStore } from "@/stores/editor-store"
import { useSiteContext } from "@/contexts/site-context"
import { sanitizeHTML } from "@/lib/sanitize"
import { getCardStyles, type CardStyleType } from "@/lib/card-styles"

interface BlogPost {
  id: string
  title: string
  slug: string
  excerpt?: string
  coverImage?: string
  publishedAt?: string
  category?: string
  content?: string
}

interface ElementBlogListProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementBlogList({ node, isEditor }: ElementBlogListProps) {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const storeSiteId = useEditorStore((s) => s.siteId)
  const { siteId: contextSiteId } = useSiteContext()
  const siteId = storeSiteId || contextSiteId

  const layout = (node.props.blogLayout as string) || "grid"
  const limit = (node.props.blogLimit as number) || 6
  const showExcerpt = node.props.blogShowExcerpt !== false
  const showImage = node.props.blogShowImage !== false
  const showDate = node.props.blogShowDate !== false
  const filterCategory = (node.props.blogCategory as string) || ""
  const filterFeatured = node.props.blogFeatured === true
  const sortOrder = (node.props.blogSort as string) || "newest"

  // Card styling props
  const cardStyle = (node.props.cardStyle as CardStyleType) || "bordered"
  const aspectRatio = (node.props.cardAspectRatio as string) || "16/9"
  const borderRadius = (node.props.cardBorderRadius as string) || "lg"
  const borderWidth = (node.props.cardBorderWidth as string) || "1"
  const cardBgColor = (node.props.cardBgColor as string) || ""
  const titleSize = (node.props.titleSize as string) || "base"

  const RADIUS_MAP: Record<string, string> = { none: "0px", sm: "4px", md: "8px", lg: "12px", xl: "16px" }
  const radiusValue = RADIUS_MAP[borderRadius] || "12px"
  const TITLE_SIZE_MAP: Record<string, string> = { sm: "0.875rem", base: "1rem", lg: "1.125rem", xl: "1.25rem" }
  const titleSizeValue = TITLE_SIZE_MAP[titleSize] || "1rem"

  // Fetch posts in published mode
  useEffect(() => {
    if (isEditor) return
    if (!siteId) return
    setLoading(true)
    setCurrentPage(1)
    let url = `/api/blog/public?siteId=${siteId}&limit=${limit}&page=1&sort=${sortOrder}${layout === "full" ? "&full=true" : ""}`
    if (filterFeatured) url += "&featured=true"
    if (filterCategory) url += `&category=${encodeURIComponent(filterCategory)}`
    fetch(url)
      .then((r) => r.ok ? r.json() : { posts: [], total: 0 })
      .then((data) => {
        setPosts(data.posts || [])
        setTotalItems(data.total || 0)
      })
      .catch(() => { setPosts([]); setTotalItems(0) })
      .finally(() => setLoading(false))
  }, [isEditor, siteId, limit, layout, filterCategory, filterFeatured, sortOrder])

  const hasMore = posts.length < totalItems

  const handleLoadMore = () => {
    if (loadingMore || !hasMore || !siteId) return
    setLoadingMore(true)
    const nextPage = currentPage + 1
    let url = `/api/blog/public?siteId=${siteId}&limit=${limit}&page=${nextPage}&sort=${sortOrder}${layout === "full" ? "&full=true" : ""}`
    if (filterFeatured) url += "&featured=true"
    if (filterCategory) url += `&category=${encodeURIComponent(filterCategory)}`
    fetch(url)
      .then((r) => r.ok ? r.json() : { posts: [] })
      .then((data) => {
        setPosts((prev) => [...prev, ...(data.posts || [])])
        setCurrentPage(nextPage)
      })
      .catch(() => {})
      .finally(() => setLoadingMore(false))
  }

  const s = node.styles
  const wrapperStyle: React.CSSProperties = {
    width: s.width || "100%",
    maxWidth: s.maxWidth,
    paddingTop: s.paddingTop,
    paddingRight: s.paddingRight,
    paddingBottom: s.paddingBottom,
    paddingLeft: s.paddingLeft,
    marginTop: s.marginTop,
    marginBottom: s.marginBottom,
    fontFamily: "var(--gs-font-body, inherit)",
    opacity: s.opacity,
  }

  // Editor placeholder
  if (isEditor) {
    return (
      <div
        style={wrapperStyle}
        className={cn("w-full", node.className)}
        data-node-id={node.id}
      >
        <div className="border-2 border-dashed border-muted-foreground/20 rounded-lg p-6">
          <div className="flex items-center gap-2 text-muted-foreground mb-3">
            <Newspaper className="h-5 w-5" />
            <span className="text-sm font-medium">Blog List</span>
            <span className="text-xs text-muted-foreground/60 ml-auto">{layout} · {cardStyle} · {limit} posts</span>
          </div>
          <div className={cn(
            "gap-4",
            layout === "grid" ? "grid grid-cols-3" : "flex flex-col"
          )}>
            {Array.from({ length: Math.min(limit, 3) }).map((_, i) => (
              <div key={i} className="rounded-md bg-muted/30 p-3 space-y-2">
                {showImage && <div className="aspect-video bg-muted/50 rounded" />}
                <div className="h-3 w-3/4 bg-muted/50 rounded" />
                {showExcerpt && <div className="h-2 w-full bg-muted/30 rounded" />}
                {showDate && <div className="h-2 w-1/3 bg-muted/30 rounded" />}
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // Published mode
  if (loading) {
    return (
      <div style={wrapperStyle} className={cn("flex items-center justify-center py-12", node.className)} data-node-id={node.id}>
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (posts.length === 0) {
    return (
      <div style={wrapperStyle} className={cn("text-center py-12 text-muted-foreground", node.className)} data-node-id={node.id}>
        <p className="text-sm">No blog posts yet.</p>
      </div>
    )
  }

  // Full layout mode: render the first post's full content inline
  if (layout === "full" && posts.length > 0) {
    const post = posts[0]
    return (
      <div style={wrapperStyle} className={cn("w-full", node.className)} data-node-id={node.id}>
        <article style={{ maxWidth: "720px", marginLeft: "auto", marginRight: "auto" }}>
          {showImage && post.coverImage && (
            <div className="aspect-video rounded-lg overflow-hidden mb-6">
              <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" loading="lazy" />
            </div>
          )}
          <a href={`/blog/${post.slug}`} style={{ textDecoration: "none" }}>
            <h3 className="text-2xl font-bold mb-2" style={{ color: "var(--foreground, #0a0a0a)", fontFamily: "var(--gs-font-heading, inherit)" }}>{post.title}</h3>
          </a>
          {showDate && post.publishedAt && (
            <p className="text-sm mb-4" style={{ color: "color-mix(in srgb, var(--foreground, #0a0a0a) 45%, transparent)" }}>
              {new Date(post.publishedAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          )}
          {post.content ? (
            <div className="tiptap-content prose prose-lg max-w-none" style={{ color: "var(--foreground, #0a0a0a)" }} dangerouslySetInnerHTML={{ __html: sanitizeHTML(post.content) }} />
          ) : post.excerpt ? (
            <p className="text-base" style={{ color: "color-mix(in srgb, var(--foreground, #0a0a0a) 70%, transparent)" }}>{post.excerpt}</p>
          ) : null}
        </article>
      </div>
    )
  }

  const cs = getCardStyles(cardStyle, { borderRadius: radiusValue, cardBgColor, titleSizeValue, aspectRatio, borderWidth })
  const textColor = cs.isOverlay ? "#fff" : "var(--foreground, #0a0a0a)"
  const subtextColor = cs.isOverlay ? "rgba(255,255,255,0.7)" : "color-mix(in srgb, var(--foreground, #0a0a0a) 60%, transparent)"
  const dateColor = cs.isOverlay ? "rgba(255,255,255,0.6)" : "color-mix(in srgb, var(--foreground, #0a0a0a) 40%, transparent)"

  return (
    <div style={wrapperStyle} className={cn("w-full", node.className)} data-node-id={node.id}>
      <div className={cn(
        "gap-6",
        layout === "grid"
          ? (cs.isHorizontal ? "grid grid-cols-1 md:grid-cols-2 gap-6" : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3")
          : "flex flex-col"
      )}>
        {posts.map((post) => (
          <a
            key={post.id}
            href={`/blog/${post.slug}`}
            className={cn(cs.containerClassName, cs.hoverClassName)}
            style={cs.containerStyle}
          >
            {/* Overlay: image is absolutely positioned behind content */}
            {cs.isOverlay && showImage && post.coverImage && (
              <div style={cs.imageContainerStyle}>
                <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" />
              </div>
            )}

            {/* Normal / Horizontal: image in flow */}
            {!cs.isOverlay && showImage && post.coverImage && (
              <div style={cs.imageContainerStyle}>
                <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" />
              </div>
            )}

            <div style={cs.contentStyle}>
              <h3 className="font-semibold" style={{ color: textColor, fontFamily: "var(--gs-font-heading, inherit)", fontSize: titleSizeValue }}>{post.title}</h3>
              {showExcerpt && post.excerpt && (
                <p className="text-sm mt-1 line-clamp-2" style={{ color: subtextColor }}>{post.excerpt}</p>
              )}
              {showDate && post.publishedAt && (
                <p className="text-xs mt-2" style={{ color: dateColor }}>
                  {new Date(post.publishedAt).toLocaleDateString()}
                </p>
              )}
            </div>
          </a>
        ))}
      </div>

      {/* Load More */}
      {hasMore && (
        <div style={{ display: "flex", justifyContent: "center", marginTop: "32px" }}>
          <button
            onClick={handleLoadMore}
            disabled={loadingMore}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 24px",
              fontSize: "14px",
              fontWeight: 500,
              borderRadius: "8px",
              border: "1px solid color-mix(in srgb, var(--foreground, #111) 15%, transparent)",
              backgroundColor: "var(--background, #fff)",
              color: "var(--foreground, #111)",
              cursor: loadingMore ? "wait" : "pointer",
              opacity: loadingMore ? 0.7 : 1,
              transition: "all 0.2s",
            }}
          >
            {loadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
            {loadingMore ? "Chargement..." : "Voir plus"}
          </button>
        </div>
      )}
    </div>
  )
}
