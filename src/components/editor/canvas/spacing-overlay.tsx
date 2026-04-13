"use client"

import { useEffect, useState, useCallback } from "react"
import { useEditorStore } from "@/stores/editor-store"

export function SpacingOverlay() {
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId)
  const editingNodeId = useEditorStore((s) => s.editingNodeId)
  const nodes = useEditorStore((s) => s.nodes)
  const zoom = useEditorStore((s) => s.zoom)
  const [altHeld, setAltHeld] = useState(false)
  const [rect, setRect] = useState<DOMRect | null>(null)
  const [styles, setStyles] = useState<CSSStyleDeclaration | null>(null)

  // Track Alt key
  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (e.key === "Alt") setAltHeld(true) }
    const up = (e: KeyboardEvent) => { if (e.key === "Alt") setAltHeld(false) }
    window.addEventListener("keydown", down)
    window.addEventListener("keyup", up)
    return () => {
      window.removeEventListener("keydown", down)
      window.removeEventListener("keyup", up)
    }
  }, [])

  // Get element position
  const updateRect = useCallback(() => {
    if (!selectedNodeId || editingNodeId) {
      setRect(null)
      setStyles(null)
      return
    }
    const el = document.querySelector(`[data-node-id="${selectedNodeId}"]`) as HTMLElement
    if (!el) {
      setRect(null)
      setStyles(null)
      return
    }
    
    // Get the canvas container for relative positioning
    const canvas = el.closest(".gs-page-content")
    if (!canvas) return
    
    const canvasRect = canvas.getBoundingClientRect()
    const elRect = el.getBoundingClientRect()
    
    // Calculate position relative to canvas
    setRect(new DOMRect(
      (elRect.left - canvasRect.left) / zoom,
      (elRect.top - canvasRect.top) / zoom,
      elRect.width / zoom,
      elRect.height / zoom,
    ))
    setStyles(window.getComputedStyle(el))
  }, [selectedNodeId, editingNodeId, zoom])

  // Update on selection change and scroll
  useEffect(() => {
    updateRect()
    const id = setInterval(updateRect, 200) // periodic refresh for layout changes
    return () => clearInterval(id)
  }, [updateRect])

  if (!altHeld || !rect || !styles || !selectedNodeId) return null

  // Parse spacing values
  const pt = parseFloat(styles.paddingTop) || 0
  const pr = parseFloat(styles.paddingRight) || 0
  const pb = parseFloat(styles.paddingBottom) || 0
  const pl = parseFloat(styles.paddingLeft) || 0
  const mt = parseFloat(styles.marginTop) || 0
  const mr = parseFloat(styles.marginRight) || 0
  const mb = parseFloat(styles.marginBottom) || 0
  const ml = parseFloat(styles.marginLeft) || 0

  const hasPadding = pt > 0 || pr > 0 || pb > 0 || pl > 0
  const hasMargin = mt > 0 || mr > 0 || mb > 0 || ml > 0

  if (!hasPadding && !hasMargin) return null

  // Scale values by zoom
  const scale = (v: number) => v / zoom

  return (
    <div className="pointer-events-none absolute inset-0 z-[40]">
      {/* Margin indicators (orange) */}
      {hasMargin && (
        <>
          {mt > 0 && (
            <div
              className="absolute bg-orange-400/15"
              style={{
                left: rect.x - scale(ml),
                top: rect.y - scale(mt),
                width: rect.width + scale(ml) + scale(mr),
                height: scale(mt),
              }}
            >
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-mono text-orange-500/80">
                {Math.round(mt)}
              </span>
            </div>
          )}
          {mb > 0 && (
            <div
              className="absolute bg-orange-400/15"
              style={{
                left: rect.x - scale(ml),
                top: rect.y + rect.height,
                width: rect.width + scale(ml) + scale(mr),
                height: scale(mb),
              }}
            >
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-mono text-orange-500/80">
                {Math.round(mb)}
              </span>
            </div>
          )}
          {ml > 0 && (
            <div
              className="absolute bg-orange-400/15"
              style={{
                left: rect.x - scale(ml),
                top: rect.y,
                width: scale(ml),
                height: rect.height,
              }}
            >
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-mono text-orange-500/80">
                {Math.round(ml)}
              </span>
            </div>
          )}
          {mr > 0 && (
            <div
              className="absolute bg-orange-400/15"
              style={{
                left: rect.x + rect.width,
                top: rect.y,
                width: scale(mr),
                height: rect.height,
              }}
            >
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-mono text-orange-500/80">
                {Math.round(mr)}
              </span>
            </div>
          )}
        </>
      )}

      {/* Padding indicators (blue) */}
      {hasPadding && (
        <>
          {pt > 0 && (
            <div
              className="absolute bg-blue-400/15"
              style={{
                left: rect.x,
                top: rect.y,
                width: rect.width,
                height: scale(pt),
              }}
            >
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-mono text-blue-500/80">
                {Math.round(pt)}
              </span>
            </div>
          )}
          {pb > 0 && (
            <div
              className="absolute bg-blue-400/15"
              style={{
                left: rect.x,
                top: rect.y + rect.height - scale(pb),
                width: rect.width,
                height: scale(pb),
              }}
            >
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-mono text-blue-500/80">
                {Math.round(pb)}
              </span>
            </div>
          )}
          {pl > 0 && (
            <div
              className="absolute bg-blue-400/15"
              style={{
                left: rect.x,
                top: rect.y + scale(pt),
                width: scale(pl),
                height: rect.height - scale(pt) - scale(pb),
              }}
            >
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-mono text-blue-500/80">
                {Math.round(pl)}
              </span>
            </div>
          )}
          {pr > 0 && (
            <div
              className="absolute bg-blue-400/15"
              style={{
                left: rect.x + rect.width - scale(pr),
                top: rect.y + scale(pt),
                width: scale(pr),
                height: rect.height - scale(pt) - scale(pb),
              }}
            >
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-mono text-blue-500/80">
                {Math.round(pr)}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  )
}
