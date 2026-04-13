"use client"

import { useEffect, useState } from "react"
import type { EditorNode } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import { Briefcase, Loader2 } from "lucide-react"
import * as LucideIcons from "lucide-react"
import { useEditorStore } from "@/stores/editor-store"
import { useSiteContext } from "@/contexts/site-context"
import { getCardStyles, type CardStyleType } from "@/lib/card-styles"

interface ServiceItem {
  id: string
  title: string
  description: string
  icon?: string
  slug?: string
  coverImage?: string
  category?: string
}

interface ElementServicesListProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

function getIcon(name: string): LucideIcons.LucideIcon | null {
  const pascalName = name
    .split("-")
    .map((part: string) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")
  return (LucideIcons as unknown as Record<string, LucideIcons.LucideIcon>)[pascalName] || null
}

export function ElementServicesList({ node, isEditor }: ElementServicesListProps) {
  const [dynamicItems, setDynamicItems] = useState<ServiceItem[]>([])
  const [loading, setLoading] = useState(false)
  const storeSiteId = useEditorStore((s) => s.siteId)
  const { siteId: contextSiteId } = useSiteContext()
  const siteId = storeSiteId || contextSiteId

  const isDynamic = node.props.servicesDynamic !== false // default true
  const layout = (node.props.servicesLayout as string) || "grid"
  const limit = (node.props.servicesLimit as number) || 6
  const sortOrder = (node.props.servicesSort as string) || "manual"
  const filterCategory = (node.props.servicesCategory as string) || ""
  const filterFeatured = node.props.servicesFeatured === true
  const showImage = node.props.servicesShowImage === true
  const showIcon = node.props.servicesShowIcon !== false

  // Card styling props
  const cardStyle = (node.props.cardStyle as CardStyleType) || "bordered"
  const aspectRatio = (node.props.cardAspectRatio as string) || "16/9"
  const borderRadius = (node.props.cardBorderRadius as string) || "lg"
  const borderWidth = (node.props.cardBorderWidth as string) || "1"
  const cardBgColor = (node.props.cardBgColor as string) || ""
  const titleSize = (node.props.titleSize as string) || "lg"

  const RADIUS_MAP: Record<string, string> = { none: "0px", sm: "4px", md: "8px", lg: "12px", xl: "16px" }
  const radiusValue = RADIUS_MAP[borderRadius] || "12px"
  const TITLE_SIZE_MAP: Record<string, string> = { sm: "0.875rem", base: "1rem", lg: "1.125rem", xl: "1.25rem" }
  const titleSizeValue = TITLE_SIZE_MAP[titleSize] || "1.125rem"

  // Static items (legacy mode)
  const staticItems = (node.props.serviceItems as ServiceItem[]) || []

  // Fetch services dynamically
  useEffect(() => {
    if (!isDynamic) return
    if (isEditor) return
    if (!siteId) return
    setLoading(true)
    let url = `/api/services/public?siteId=${siteId}&limit=${limit}&sort=${sortOrder}`
    if (filterFeatured) url += "&featured=true"
    if (filterCategory) url += `&category=${encodeURIComponent(filterCategory)}`
    fetch(url)
      .then((r) => r.ok ? r.json() : { services: [] })
      .then((data) => setDynamicItems(data.services || []))
      .catch(() => setDynamicItems([]))
      .finally(() => setLoading(false))
  }, [isDynamic, isEditor, siteId, limit, sortOrder, filterCategory, filterFeatured])

  const items = isDynamic ? dynamicItems : staticItems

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
    if (isDynamic) {
      return (
        <div style={wrapperStyle} className={cn("w-full", node.className)} data-node-id={node.id}>
          <div className="border-2 border-dashed border-muted-foreground/20 rounded-lg p-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-3">
              <Briefcase className="h-5 w-5" />
              <span className="text-sm font-medium">Services (Dynamic)</span>
              <span className="text-xs text-muted-foreground/60 ml-auto">{layout} · {cardStyle} · {limit} items</span>
            </div>
            <div className={cn("gap-4", layout === "list" ? "flex flex-col" : "grid grid-cols-3")}>
              {Array.from({ length: Math.min(limit, 3) }).map((_, i) => (
                <div key={i} className="rounded-md bg-muted/30 p-3 space-y-2">
                  {showIcon && <div className="h-8 w-8 bg-muted/50 rounded" />}
                  {showImage && <div className="aspect-video bg-muted/50 rounded" />}
                  <div className="h-3 w-3/4 bg-muted/50 rounded" />
                  <div className="h-2 w-full bg-muted/30 rounded" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )
    }

    // Static mode editor placeholder
    if (staticItems.length === 0) {
      return (
        <div style={wrapperStyle} className={cn("w-full", node.className)} data-node-id={node.id}>
          <div className="border-2 border-dashed border-muted-foreground/20 rounded-lg p-6 text-center">
            <Briefcase className="h-8 w-8 mx-auto text-muted-foreground/40 mb-2" />
            <p className="text-sm text-muted-foreground">Services List</p>
            <p className="text-xs text-muted-foreground/60 mt-1">Add services in the props panel</p>
          </div>
        </div>
      )
    }
  }

  // Published mode - loading
  if (isDynamic && !isEditor && loading) {
    return (
      <div style={wrapperStyle} className={cn("flex items-center justify-center py-12", node.className)} data-node-id={node.id}>
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  // Published mode - empty
  if (!isEditor && items.length === 0) {
    return (
      <div style={wrapperStyle} className={cn("text-center py-12 text-muted-foreground", node.className)} data-node-id={node.id}>
        <p className="text-sm">No services available.</p>
      </div>
    )
  }

  const cs = getCardStyles(cardStyle, { borderRadius: radiusValue, cardBgColor, titleSizeValue, aspectRatio, borderWidth })
  const textColor = cs.isOverlay ? "#fff" : "var(--foreground, #0a0a0a)"
  const subtextColor = cs.isOverlay ? "rgba(255,255,255,0.7)" : "color-mix(in srgb, var(--foreground, #0a0a0a) 60%, transparent)"
  const categoryColor = cs.isOverlay ? "rgba(255,255,255,0.8)" : "var(--primary, #0a0a0a)"

  return (
    <div style={wrapperStyle} className={cn("w-full", node.className)} data-node-id={node.id}>
      <div className={cn(
        "gap-6",
        layout === "list"
          ? "flex flex-col"
          : cs.isHorizontal
            ? "grid grid-cols-1 md:grid-cols-2"
            : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
      )}>
        {items.map((item) => {
          const IconComp = item.icon && showIcon ? getIcon(item.icon) : null
          const isLinked = isDynamic && item.slug

          return (
            <a
              key={item.id}
              href={isLinked ? `/services/${item.slug}` : undefined}
              className={cn(cs.containerClassName, cs.hoverClassName)}
              style={cs.containerStyle}
            >
              {/* Overlay: image absolutely positioned */}
              {cs.isOverlay && showImage && item.coverImage && (
                <div style={cs.imageContainerStyle}>
                  <img src={item.coverImage} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" />
                </div>
              )}

              {/* Normal / Horizontal: image in flow */}
              {!cs.isOverlay && showImage && item.coverImage && (
                <div style={cs.imageContainerStyle}>
                  <img src={item.coverImage} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" />
                </div>
              )}

              <div style={{ ...cs.contentStyle, ...((!showImage || !item.coverImage) && !cs.isOverlay ? { padding: "24px" } : {}) }}>
                {!cs.isOverlay && IconComp && (
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center mb-4"
                    style={{ background: "color-mix(in srgb, var(--primary, #0a0a0a) 10%, transparent)" }}
                  >
                    <IconComp size={24} style={{ color: "var(--primary, #0a0a0a)" }} />
                  </div>
                )}
                <h3
                  className="font-semibold mb-2"
                  style={{
                    color: textColor,
                    fontFamily: "var(--gs-font-heading, inherit)",
                    fontSize: titleSizeValue,
                  }}
                >
                  {item.title}
                </h3>
                {item.category && isDynamic && (
                  <p className="text-xs font-medium mb-2" style={{ color: categoryColor }}>{item.category}</p>
                )}
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: subtextColor }}
                >
                  {item.description}
                </p>
              </div>
            </a>
          )
        })}
      </div>
    </div>
  )
}
