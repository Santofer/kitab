"use client"

import React from "react"
import type { EditorNode } from "@/types/editor-nodes"
import { useEditorStore } from "@/stores/editor-store"
import { useDetailPage } from "@/lib/detail-page-context"
import { resolveVariable, resolveInlineVariables } from "@/lib/template-variable-resolver"
import { cn } from "@/lib/utils"

interface ElementSectionProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementSection({ node, isEditor, children }: ElementSectionProps) {
  const styles = node.styles
  const detail = useDetailPage()
  const props = node.props
  const allNodes = useEditorStore((s) => s.nodes)

  // Identify which child nodes are absolutely positioned (e.g. video backgrounds, overlays).
  // These must render directly in the section (outside the content wrapper) so their
  // containing block is the section itself, not the content wrapper.
  const absoluteChildIds = new Set(
    node.children.filter(id => {
      const child = allNodes[id]
      return child && child.styles.position === "absolute"
    })
  )
  const hasAbsoluteChildren = absoluteChildIds.size > 0

  // Split React children into absolute (outside wrapper) and flow (inside wrapper).
  // React children order matches node.children order.
  let absoluteChildren: React.ReactNode[] = []
  let flowChildren: React.ReactNode[] = []

  if (hasAbsoluteChildren && children) {
    let index = 0
    React.Children.forEach(children, (child) => {
      const childId = node.children[index]
      if (childId && absoluteChildIds.has(childId)) {
        absoluteChildren.push(child)
      } else {
        flowChildren.push(child)
      }
      index++
    })
  }

  // Build background style
  const bgStyle: React.CSSProperties = {}
  if (styles.backgroundColor) bgStyle.backgroundColor = styles.backgroundColor
  if (styles.backgroundImage) {
    let bgImg = styles.backgroundImage as string
    // Resolve {variable} in background image URL on public site
    if (!isEditor && detail) {
      if (node.props.variableBinding) {
        const resolved = resolveVariable(node.props.variableBinding as string, detail)
        if (resolved) bgImg = resolved
      } else if (bgImg.includes("{")) {
        bgImg = resolveInlineVariables(bgImg, detail)
      }
    }
    // Don't double-wrap if value is already a CSS url() or gradient
    bgStyle.backgroundImage = bgImg.startsWith("url(") || bgImg.startsWith("linear-") || bgImg.startsWith("radial-")
      ? bgImg
      : `url('${bgImg}')`
    bgStyle.backgroundSize = styles.backgroundSize || "cover"
    bgStyle.backgroundPosition = styles.backgroundPosition || "center"
    bgStyle.backgroundRepeat = styles.backgroundRepeat || "no-repeat"
  }
  if (styles.backgroundGradient) {
    bgStyle.backgroundImage = styles.backgroundGradient
  }

  // Spread ALL node styles so justifyContent, gap, flexWrap, etc. all pass through
  // (matches ElementContainer and ElementFlex which already spread all styles)
  const sectionStyle: React.CSSProperties = {
    ...bgStyle,
    ...(styles as React.CSSProperties),
    // Override with sensible defaults only when not set
    position: styles.position || "relative",
    // Editor needs visible overflow to edit child elements; public uses actual value
    overflow: isEditor ? "visible" : (styles.overflow || "visible"),
    display: styles.display || "flex",
    flexDirection: (styles.flexDirection as React.CSSProperties["flexDirection"]) || "column",
    alignItems: styles.alignItems || "center",
    width: "100%",
  }

  const Tag = (node.tag || "section") as keyof React.JSX.IntrinsicElements

  return (
    <Tag
      style={sectionStyle}
      className={cn(node.className)}
      data-node-id={node.id}
      data-node-type="section"
    >
      {/* Background overlay */}
      {props.backgroundOverlay && props.backgroundOverlay > 0 && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ backgroundColor: `rgba(0,0,0,${props.backgroundOverlay / 100})` }}
        />
      )}

      {/* Background pattern */}
      {props.backgroundPattern && props.backgroundPattern !== "none" && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            opacity: 0.05,
            backgroundImage:
              props.backgroundPattern === "dots"
                ? "radial-gradient(circle, currentColor 1px, transparent 1px)"
                : props.backgroundPattern === "grid"
                  ? "linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)"
                  : props.backgroundPattern === "diagonal"
                    ? "repeating-linear-gradient(45deg, transparent, transparent 10px, currentColor 10px, currentColor 11px)"
                    : undefined,
            backgroundSize:
              props.backgroundPattern === "dots"
                ? "20px 20px"
                : props.backgroundPattern === "grid"
                  ? "40px 40px"
                  : undefined,
          }}
        />
      )}

      {/* Absolutely-positioned children (video bg, overlays) — rendered directly in
          the section so their containing block is the section itself, not the wrapper */}
      {hasAbsoluteChildren && absoluteChildren}

      {/* Content — wrapper only needed when absolute children require separation */}
      {hasAbsoluteChildren ? (
        <div style={{
          position: "relative",
          zIndex: 10,
          width: "100%",
          display: "flex",
          flexDirection: "inherit",
          alignItems: "inherit",
          justifyContent: "inherit",
          gap: "inherit",
          flexGrow: 1,
        }}>
          {flowChildren}
        </div>
      ) : children}
    </Tag>
  )
}
