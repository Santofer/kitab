"use client"

import React, { useState } from "react"
import type { EditorNode, DataSource } from "@/types/editor-nodes"
import { useEditorStore } from "@/stores/editor-store"
import { cn } from "@/lib/utils"
import { Lightbox } from "@/components/public/lightbox"
import { useDynamicData } from "@/hooks/use-dynamic-data"
import { QueryItemProvider } from "./query-item-provider"
import { ElementRenderer } from "./element-renderer"

interface ElementFlexProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementFlex({ node, isEditor, children }: ElementFlexProps) {
  const styles = node.styles
  const isGrid = styles.display === "grid"
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const allNodes = useEditorStore((s) => s.nodes)

  const hasLightbox = !isEditor && !!node.props.galleryLightbox

  // Query loop
  const ds = node.props.dataSource as DataSource | undefined
  const { data: queryItems, isDynamic } = useDynamicData(ds)
  const templateChildId = node.children[0]

  // Spread all node styles, then apply sensible defaults only when not set
  const flexStyle: React.CSSProperties = {
    ...(styles as React.CSSProperties),
    display: styles.display || "flex",
    // Only set flex defaults when actually using flexbox (not grid)
    ...(!isGrid ? {
      flexDirection: (styles.flexDirection as React.CSSProperties["flexDirection"]) || "row",
    } : {}),
    // Don't force defaults if styles already define these
    ...(styles.alignItems ? {} : !isGrid ? { alignItems: "center" } : {}),
    ...(styles.gap ? {} : !isGrid ? { gap: "16px" } : {}),
    ...(styles.width ? {} : { width: "100%" }),
  }

  // ---- Editor: show badge for query loop ----
  if (isEditor && isDynamic) {
    return (
      <div
        style={flexStyle}
        className={cn(node.className)}
        data-node-id={node.id}
        data-node-type="flex"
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
        style={flexStyle}
        className={cn(node.className)}
        data-node-id={node.id}
        data-node-type="flex"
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
          style={flexStyle}
          className={cn(node.className)}
          data-node-id={node.id}
          data-node-type="flex"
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

  return (
    <div
      style={flexStyle}
      className={cn(node.className)}
      data-node-id={node.id}
      data-node-type="flex"
    >
      {children}
    </div>
  )
}
