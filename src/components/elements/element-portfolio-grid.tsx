"use client"

import { useEffect, useState, useRef } from "react"
import type { EditorNode } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import { GalleryVerticalEnd, Loader2, ChevronLeft, ChevronRight } from "lucide-react"
import { useEditorStore } from "@/stores/editor-store"
import { useSiteContext } from "@/contexts/site-context"
import { sanitizeHTML } from "@/lib/sanitize"
import { getCardStyles, type CardStyleType } from "@/lib/card-styles"

interface PortfolioProject {
  id: string
  title: string
  slug: string
  description?: string
  coverImage?: string
  category?: string
  url?: string
}

interface ElementPortfolioGridProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementPortfolioGrid({ node, isEditor }: ElementPortfolioGridProps) {
  const [projects, setProjects] = useState<PortfolioProject[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const scrollRef = useRef<HTMLDivElement>(null)
  const storeSiteId = useEditorStore((s) => s.siteId)
  const { siteId: contextSiteId } = useSiteContext()
  const siteId = storeSiteId || contextSiteId

  const layout = (node.props.portfolioLayout as string) || "grid"
  const limit = (node.props.portfolioLimit as number) || 6
  const showDescription = node.props.portfolioShowDescription !== false
  const filterCategory = (node.props.portfolioCategory as string) || ""
  const filterFeatured = node.props.portfolioFeatured === true
  const sortOrder = (node.props.portfolioSort as string) || "manual"

  // Card styling props
  const cardStyle = (node.props.cardStyle as CardStyleType) || "bordered"
  const aspectRatio = (node.props.cardAspectRatio as string) || "4/3"
  const borderRadius = (node.props.cardBorderRadius as string) || "lg"
  const borderWidth = (node.props.cardBorderWidth as string) || "1"
  const cardBgColor = (node.props.cardBgColor as string) || ""
  const titleSize = (node.props.titleSize as string) || "base"

  const RADIUS_MAP: Record<string, string> = { none: "0px", sm: "4px", md: "8px", lg: "12px", xl: "16px" }
  const radiusValue = RADIUS_MAP[borderRadius] || "12px"
  const TITLE_SIZE_MAP: Record<string, string> = { sm: "0.875rem", base: "1rem", lg: "1.125rem", xl: "1.25rem" }
  const titleSizeValue = TITLE_SIZE_MAP[titleSize] || "1rem"

  // Fetch projects in published mode
  useEffect(() => {
    if (isEditor) return
    if (!siteId) return
    setLoading(true)
    setCurrentPage(1)
    let url = `/api/portfolio/public?siteId=${siteId}&limit=${limit}&page=1&sort=${sortOrder}${layout === "full" ? "&full=true" : ""}`
    if (filterFeatured) url += "&featured=true"
    if (filterCategory) url += `&category=${encodeURIComponent(filterCategory)}`
    fetch(url)
      .then((r) => r.ok ? r.json() : { projects: [], total: 0 })
      .then((data) => {
        setProjects(data.projects || [])
        setTotalItems(data.total || 0)
      })
      .catch(() => { setProjects([]); setTotalItems(0) })
      .finally(() => setLoading(false))
  }, [isEditor, siteId, limit, layout, filterCategory, filterFeatured, sortOrder])

  const hasMore = projects.length < totalItems

  const handleLoadMore = () => {
    if (loadingMore || !hasMore || !siteId) return
    setLoadingMore(true)
    const nextPage = currentPage + 1
    let url = `/api/portfolio/public?siteId=${siteId}&limit=${limit}&page=${nextPage}&sort=${sortOrder}${layout === "full" ? "&full=true" : ""}`
    if (filterFeatured) url += "&featured=true"
    if (filterCategory) url += `&category=${encodeURIComponent(filterCategory)}`
    fetch(url)
      .then((r) => r.ok ? r.json() : { projects: [] })
      .then((data) => {
        setProjects((prev) => [...prev, ...(data.projects || [])])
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

  // Carousel scroll helpers
  const scrollCarousel = (direction: "left" | "right") => {
    if (!scrollRef.current) return
    const scrollAmount = 340
    scrollRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    })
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
            <GalleryVerticalEnd className="h-5 w-5" />
            <span className="text-sm font-medium">Portfolio Grid</span>
            <span className="text-xs text-muted-foreground/60 ml-auto">{layout} · {cardStyle} · {limit} projects</span>
          </div>
          <div className={layout === "carousel" ? "flex gap-4 overflow-hidden" : "grid grid-cols-3 gap-4"}>
            {Array.from({ length: Math.min(limit, 3) }).map((_, i) => (
              <div key={i} className={cn("rounded-md bg-muted/30 space-y-2", layout === "carousel" && "flex-shrink-0 w-[280px]")}>
                <div className="aspect-[4/3] bg-muted/50 rounded-t" />
                <div className="p-2 space-y-1">
                  <div className="h-3 w-3/4 bg-muted/50 rounded" />
                  {showDescription && <div className="h-2 w-full bg-muted/30 rounded" />}
                </div>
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

  if (projects.length === 0) {
    return (
      <div style={wrapperStyle} className={cn("text-center py-12 text-muted-foreground", node.className)} data-node-id={node.id}>
        <p className="text-sm">No portfolio projects yet.</p>
      </div>
    )
  }

  // Full layout mode
  if (layout === "full" && projects.length > 0) {
    const project = projects[0]
    return (
      <div style={wrapperStyle} className={cn("w-full", node.className)} data-node-id={node.id}>
        <article style={{ maxWidth: "720px", marginLeft: "auto", marginRight: "auto" }}>
          {project.coverImage && (
            <div className="aspect-video rounded-lg overflow-hidden mb-6">
              <img src={project.coverImage} alt={project.title} className="w-full h-full object-cover" loading="lazy" />
            </div>
          )}
          <a href={`/portfolio/${project.slug}`} style={{ textDecoration: "none" }}>
            <h3 className="text-2xl font-bold mb-2" style={{ color: "var(--foreground, #0a0a0a)", fontFamily: "var(--gs-font-heading, inherit)" }}>{project.title}</h3>
          </a>
          {project.category && (
            <p className="text-sm font-medium mb-4" style={{ color: "var(--primary, #0d9488)" }}>{project.category}</p>
          )}
          {project.description && (
            <div className="tiptap-content prose prose-lg max-w-none" style={{ color: "var(--foreground, #0a0a0a)" }} dangerouslySetInnerHTML={{ __html: sanitizeHTML(project.description) }} />
          )}
        </article>
      </div>
    )
  }

  const cs = getCardStyles(cardStyle, { borderRadius: radiusValue, cardBgColor, titleSizeValue, aspectRatio, borderWidth })
  const textColor = cs.isOverlay ? "#fff" : "var(--foreground, #0a0a0a)"
  const subtextColor = cs.isOverlay ? "rgba(255,255,255,0.7)" : "color-mix(in srgb, var(--foreground, #0a0a0a) 60%, transparent)"
  const categoryColor = cs.isOverlay ? "rgba(255,255,255,0.8)" : "var(--primary, #0a0a0a)"

  // Carousel layout
  if (layout === "carousel") {
    return (
      <div style={{ ...wrapperStyle, position: "relative" }} className={cn("w-full", node.className)} data-node-id={node.id}>
        {/* Navigation arrows */}
        <button
          onClick={() => scrollCarousel("left")}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
          style={{
            background: "var(--background, #fff)",
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            marginLeft: "-5px",
          }}
          aria-label="Previous"
        >
          <ChevronLeft className="h-5 w-5" style={{ color: "var(--foreground, #111)" }} />
        </button>
        <button
          onClick={() => scrollCarousel("right")}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
          style={{
            background: "var(--background, #fff)",
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            marginRight: "-5px",
          }}
          aria-label="Next"
        >
          <ChevronRight className="h-5 w-5" style={{ color: "var(--foreground, #111)" }} />
        </button>

        <div
          ref={scrollRef}
          className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            WebkitOverflowScrolling: "touch",
          }}
        >
          <style>{`[data-node-id="${node.id}"] .flex::-webkit-scrollbar { display: none; }`}</style>
          {projects.map((project) => (
            <a
              key={project.id}
              href={project.url || `/portfolio/${project.slug}`}
              target={project.url ? "_blank" : undefined}
              rel={project.url ? "noopener noreferrer" : undefined}
              className={cn("snap-start flex-shrink-0", cs.containerClassName, cs.hoverClassName)}
              style={{ ...cs.containerStyle, width: "320px" }}
            >
              {project.coverImage && (
                <div style={{ ...cs.imageContainerStyle, ...(cs.isOverlay ? {} : {}) }}>
                  <img src={project.coverImage} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" />
                </div>
              )}
              <div style={cs.contentStyle}>
                {project.category && (
                  <p className="text-xs font-medium mb-1" style={{ color: categoryColor }}>{project.category}</p>
                )}
                <h3 className="font-semibold" style={{ color: textColor, fontFamily: "var(--gs-font-heading, inherit)", fontSize: titleSizeValue }}>{project.title}</h3>
                {showDescription && project.description && (
                  <p className="text-sm mt-1 line-clamp-2" style={{ color: subtextColor }}>{project.description}</p>
                )}
              </div>
            </a>
          ))}
        </div>
      </div>
    )
  }

  // Grid / Masonry layout
  return (
    <div style={wrapperStyle} className={cn("w-full", node.className)} data-node-id={node.id}>
      <div className={cn(
        "gap-6",
        cs.isHorizontal ? "grid grid-cols-1 md:grid-cols-2" : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
      )}>
        {projects.map((project) => (
          <a
            key={project.id}
            href={project.url || `/portfolio/${project.slug}`}
            target={project.url ? "_blank" : undefined}
            rel={project.url ? "noopener noreferrer" : undefined}
            className={cn(cs.containerClassName, cs.hoverClassName)}
            style={cs.containerStyle}
          >
            {/* Overlay: image absolutely positioned */}
            {cs.isOverlay && project.coverImage && (
              <div style={cs.imageContainerStyle}>
                <img src={project.coverImage} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" />
              </div>
            )}

            {/* Normal / Horizontal: image in flow */}
            {!cs.isOverlay && project.coverImage && (
              <div style={cs.imageContainerStyle}>
                <img src={project.coverImage} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" />
              </div>
            )}

            <div style={cs.contentStyle}>
              {project.category && (
                <p className="text-xs font-medium mb-1" style={{ color: categoryColor }}>{project.category}</p>
              )}
              <h3 className="font-semibold" style={{ color: textColor, fontFamily: "var(--gs-font-heading, inherit)", fontSize: titleSizeValue }}>{project.title}</h3>
              {showDescription && project.description && (
                <p className="text-sm mt-1 line-clamp-2" style={{ color: subtextColor }}>{project.description}</p>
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
