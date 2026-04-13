"use client"

import type { EditorNode } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"

interface ElementSpacerProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementSpacer({ node, isEditor }: ElementSpacerProps) {
  const height = node.props.spacerHeight || node.styles.height || "48px"

  const spacerStyle: React.CSSProperties = {
    width: "100%",
    height,
    opacity: node.styles.opacity,
  }

  if (isEditor) {
    return (
      <div
        style={spacerStyle}
        className={cn(
          "relative border border-dashed border-muted-foreground/20 bg-muted/10 flex items-center justify-center",
          node.className
        )}
        data-node-id={node.id}
      >
        <span className="text-[10px] text-muted-foreground/40 select-none">
          {height}
        </span>
      </div>
    )
  }

  return (
    <div
      style={spacerStyle}
      className={cn(node.className)}
      data-node-id={node.id}
    />
  )
}
