"use client"

import type { EditorNode } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"

interface ElementLinkBlockProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementLinkBlock({ node, isEditor, children }: ElementLinkBlockProps) {
  const styles = node.styles
  const href = node.props.href || "#"
  const target = node.props.target || "_self"

  const linkStyle: React.CSSProperties = {
    display: styles.display || "block",
    textDecoration: styles.textDecoration || "none",
    color: styles.color || "inherit",
    cursor: "pointer",
    width: styles.width,
    borderRadius: styles.borderRadius,
    overflow: styles.overflow,
    transition: styles.transition || "all 0.2s ease",
    zIndex: styles.zIndex,
    // Effects
    opacity: styles.opacity,
    boxShadow: styles.boxShadow,
    transform: styles.transform,
    filter: styles.filter,
  }

  if (isEditor) {
    return (
      <div
        style={linkStyle}
        className={cn(node.className)}
        data-node-id={node.id}
      >
        {children}
      </div>
    )
  }

  return (
    <a
      href={href}
      target={target}
      style={linkStyle}
      className={cn(node.className)}
      data-node-id={node.id}
    >
      {children}
    </a>
  )
}
