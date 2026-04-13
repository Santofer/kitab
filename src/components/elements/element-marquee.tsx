"use client"

import type { EditorNode, DataSource } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import { useDynamicData } from "@/hooks/use-dynamic-data"
import { QueryItemProvider } from "./query-item-provider"
import { ElementRenderer } from "./element-renderer"

interface ElementMarqueeProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementMarquee({ node, isEditor, children }: ElementMarqueeProps) {
  const s = node.styles
  const p = node.props

  const speed = (p.marqueeSpeed as string) || "30s"
  const direction = (p.marqueeDirection as string) || "left"
  const pauseOnHover = p.marqueePauseOnHover !== false
  const gap = (p.marqueeGap as string) || "24px"
  const fade = !!p.marqueeFade
  const fadeWidth = (p.marqueeFadeWidth as string) || "60px"

  // Query loop
  const ds = p.dataSource as DataSource | undefined
  const { data: queryItems, isDynamic } = useDynamicData(ds)
  const templateChildId = node.children[0]

  const wrapperStyle: React.CSSProperties = {
    width: s.width || "100%",
    overflow: "hidden",
    position: "relative",
    display: "flex",
    alignItems: (s.alignItems as React.CSSProperties["alignItems"]) || "center",
    backgroundColor: s.backgroundColor,
    paddingTop: s.paddingTop,
    paddingBottom: s.paddingBottom,
    paddingLeft: s.paddingLeft,
    paddingRight: s.paddingRight,
    marginTop: s.marginTop,
    marginBottom: s.marginBottom,
    minHeight: s.minHeight,
    borderRadius: s.borderRadius,
    zIndex: s.zIndex,
    // Effects
    opacity: s.opacity,
    boxShadow: s.boxShadow,
    filter: s.filter,
  }

  // In editor mode: show children normally with a badge, no scrolling
  if (isEditor) {
    return (
      <div style={wrapperStyle} className={cn(node.className)} data-node-id={node.id}>
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap,
            width: "100%",
            flexWrap: "wrap",
          }}
        >
          {children}
        </div>
        {/* Marquee badge */}
        <div className="absolute top-1 right-1 z-10 bg-foreground/80 text-background text-[9px] font-medium px-1.5 py-0.5 rounded pointer-events-none">
          {isDynamic ? `Query: ${ds?.model} ×${ds?.limit || 6}` : "Marquee"}
        </div>
      </div>
    )
  }

  // Public mode: duplicate children for seamless loop
  const isReversed = direction === "right"
  const uniqueId = `marquee-${node.id}`

  // Build the items to render (query loop items or static children)
  const renderQueryItems = isDynamic && queryItems.length > 0 && templateChildId
  const queryContent = renderQueryItems ? (
    <>
      {queryItems.map((item, i) => (
        <QueryItemProvider key={item.id || i} item={item} model={ds?.model || "blog"}>
          <ElementRenderer nodeId={templateChildId} isEditor={false} />
        </QueryItemProvider>
      ))}
    </>
  ) : null

  const content = queryContent || children

  return (
    <div
      style={{
        ...wrapperStyle,
        ...(fade ? {
          maskImage: `linear-gradient(to right, transparent, black ${fadeWidth}, black calc(100% - ${fadeWidth}), transparent)`,
          WebkitMaskImage: `linear-gradient(to right, transparent, black ${fadeWidth}, black calc(100% - ${fadeWidth}), transparent)`,
        } : {}),
      }}
      className={cn(node.className)}
      data-node-id={node.id}
    >
      <div
        className={uniqueId}
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          animation: `marquee-scroll-${node.id} ${speed} linear infinite`,
          animationDirection: isReversed ? "reverse" : "normal",
          width: "max-content",
        }}
      >
        {/* Original — paddingRight ensures gap between last item and first of duplicate */}
        <div style={{ display: "flex", gap, alignItems: "center", flexShrink: 0, paddingRight: gap }}>
          {content}
        </div>
        {/* Duplicate for seamless loop — identical sizing for perfect 50% split */}
        <div style={{ display: "flex", gap, alignItems: "center", flexShrink: 0, paddingRight: gap }} aria-hidden="true">
          {content}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes marquee-scroll-${node.id} {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        ${pauseOnHover ? `.${uniqueId}:hover { animation-play-state: paused; }` : ""}
      `}} />
    </div>
  )
}
