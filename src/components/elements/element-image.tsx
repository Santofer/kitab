"use client"

import type { EditorNode } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import { ImageIcon } from "lucide-react"
import { useEditorStore } from "@/stores/editor-store"
import { ImagePickerField } from "@/components/editor/shared/image-picker"
import { useDetailPage } from "@/lib/detail-page-context"
import { resolveVariable } from "@/lib/template-variable-resolver"

interface ElementImageProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementImage({ node, isEditor }: ElementImageProps) {
  const { src: staticSrc, alt, objectFit } = node.props
  const styles = node.styles
  const detail = useDetailPage()

  const selectedNodeId = useEditorStore((s) => s.selectedNodeId)
  const updateNodeProps = useEditorStore((s) => s.updateNodeProps)
  const pushHistory = useEditorStore((s) => s.pushHistory)
  const isSelected = isEditor && selectedNodeId === node.id

  const variableBinding = node.props.variableBinding as string | undefined

  // Resolve image src from variable binding on public site
  let src = staticSrc
  if (!isEditor && detail && variableBinding) {
    const resolved = resolveVariable(variableBinding, detail)
    if (resolved) src = resolved
  }
  // Auto-resolve from query context when no src and no explicit binding
  // This enables images in query loops (marquee, grid) to auto-bind to featured_image
  if (!isEditor && !src && !variableBinding && detail) {
    const autoResolved = resolveVariable("featured_image", detail)
    if (autoResolved) src = autoResolved
  }

  const wrapperStyle: React.CSSProperties = {
    width: styles.width || "100%",
    height: styles.height,
    minHeight: styles.minHeight,
    maxHeight: styles.maxHeight,
    maxWidth: styles.maxWidth,
    borderRadius: styles.borderRadius || "8px",
    overflow: "hidden",
    // Spacing
    paddingTop: styles.paddingTop,
    paddingRight: styles.paddingRight,
    paddingBottom: styles.paddingBottom,
    paddingLeft: styles.paddingLeft,
    marginTop: styles.marginTop,
    marginRight: styles.marginRight,
    marginBottom: styles.marginBottom,
    marginLeft: styles.marginLeft,
    // Border
    borderWidth: styles.borderWidth,
    borderStyle: styles.borderStyle as React.CSSProperties["borderStyle"],
    borderColor: styles.borderColor,
    aspectRatio: styles.aspectRatio,
    position: "relative",
    // Effects
    opacity: styles.opacity,
    boxShadow: styles.boxShadow,
    transform: styles.transform,
    transition: styles.transition,
    filter: styles.filter,
    zIndex: styles.zIndex,
  }

  // ── Editor: variable badge placeholder ──
  if (isEditor && variableBinding) {
    return (
      <div
        style={wrapperStyle}
        className={cn("flex flex-col items-center justify-center", node.className)}
        data-node-id={node.id}
      >
        <div style={{
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          width: "100%", height: "100%", minHeight: "120px",
          backgroundColor: "rgba(147, 51, 234, 0.05)",
          border: "2px dashed rgba(147, 51, 234, 0.3)", borderRadius: "8px",
        }}>
          <ImageIcon style={{ width: 32, height: 32, color: "rgba(147, 51, 234, 0.4)", marginBottom: 8 }} />
          <span style={{
            display: "inline-flex", alignItems: "center", gap: "4px",
            padding: "2px 10px", borderRadius: "6px",
            backgroundColor: "rgba(147, 51, 234, 0.1)", color: "rgb(126, 34, 206)",
            fontSize: "13px", fontWeight: 500,
            border: "1px dashed rgba(147, 51, 234, 0.3)",
          }}>
            {`{${variableBinding}}`}
          </span>
        </div>
      </div>
    )
  }

  // Placeholder when no image
  if (!src) {
    return (
      <div
        style={wrapperStyle}
        className={cn(
          "flex items-center justify-center bg-muted/50 border-2 border-dashed border-muted-foreground/20",
          node.className
        )}
        data-node-id={node.id}
      >
        {isEditor && isSelected ? (
          <div className="flex flex-col items-center gap-2 p-4">
            <ImagePickerField
              value=""
              onChange={(url) => {
                pushHistory()
                updateNodeProps(node.id, { src: url })
              }}
              label=""
              placeholder="Choose image"
            />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 p-8 text-muted-foreground/50">
            <ImageIcon className="h-10 w-10" />
            <span className="text-sm">
              {isEditor ? "Click to add image" : "Image"}
            </span>
          </div>
        )}
      </div>
    )
  }

  const href = node.props.href as string | undefined
  const target = (node.props.target as string) || "_self"

  const imageDiv = (
    <div
      style={wrapperStyle}
      className={cn(node.className)}
      data-node-id={isEditor || !href ? node.id : undefined}
    >
      <img
        src={src}
        alt={alt || ""}
        style={{
          width: styles.width === "auto" ? "auto" : "100%",
          height: styles.height ? "100%" : "auto",
          objectFit: styles.width === "auto" ? "contain" : ((objectFit as React.CSSProperties["objectFit"]) || (styles.objectFit as React.CSSProperties["objectFit"]) || "cover"),
          objectPosition: styles.objectPosition as string || undefined,
          display: "block",
          transition: styles.transition,
        }}
        loading="lazy"
      />
      {isEditor && isSelected && (
        <div className="absolute top-2 right-2 z-20">
          <ImagePickerField
            value={(node.props.src as string) || ""}
            onChange={(url) => {
              pushHistory()
              updateNodeProps(node.id, { src: url })
            }}
            label=""
            placeholder="Choose image"
          />
        </div>
      )}
    </div>
  )

  if (!isEditor && href) {
    return (
      <a href={href} target={target} rel={target === "_blank" ? "noopener noreferrer" : undefined} data-node-id={node.id}>
        {imageDiv}
      </a>
    )
  }

  return imageDiv
}
