"use client"

import type { EditorNode } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"

interface ElementDividerProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementDivider({ node, isEditor }: ElementDividerProps) {
  const styles = node.styles
  const dividerStyle = node.props.dividerStyle || "solid"

  const hrStyle: React.CSSProperties = {
    width: styles.width || "100%",
    borderTop: "none",
    borderLeft: "none",
    borderRight: "none",
    borderBottomWidth: styles.borderTopWidth || "1px",
    borderBottomStyle: dividerStyle as React.CSSProperties["borderBottomStyle"],
    borderBottomColor: styles.borderColor || "var(--muted, rgba(0,0,0,0.1))",
    marginTop: styles.marginTop || "16px",
    marginRight: styles.marginRight,
    marginBottom: styles.marginBottom || "16px",
    marginLeft: styles.marginLeft,
    paddingTop: styles.paddingTop,
    paddingBottom: styles.paddingBottom,
    opacity: styles.opacity,
    transform: styles.transform,
    filter: styles.filter,
    zIndex: styles.zIndex,
  }

  if (dividerStyle === "gradient") {
    return (
      <div
        style={{
          width: styles.width || "100%",
          height: styles.borderTopWidth || "1px",
          marginTop: styles.marginTop || "16px",
          marginBottom: styles.marginBottom || "16px",
          background: `linear-gradient(90deg, transparent, ${styles.borderColor || "rgba(0,0,0,0.2)"}, transparent)`,
          opacity: styles.opacity,
        }}
        className={cn(node.className)}
        data-node-id={node.id}
      />
    )
  }

  return (
    <hr
      style={hrStyle}
      className={cn(node.className)}
      data-node-id={node.id}
    />
  )
}
