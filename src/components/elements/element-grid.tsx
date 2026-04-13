"use client"

import React, { useState, useEffect, useCallback } from "react"
import type { EditorNode, DataSource } from "@/types/editor-nodes"
import { useEditorStore } from "@/stores/editor-store"
import { cn } from "@/lib/utils"
import { Lightbox } from "@/components/public/lightbox"
import { useDynamicData } from "@/hooks/use-dynamic-data"
import { QueryItemProvider } from "./query-item-provider"
import { ElementRenderer } from "./element-renderer"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface ElementGridProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementGrid({ node, isEditor, children }: ElementGridProps) {
  const styles = node.styles
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const allNodes = useEditorStore((s) => s.nodes)

  const hasLightbox = !isEditor && !!node.props.galleryLightbox
  const isSlideshow = !!node.props.gallerySlideshow && !isEditor
  const [activeSlide, setActiveSlide] = useState(0)
  const childCount = node.children.length

  const goNext = useCallback(() => {
    setActiveSlide((prev) => (prev + 1) % childCount)
  }, [childCount])

  const goPrev = useCallback(() => {
    setActiveSlide((prev) => (prev - 1 + childCount) % childCount)
  }, [childCount])

  useEffect(() => {
    if (!isSlideshow || childCount === 0) return
    const interval = parseInt(String(node.props.slideshowInterval || "5"), 10) * 1000
    if (interval <= 0) return
    const timer = setInterval(goNext, interval)
    return () => clearInterval(timer)
  }, [isSlideshow, childCount, node.props.slideshowInterval, goNext])

  // Query loop
  const ds = node.props.dataSource as DataSource | undefined
  const { data: queryItems, isDynamic } = useDynamicData(ds)
  const templateChildId = node.children[0]

  // Spread all node styles so properties like gridColumn, border-*, etc. pass through
  const gridStyle: React.CSSProperties = {
    ...(styles as React.CSSProperties),
    display: "grid",
    gridTemplateColumns: styles.gridTemplateColumns || "repeat(3, 1fr)",
    gap: styles.gap || "24px",
    width: styles.width || "100%",
    // Apply gridTemplateRows from styles (already spread, but set explicitly for clarity)
    ...(styles.gridTemplateRows ? { gridTemplateRows: styles.gridTemplateRows as string } : {}),
    // Apply gridTemplateAreas from props if set
    ...((node.props.gridTemplateAreas as string) ? { gridTemplateAreas: node.props.gridTemplateAreas as string } : {}),
  }

  // ---- Editor: show badge for query loop ----
  if (isEditor && isDynamic) {
    return (
      <div
        style={gridStyle}
        className={cn(node.className)}
        data-node-id={node.id}
        data-node-type="grid"
      >
        {children}
        <div className="absolute top-1 right-1 z-10 bg-blue-500/90 text-white text-[9px] font-medium px-1.5 py-0.5 rounded pointer-events-none">
          Query: {ds?.model} ×{ds?.limit || 6}
        </div>
      </div>
    )
  }

  // ---- Public: query loop rendering ----
  if (!isEditor && isDynamic && queryItems.length > 0 && templateChildId) {
    return (
      <div
        style={gridStyle}
        className={cn(node.className)}
        data-node-id={node.id}
        data-node-type="grid"
      >
        {queryItems.map((item, i) => (
          <QueryItemProvider key={item.id || i} item={item} model={ds?.model || "blog"}>
            <ElementRenderer nodeId={templateChildId} isEditor={false} />
          </QueryItemProvider>
        ))}
      </div>
    )
  }

  // Collect image children for lightbox
  if (hasLightbox) {
    const imageNodes = node.children
      .map((id) => allNodes[id])
      .filter((n): n is EditorNode => !!n && n.type === "image")
    const images = imageNodes
      .map((n) => ({
        src: (n.props.src as string) || "",
        alt: (n.props.alt as string) || "",
      }))
      .filter((img) => img.src)

    if (images.length > 0) {
      let imgIdx = 0
      const wrappedChildren = React.Children.map(children, (child, i) => {
        const childNode = allNodes[node.children[i]]
        if (childNode?.type === "image") {
          const currentIdx = imgIdx++
          return (
            <div
              onClick={() => setLightboxIndex(currentIdx)}
              style={{ cursor: "pointer" }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") setLightboxIndex(currentIdx)
              }}
            >
              {child}
            </div>
          )
        }
        return child
      })

      return (
        <div
          style={gridStyle}
          className={cn(node.className)}
          data-node-id={node.id}
          data-node-type="grid"
        >
          {wrappedChildren}
          {lightboxIndex !== null && (
            <Lightbox
              images={images}
              initialIndex={lightboxIndex}
              onClose={() => setLightboxIndex(null)}
            />
          )}
        </div>
      )
    }
  }

  // ---- Public: slideshow mode ----
  if (isSlideshow && childCount > 0) {
    const slideshowContainerStyle: React.CSSProperties = {
      ...(styles as React.CSSProperties),
      display: "block",
      position: "relative",
      overflow: "hidden",
      width: styles.width || "100%",
    }
    // Remove grid-specific properties
    delete slideshowContainerStyle.gridTemplateColumns
    delete slideshowContainerStyle.gap

    return (
      <div
        style={slideshowContainerStyle}
        className={cn(node.className)}
        data-node-id={node.id}
        data-node-type="grid"
      >
        {/* Slide track */}
        <div
          style={{
            display: "flex",
            transition: "transform 0.5s ease",
            transform: `translateX(-${activeSlide * 100}%)`,
          }}
        >
          {React.Children.map(children, (child) => (
            <div style={{ minWidth: "100%", flexShrink: 0 }}>{child}</div>
          ))}
        </div>

        {/* Prev / Next arrows */}
        {childCount > 1 && (
          <>
            <button
              onClick={goPrev}
              aria-label="Previous slide"
              style={{
                position: "absolute",
                left: 12,
                top: "50%",
                transform: "translateY(-50%)",
                background: "rgba(0,0,0,0.45)",
                color: "#fff",
                border: "none",
                borderRadius: "50%",
                width: 36,
                height: 36,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                zIndex: 2,
              }}
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={goNext}
              aria-label="Next slide"
              style={{
                position: "absolute",
                right: 12,
                top: "50%",
                transform: "translateY(-50%)",
                background: "rgba(0,0,0,0.45)",
                color: "#fff",
                border: "none",
                borderRadius: "50%",
                width: 36,
                height: 36,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                zIndex: 2,
              }}
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}

        {/* Dot indicators */}
        {childCount > 1 && (
          <div
            style={{
              position: "absolute",
              bottom: 12,
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              gap: 6,
              zIndex: 2,
            }}
          >
            {Array.from({ length: childCount }).map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveSlide(i)}
                aria-label={`Go to slide ${i + 1}`}
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  border: "none",
                  background: i === activeSlide ? "#fff" : "rgba(255,255,255,0.45)",
                  cursor: "pointer",
                  padding: 0,
                  transition: "background 0.2s",
                }}
              />
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div
      style={gridStyle}
      className={cn(node.className)}
      data-node-id={node.id}
      data-node-type="grid"
    >
      {children}
    </div>
  )
}
