"use client"

import { useCallback, useRef, useEffect } from "react"
import type { EditorNode } from "@/types/editor-nodes"
import { useEditorStore } from "@/stores/editor-store"
import { cn } from "@/lib/utils"
import { useDetailPage } from "@/lib/detail-page-context"
import { resolveVariable } from "@/lib/template-variable-resolver"

interface ElementButtonProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementButton({ node, isEditor }: ElementButtonProps) {
  const { editingNodeId, setEditingNode, updateNodeProps, pushHistory } = useEditorStore()
  const ref = useRef<HTMLElement>(null)
  const isEditing = isEditor && editingNodeId === node.id
  const detail = useDetailPage()

  let text = (node.props.text as string) || "Button"
  let href = (node.props.href as string) || "#"
  const variant = node.props.variant || "primary"
  const size = node.props.size || "md"

  // Resolve variable binding in public mode
  if (!isEditor && detail) {
    const binding = node.props.variableBinding as string | undefined
    if (binding) {
      const resolved = resolveVariable(binding, detail, node.props.variableFormat as string | undefined)
      if (resolved) text = resolved
    }
  }

  const baseStyles = "inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 cursor-pointer"

  const sizeStyles = {
    sm: "px-4 py-2 text-xs",
    md: "px-6 py-3 text-sm",
    lg: "px-8 py-4 text-base",
  }

  // Build inline styles directly from node.styles — no accent color indirection
  const s = node.styles
  const inlineStyle: React.CSSProperties = {
    fontSize: s.fontSize,
    fontWeight: s.fontWeight || "500",
    fontFamily: s.fontFamily || "var(--gs-font-body, inherit)",
    borderRadius: s.borderRadius || "8px",
    marginTop: s.marginTop,
    marginBottom: s.marginBottom,
    marginLeft: s.marginLeft,
    marginRight: s.marginRight,
    paddingTop: s.paddingTop,
    paddingBottom: s.paddingBottom,
    paddingLeft: s.paddingLeft,
    paddingRight: s.paddingRight,
    letterSpacing: s.letterSpacing,
    width: s.width,
    whiteSpace: s.whiteSpace as React.CSSProperties["whiteSpace"],
    zIndex: s.zIndex,
    // Effects
    opacity: s.opacity,
    boxShadow: s.boxShadow,
    transform: s.transform,
    filter: s.filter,
    // Text effects
    WebkitTextStroke: s.WebkitTextStroke,
    WebkitBackgroundClip: s.WebkitBackgroundClip as React.CSSProperties["WebkitBackgroundClip"],
    WebkitTextFillColor: s.WebkitTextFillColor,
    textShadow: s.textShadow,
    backgroundImage: s.WebkitBackgroundClip === "text" ? s.backgroundImage : undefined,
  }

  // Direct style mapping: what you set in the style panel is what you get
  const bg = s.backgroundColor || ""
  const textColor = s.color || ""
  const borderColor = s.borderColor || ""
  const borderWidth = s.borderWidth || ""
  const borderStyle = s.borderStyle || ""

  if (variant === "primary") {
    // Filled button — uses backgroundColor and color directly, falls back to theme
    inlineStyle.backgroundColor = bg || "var(--primary, #18181b)"
    inlineStyle.color = textColor || "var(--background, #ffffff)"
  } else if (variant === "outline") {
    // Outlined button — transparent bg, colored border and text
    inlineStyle.backgroundColor = "transparent"
    inlineStyle.border = `${borderWidth || "1px"} ${borderStyle || "solid"} ${borderColor || bg || "var(--muted, #e5e7eb)"}`
    inlineStyle.color = textColor || bg || "var(--primary, #18181b)"
  } else if (variant === "secondary") {
    // Soft/muted button
    inlineStyle.backgroundColor = bg || "rgba(0,0,0,0.05)"
    inlineStyle.color = textColor || "var(--foreground, inherit)"
  } else if (variant === "ghost") {
    // No bg — just text color
    inlineStyle.backgroundColor = "transparent"
    inlineStyle.color = textColor || bg || "var(--primary, #18181b)"
  }

  // If the user has explicitly set border styles in the panel, always apply them
  if (borderWidth && variant !== "outline") {
    inlineStyle.borderWidth = borderWidth
    inlineStyle.borderStyle = borderStyle || "solid"
    inlineStyle.borderColor = borderColor || "transparent"
  }

  const handleBlur = useCallback(() => {
    if (ref.current && isEditing) {
      const newText = ref.current.textContent || ""
      if (newText !== text) {
        pushHistory()
        updateNodeProps(node.id, { text: newText })
      }
      setEditingNode(null)
    }
  }, [isEditing, text, node.id, pushHistory, updateNodeProps, setEditingNode])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === "Escape") {
      e.preventDefault()
      ;(e.target as HTMLElement).blur()
    }
  }, [])

  useEffect(() => {
    if (isEditing && ref.current) {
      ref.current.focus()
      const selection = window.getSelection()
      const range = document.createRange()
      range.selectNodeContents(ref.current)
      selection?.removeAllRanges()
      selection?.addRange(range)
    }
  }, [isEditing])

  if (isEditor) {
    const hasBinding = !!(node.props.variableBinding as string)
    return (
      <span
        ref={ref as React.Ref<HTMLSpanElement>}
        className={cn(baseStyles, sizeStyles[size], node.className,
          isEditing && "outline-none ring-2 ring-blue-400/50"
        )}
        style={{ ...inlineStyle, position: "relative" }}
        data-node-id={node.id}
        contentEditable={isEditing}
        suppressContentEditableWarning
        onBlur={handleBlur}
        onKeyDown={isEditing ? handleKeyDown : undefined}
      >
        {hasBinding && (
          <span style={{
            position: "absolute",
            top: "-8px",
            right: "-8px",
            backgroundColor: "#8b5cf6",
            color: "#fff",
            fontSize: "9px",
            fontWeight: 600,
            padding: "1px 4px",
            borderRadius: "4px",
            lineHeight: "14px",
            pointerEvents: "none",
          }}>
            {`{${node.props.variableBinding}}`}
          </span>
        )}
        {text}
      </span>
    )
  }

  return (
    <a
      href={href}
      target={node.props.target}
      className={cn(baseStyles, sizeStyles[size], node.className)}
      style={inlineStyle}
      data-node-id={node.id}
    >
      {text}
    </a>
  )
}
