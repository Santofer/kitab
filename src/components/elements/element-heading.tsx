"use client"

import { useCallback, useRef, useEffect } from "react"
import type { EditorNode } from "@/types/editor-nodes"
import { useEditorStore } from "@/stores/editor-store"
import { useDetailPage } from "@/lib/detail-page-context"
import { resolveVariable, resolveInlineVariables } from "@/lib/template-variable-resolver"
import { cn } from "@/lib/utils"

interface ElementHeadingProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementHeading({ node, isEditor }: ElementHeadingProps) {
  const { editingNodeId, setEditingNode, updateNodeProps, pushHistory } = useEditorStore()
  const ref = useRef<HTMLElement>(null)
  const isEditing = isEditor && editingNodeId === node.id
  const detail = useDetailPage()

  const level = node.props.level || "h2"
  const text = node.props.text || "Heading"
  const variableBinding = node.props.variableBinding as string | undefined
  const variableFormat = node.props.variableFormat as string | undefined

  // Resolve display text based on context
  let displayText = text
  if (!isEditor && detail) {
    if (variableBinding) {
      const resolved = resolveVariable(variableBinding, detail, variableFormat)
      if (resolved) displayText = resolved
    } else if (typeof text === "string" && text.includes("{")) {
      displayText = resolveInlineVariables(text, detail)
    }
  }

  const s = node.styles
  const headingStyle: React.CSSProperties = {
    fontSize: s.fontSize,
    fontWeight: s.fontWeight || "700",
    fontFamily: s.fontFamily || "var(--gs-font-heading, inherit)",
    lineHeight: s.lineHeight || "1.2",
    letterSpacing: s.letterSpacing,
    textAlign: s.textAlign as React.CSSProperties["textAlign"],
    textTransform: s.textTransform as React.CSSProperties["textTransform"],
    textDecoration: s.textDecoration as React.CSSProperties["textDecoration"],
    color: s.color || "var(--foreground, inherit)",
    backgroundColor: s.backgroundColor,
    paddingTop: s.paddingTop,
    paddingRight: s.paddingRight,
    paddingBottom: s.paddingBottom,
    paddingLeft: s.paddingLeft,
    marginTop: s.marginTop,
    marginRight: s.marginRight,
    marginBottom: s.marginBottom,
    marginLeft: s.marginLeft,
    borderRadius: s.borderRadius,
    borderWidth: s.borderWidth,
    borderStyle: s.borderStyle as React.CSSProperties["borderStyle"],
    borderColor: s.borderColor,
    width: s.width,
    maxWidth: s.maxWidth,
    opacity: s.opacity,
    boxShadow: s.boxShadow,
    transform: s.transform,
    filter: s.filter,
    zIndex: s.zIndex,
    // Text effects
    WebkitTextStroke: s.WebkitTextStroke,
    WebkitBackgroundClip: s.WebkitBackgroundClip as React.CSSProperties["WebkitBackgroundClip"],
    WebkitTextFillColor: s.WebkitTextFillColor,
    textShadow: s.textShadow,
    backgroundImage: s.WebkitBackgroundClip === "text" ? s.backgroundImage : undefined,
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
    if (e.key === "Enter") {
      e.preventDefault()
      ;(e.target as HTMLElement).blur()
    }
    if (e.key === "Escape") {
      if (ref.current) ref.current.textContent = text
      setEditingNode(null)
    }
  }, [text, setEditingNode])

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

  // ── Editor: show variable badge when bound ──
  if (isEditor && variableBinding) {
    const badgeProps = {
      ref: ref as React.Ref<HTMLHeadingElement>,
      style: headingStyle,
      className: cn(node.className),
      "data-node-id": node.id,
    }
    const badge = (
      <span style={{
        display: "inline-flex", alignItems: "center", gap: "4px",
        padding: "2px 10px", borderRadius: "6px",
        backgroundColor: "rgba(147, 51, 234, 0.1)", color: "rgb(126, 34, 206)",
        fontSize: "0.85em", fontWeight: 500,
        border: "1px dashed rgba(147, 51, 234, 0.3)",
      }}>
        {`{${variableBinding}}`}
      </span>
    )
    switch (level) {
      case "h1": return <h1 {...badgeProps}>{badge}</h1>
      case "h3": return <h3 {...badgeProps}>{badge}</h3>
      case "h4": return <h4 {...badgeProps}>{badge}</h4>
      case "h5": return <h5 {...badgeProps}>{badge}</h5>
      case "h6": return <h6 {...badgeProps}>{badge}</h6>
      default: return <h2 {...badgeProps}>{badge}</h2>
    }
  }

  const sharedProps = {
    ref: ref as React.Ref<HTMLHeadingElement>,
    style: headingStyle,
    className: cn(
      node.className,
      isEditing && "outline-none ring-2 ring-blue-400/50 rounded px-1 -mx-1"
    ),
    "data-node-id": node.id,
    contentEditable: isEditing || undefined,
    suppressContentEditableWarning: true as const,
    onBlur: handleBlur,
    onKeyDown: isEditing ? handleKeyDown : undefined,
  }

  switch (level) {
    case "h1": return <h1 {...sharedProps}>{displayText}</h1>
    case "h2": return <h2 {...sharedProps}>{displayText}</h2>
    case "h3": return <h3 {...sharedProps}>{displayText}</h3>
    case "h4": return <h4 {...sharedProps}>{displayText}</h4>
    case "h5": return <h5 {...sharedProps}>{displayText}</h5>
    case "h6": return <h6 {...sharedProps}>{displayText}</h6>
    default: return <h2 {...sharedProps}>{displayText}</h2>
  }
}
