"use client"

import { useCallback, useRef, useEffect } from "react"
import type { EditorNode } from "@/types/editor-nodes"
import { useEditorStore } from "@/stores/editor-store"
import { useDetailPage } from "@/lib/detail-page-context"
import { resolveVariable, resolveInlineVariables, isRichTextVariable } from "@/lib/template-variable-resolver"
import { sanitizeHTML } from "@/lib/sanitize"
import { cn } from "@/lib/utils"

interface ElementTextProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementText({ node, isEditor }: ElementTextProps) {
  const { editingNodeId, setEditingNode, updateNodeProps, pushHistory } = useEditorStore()
  const ref = useRef<HTMLParagraphElement>(null)
  const isEditing = isEditor && editingNodeId === node.id
  const detail = useDetailPage()

  const text = node.props.text || "Your text here..."
  const variableBinding = node.props.variableBinding as string | undefined
  const variableFormat = node.props.variableFormat as string | undefined

  // Resolve display text or HTML
  let displayText = text
  let isRichHtml = false
  if (!isEditor && detail) {
    if (variableBinding) {
      const resolved = resolveVariable(variableBinding, detail, variableFormat)
      if (resolved) {
        displayText = resolved
        isRichHtml = isRichTextVariable(variableBinding)
      }
    } else if (typeof text === "string" && text.includes("{")) {
      displayText = resolveInlineVariables(text, detail)
    }
  }

  const s = node.styles
  const textStyle: React.CSSProperties = {
    fontSize: s.fontSize || "16px",
    fontWeight: s.fontWeight,
    fontFamily: s.fontFamily || "var(--gs-font-body, inherit)",
    lineHeight: s.lineHeight || "1.6",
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
    whiteSpace: s.whiteSpace as React.CSSProperties["whiteSpace"],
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
      range.collapse(false)
      selection?.removeAllRanges()
      selection?.addRange(range)
    }
  }, [isEditing])

  // ── Editor: show variable badge when bound ──
  if (isEditor && variableBinding) {
    return (
      <div
        style={textStyle}
        className={cn(node.className)}
        data-node-id={node.id}
      >
        <span style={{
          display: "inline-flex", alignItems: "center", gap: "4px",
          padding: "2px 10px", borderRadius: "6px",
          backgroundColor: "rgba(147, 51, 234, 0.1)", color: "rgb(126, 34, 206)",
          fontSize: "0.85em", fontWeight: 500,
          border: "1px dashed rgba(147, 51, 234, 0.3)",
        }}>
          {`{${variableBinding}}`}
        </span>
      </div>
    )
  }

  // ── Public: rich-text HTML rendering (for content/description variables) ──
  if (!isEditor && isRichHtml) {
    return (
      <div
        className={cn("tiptap-content prose prose-lg max-w-none", node.className)}
        style={textStyle}
        data-node-id={node.id}
        dangerouslySetInnerHTML={{ __html: sanitizeHTML(displayText) }}
      />
    )
  }

  const href = node.props.href as string | undefined
  const target = (node.props.target as string) || "_self"

  const inner = (
    <p
      ref={ref}
      style={textStyle}
      className={cn(
        node.className,
        isEditing && "outline-none ring-2 ring-blue-400/50 rounded px-1 -mx-1"
      )}
      data-node-id={isEditor || !href ? node.id : undefined}
      contentEditable={isEditing}
      suppressContentEditableWarning
      onBlur={handleBlur}
      onKeyDown={isEditing ? handleKeyDown : undefined}
    >
      {displayText}
    </p>
  )

  if (!isEditor && href) {
    return (
      <a href={href} target={target} rel={target === "_blank" ? "noopener noreferrer" : undefined} data-node-id={node.id} style={{ textDecoration: "none", color: "inherit" }}>
        {inner}
      </a>
    )
  }

  return inner
}
