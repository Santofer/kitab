"use client"

import type { EditorNode } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"

interface ElementContainerProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementContainer({ node, isEditor, children }: ElementContainerProps) {
  const styles = node.styles

  // When used as an overlay (position: absolute), skip maxWidth/margin defaults
  const isOverlay = styles.position === "absolute"

  // Spread all node styles so border, overflow, etc. pass through
  const containerStyle: React.CSSProperties = {
    ...(styles as React.CSSProperties),
    display: styles.display || "flex",
    flexDirection: (styles.flexDirection as React.CSSProperties["flexDirection"]) || "column",
    gap: styles.gap || "24px",
    width: styles.width || "100%",
    ...(!isOverlay && {
      maxWidth: styles.maxWidth || "1280px",
      marginLeft: styles.marginLeft || "auto",
      marginRight: styles.marginRight || "auto",
    }),
  }

  const Tag = (node.tag || "div") as keyof React.JSX.IntrinsicElements

  return (
    <Tag
      style={containerStyle}
      className={cn(node.className)}
      data-node-id={node.id}
    >
      {children}
    </Tag>
  )
}
