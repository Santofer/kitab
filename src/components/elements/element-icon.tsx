"use client"

import type { EditorNode } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import * as LucideIcons from "lucide-react"

interface ElementIconProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementIcon({ node, isEditor }: ElementIconProps) {
  const iconName = node.props.iconName || "star"
  const iconSize = node.props.iconSize || 24

  const s = node.styles
  const style: React.CSSProperties = {
    color: (node.props.iconColor as string) || s.color || "var(--foreground, currentColor)",
    // Background
    backgroundColor: s.backgroundColor,
    // Spacing
    paddingTop: s.paddingTop,
    paddingRight: s.paddingRight,
    paddingBottom: s.paddingBottom,
    paddingLeft: s.paddingLeft,
    marginTop: s.marginTop,
    marginRight: s.marginRight,
    marginBottom: s.marginBottom,
    marginLeft: s.marginLeft,
    // Border
    borderRadius: s.borderRadius,
    borderWidth: s.borderWidth,
    borderStyle: s.borderStyle as React.CSSProperties["borderStyle"],
    borderColor: s.borderColor,
    // Size
    width: s.width,
    // Effects
    opacity: s.opacity,
    boxShadow: s.boxShadow,
    transform: s.transform,
    filter: s.filter,
    zIndex: s.zIndex,
  }

  // Convert icon name to PascalCase component name
  const pascalName = iconName
    .split("-")
    .map((part: string) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")

  const IconComponent = (LucideIcons as unknown as Record<string, LucideIcons.LucideIcon>)[pascalName]

  if (!IconComponent) {
    return (
      <div
        style={style}
        className={cn("inline-flex items-center justify-center", node.className)}
        data-node-id={node.id}
      >
        <LucideIcons.HelpCircle size={iconSize} />
      </div>
    )
  }

  return (
    <div
      style={style}
      className={cn("inline-flex items-center justify-center", node.className)}
      data-node-id={node.id}
    >
      <IconComponent size={iconSize} />
    </div>
  )
}
