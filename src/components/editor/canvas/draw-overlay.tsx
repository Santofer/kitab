"use client"

import { useRef, useState, useCallback, useEffect } from "react"
import { useEditorStore } from "@/stores/editor-store"
import { ELEMENT_REGISTRY } from "@/lib/element-registry"
import { toast } from "sonner"

interface DrawRect {
  startX: number
  startY: number
  currentX: number
  currentY: number
}

export function DrawOverlay() {
  const drawMode = useEditorStore((s) => s.drawMode)
  const drawElementType = useEditorStore((s) => s.drawElementType)
  const setDrawMode = useEditorStore((s) => s.setDrawMode)
  const addNode = useEditorStore((s) => s.addNode)
  const updateNodeStyles = useEditorStore((s) => s.updateNodeStyles)
  const zoom = useEditorStore((s) => s.zoom)

  const overlayRef = useRef<HTMLDivElement>(null)
  const [drawing, setDrawing] = useState(false)
  const [rect, setRect] = useState<DrawRect | null>(null)

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (!drawMode) return
      e.preventDefault()
      e.stopPropagation()

      const overlay = overlayRef.current
      if (!overlay) return

      const bounds = overlay.getBoundingClientRect()
      const x = e.clientX - bounds.left
      const y = e.clientY - bounds.top

      setDrawing(true)
      setRect({ startX: x, startY: y, currentX: x, currentY: y })
    },
    [drawMode]
  )

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!drawing || !rect) return
      e.preventDefault()

      const overlay = overlayRef.current
      if (!overlay) return

      const bounds = overlay.getBoundingClientRect()
      const x = Math.max(0, Math.min(e.clientX - bounds.left, bounds.width))
      const y = Math.max(0, Math.min(e.clientY - bounds.top, bounds.height))

      setRect((prev) => (prev ? { ...prev, currentX: x, currentY: y } : null))
    },
    [drawing, rect]
  )

  const handleMouseUp = useCallback(
    (e: React.MouseEvent) => {
      if (!drawing || !rect) return
      e.preventDefault()
      e.stopPropagation()

      const x = Math.min(rect.startX, rect.currentX)
      const y = Math.min(rect.startY, rect.currentY)
      const w = Math.abs(rect.currentX - rect.startX)
      const h = Math.abs(rect.currentY - rect.startY)

      // Adjust for zoom
      const adjustedW = Math.round(w / zoom)
      const adjustedH = Math.round(h / zoom)

      setDrawing(false)
      setRect(null)

      // Minimum 10×10px threshold
      if (adjustedW < 10 || adjustedH < 10) {
        return
      }

      const store = useEditorStore.getState()
      const elementType = drawElementType || "flex"

      // Find parent: selected container > last section's container > auto-create section+container
      let parentId: string | null = null
      const selectedNode = store.selectedNodeId ? store.nodes[store.selectedNodeId] : null

      if (selectedNode) {
        const meta = ELEMENT_REGISTRY[selectedNode.type]
        if (meta?.isContainer) {
          parentId = selectedNode.id
        } else if (selectedNode.parentId) {
          parentId = selectedNode.parentId
        }
      }

      if (!parentId && store.rootNodeIds.length > 0) {
        const lastRootId = store.rootNodeIds[store.rootNodeIds.length - 1]
        const lastRoot = store.nodes[lastRootId]
        if (lastRoot?.children.length > 0) {
          parentId = lastRoot.children[0]
        } else {
          parentId = lastRootId
        }
      }

      if (!parentId) {
        // Empty canvas — auto-create section > container
        const sectionId = addNode("section", null)
        parentId = addNode("container", sectionId)
      }

      // Create the element with drawn dimensions
      const newId = addNode(elementType, parentId)
      if (newId) {
        updateNodeStyles(newId, {
          width: `${adjustedW}px`,
          height: `${adjustedH}px`,
        })
        toast.success(
          `${ELEMENT_REGISTRY[elementType]?.label || "Element"} created (${adjustedW}×${adjustedH})`
        )
      }

      // Exit draw mode
      setDrawMode(false)
    },
    [drawing, rect, drawElementType, zoom, addNode, updateNodeStyles, setDrawMode]
  )

  // Handle escape during draw
  useEffect(() => {
    if (!drawing) return
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawing(false)
        setRect(null)
      }
    }
    window.addEventListener("keydown", handleEscape)
    return () => window.removeEventListener("keydown", handleEscape)
  }, [drawing])

  if (!drawMode) return null

  // Calculate display rect
  const displayRect = rect
    ? {
        left: Math.min(rect.startX, rect.currentX),
        top: Math.min(rect.startY, rect.currentY),
        width: Math.abs(rect.currentX - rect.startX),
        height: Math.abs(rect.currentY - rect.startY),
      }
    : null

  const adjustedW = displayRect ? Math.round(displayRect.width / zoom) : 0
  const adjustedH = displayRect ? Math.round(displayRect.height / zoom) : 0

  return (
    <div
      ref={overlayRef}
      className="absolute inset-0 z-40 cursor-crosshair"
      style={{ backgroundColor: "rgba(0,0,0,0.03)" }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      {/* Hint text */}
      {!drawing && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1.5 rounded-full bg-foreground/90 text-background text-xs font-medium shadow-lg">
          <span>Draw to insert {ELEMENT_REGISTRY[drawElementType || "flex"]?.label || "element"}</span>
          <kbd className="px-1.5 py-0.5 rounded bg-background/20 text-[10px]">ESC</kbd>
        </div>
      )}

      {/* Selection rectangle */}
      {displayRect && displayRect.width > 0 && displayRect.height > 0 && (
        <>
          <div
            className="absolute border-2 border-blue-500 bg-blue-500/10 rounded-sm pointer-events-none"
            style={{
              left: displayRect.left,
              top: displayRect.top,
              width: displayRect.width,
              height: displayRect.height,
            }}
          />
          {/* Size label */}
          <div
            className="absolute pointer-events-none px-2 py-1 rounded bg-blue-500 text-white text-[10px] font-medium tabular-nums shadow-sm"
            style={{
              left: displayRect.left + displayRect.width / 2,
              top: displayRect.top + displayRect.height + 8,
              transform: "translateX(-50%)",
            }}
          >
            {adjustedW} × {adjustedH}
          </div>
        </>
      )}
    </div>
  )
}
