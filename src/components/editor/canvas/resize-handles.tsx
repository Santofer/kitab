"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useEditorStore } from "@/stores/editor-store"
import type { NodeStyles } from "@/types/editor-nodes"

type HandlePosition = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w"

interface HandleInfo {
  position: HandlePosition
  cursor: string
  dx: number // -1 left, 0 center, 1 right
  dy: number // -1 top, 0 center, 1 bottom
}

const HANDLES: HandleInfo[] = [
  { position: "nw", cursor: "nwse-resize", dx: -1, dy: -1 },
  { position: "n",  cursor: "ns-resize",   dx: 0,  dy: -1 },
  { position: "ne", cursor: "nesw-resize", dx: 1,  dy: -1 },
  { position: "e",  cursor: "ew-resize",   dx: 1,  dy: 0 },
  { position: "se", cursor: "nwse-resize", dx: 1,  dy: 1 },
  { position: "s",  cursor: "ns-resize",   dx: 0,  dy: 1 },
  { position: "sw", cursor: "nesw-resize", dx: -1, dy: 1 },
  { position: "w",  cursor: "ew-resize",   dx: -1, dy: 0 },
]

export function ResizeHandles() {
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId)
  const selectedNodeIds = useEditorStore((s) => s.selectedNodeIds)
  const nodes = useEditorStore((s) => s.nodes)
  const updateNodeStyles = useEditorStore((s) => s.updateNodeStyles)
  const pushHistory = useEditorStore((s) => s.pushHistory)
  const zoom = useEditorStore((s) => s.zoom)
  const editingNodeId = useEditorStore((s) => s.editingNodeId)

  const [rect, setRect] = useState<DOMRect | null>(null)
  const [dragging, setDragging] = useState<HandleInfo | null>(null)
  const [currentDims, setCurrentDims] = useState<{ w: number; h: number } | null>(null)
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const startRef = useRef<{ x: number; y: number; width: number; height: number; top: number; left: number; aspectRatio: number }>({
    x: 0, y: 0, width: 0, height: 0, top: 0, left: 0, aspectRatio: 1,
  })
  const rafRef = useRef<number>(0)

  // Only show for primary single selection, not multi-select, not editing, not locked
  const node = selectedNodeId ? nodes[selectedNodeId] : null
  const isLocked = node?.locked
  const isMultiSelect = selectedNodeIds.length > 1
  const showHandles = selectedNodeId && !editingNodeId && !isLocked && !isMultiSelect

  // Track the selected element's position
  useEffect(() => {
    if (!selectedNodeId) {
      setRect(null)
      return
    }

    const updateRect = () => {
      const el = document.querySelector(`[data-node-id="${selectedNodeId}"]`) as HTMLElement
      if (!el) {
        setRect(null)
        return
      }
      // Get rect relative to the .gs-page-content container
      const container = el.closest(".gs-page-content")
      if (!container) {
        setRect(null)
        return
      }
      const containerRect = container.getBoundingClientRect()
      const elRect = el.getBoundingClientRect()
      setRect(new DOMRect(
        (elRect.left - containerRect.left) / zoom,
        (elRect.top - containerRect.top) / zoom,
        elRect.width / zoom,
        elRect.height / zoom
      ))
    }

    updateRect()
    // Re-measure on scroll, resize, and mutations
    const observer = new MutationObserver(updateRect)
    const container = document.querySelector(".gs-page-content")
    if (container) {
      observer.observe(container, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class"] })
    }
    window.addEventListener("scroll", updateRect, true)
    window.addEventListener("resize", updateRect)
    const interval = setInterval(updateRect, 500) // fallback polling

    return () => {
      observer.disconnect()
      window.removeEventListener("scroll", updateRect, true)
      window.removeEventListener("resize", updateRect)
      clearInterval(interval)
    }
  }, [selectedNodeId, zoom, nodes])

  // Pointer down on a handle
  const handlePointerDown = useCallback((e: React.PointerEvent, handle: HandleInfo) => {
    e.preventDefault()
    e.stopPropagation()

    if (!rect || !selectedNodeId) return

    // Capture pointer for reliable tracking even outside window
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)

    pushHistory()

    const el = document.querySelector(`[data-node-id="${selectedNodeId}"]`) as HTMLElement
    if (!el) return

    const computedStyle = window.getComputedStyle(el)
    const w = parseFloat(computedStyle.width) || rect.width
    const h = parseFloat(computedStyle.height) || rect.height

    startRef.current = {
      x: e.clientX,
      y: e.clientY,
      width: w,
      height: h,
      top: parseFloat(computedStyle.top) || 0,
      left: parseFloat(computedStyle.left) || 0,
      aspectRatio: h > 0 ? w / h : 1,
    }

    setCurrentDims({ w: Math.round(w), h: Math.round(h) })
    setDragging(handle)
  }, [rect, selectedNodeId, pushHistory])

  // Drag move + drag end via pointer events on document
  useEffect(() => {
    if (!dragging || !selectedNodeId) return

    // Set body cursor to prevent flicker during drag
    const prevCursor = document.body.style.cursor
    document.body.style.cursor = dragging.cursor
    // Disable text selection during drag
    const prevSelect = document.body.style.userSelect
    document.body.style.userSelect = "none"

    const handlePointerMove = (e: PointerEvent) => {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(() => {
        const rawDx = (e.clientX - startRef.current.x) / zoom
        const rawDy = (e.clientY - startRef.current.y) / zoom

        const styles: Partial<NodeStyles> = {}
        const currentNode = useEditorStore.getState().nodes[selectedNodeId]
        const isAbsolute = currentNode?.styles.position === "absolute" || currentNode?.styles.position === "fixed"

        let newWidth = startRef.current.width
        let newHeight = startRef.current.height
        const isCorner = dragging.dx !== 0 && dragging.dy !== 0
        const shiftHeld = e.shiftKey

        // Calculate unconstrained dimensions
        if (dragging.dx !== 0) {
          newWidth = Math.max(20, startRef.current.width + dragging.dx * rawDx)
        }
        if (dragging.dy !== 0) {
          newHeight = Math.max(20, startRef.current.height + dragging.dy * rawDy)
        }

        // Shift-key aspect ratio constraint
        if (shiftHeld && isCorner) {
          const ar = startRef.current.aspectRatio
          // Determine which dimension dominates the drag
          const widthDelta = Math.abs(newWidth - startRef.current.width)
          const heightDelta = Math.abs(newHeight - startRef.current.height)
          if (widthDelta >= heightDelta * ar) {
            // Width dominates: derive height from width
            newHeight = Math.max(20, newWidth / ar)
          } else {
            // Height dominates: derive width from height
            newWidth = Math.max(20, newHeight * ar)
          }
        } else if (shiftHeld && !isCorner) {
          // For edge handles with Shift: make both dimensions change proportionally
          const ar = startRef.current.aspectRatio
          if (dragging.dx !== 0) {
            // Horizontal edge: derive height from width
            newHeight = Math.max(20, newWidth / ar)
          } else {
            // Vertical edge: derive width from height
            newWidth = Math.max(20, newHeight * ar)
          }
        }

        // Apply width
        if (dragging.dx !== 0 || (shiftHeld && dragging.dy !== 0)) {
          styles.width = `${Math.round(newWidth)}px`
          // For left-edge handles on absolute elements, adjust left
          if (dragging.dx === -1 && isAbsolute) {
            const actualWidthDelta = newWidth - startRef.current.width
            styles.left = `${Math.round(startRef.current.left - actualWidthDelta)}px`
          }
        }

        // Apply height
        if (dragging.dy !== 0 || (shiftHeld && dragging.dx !== 0)) {
          styles.height = `${Math.round(newHeight)}px`
          // For top-edge handles on absolute elements, adjust top
          if (dragging.dy === -1 && isAbsolute) {
            const actualHeightDelta = newHeight - startRef.current.height
            styles.top = `${Math.round(startRef.current.top - actualHeightDelta)}px`
          }
        }

        // Update dimension tooltip
        setCurrentDims({ w: Math.round(newWidth), h: Math.round(newHeight) })

        if (Object.keys(styles).length > 0) {
          updateNodeStyles(selectedNodeId, styles)
        }
      })

      // Update tooltip position to follow cursor (unscaled screen coords -> convert to canvas-relative)
      const canvas = document.querySelector(".gs-page-content")
      if (canvas) {
        const canvasRect = canvas.getBoundingClientRect()
        setTooltipPos({
          x: (e.clientX - canvasRect.left) / zoom + 12,
          y: (e.clientY - canvasRect.top) / zoom + 12,
        })
      }
    }

    const handlePointerUp = () => {
      setDragging(null)
      setCurrentDims(null)
      cancelAnimationFrame(rafRef.current)
      document.body.style.cursor = prevCursor
      document.body.style.userSelect = prevSelect
    }

    window.addEventListener("pointermove", handlePointerMove)
    window.addEventListener("pointerup", handlePointerUp)

    return () => {
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("pointerup", handlePointerUp)
      cancelAnimationFrame(rafRef.current)
      document.body.style.cursor = prevCursor
      document.body.style.userSelect = prevSelect
    }
  }, [dragging, selectedNodeId, zoom, updateNodeStyles])

  if (!showHandles || !rect) return null

  return (
    <>
      {/* Resize handles */}
      {HANDLES.map((handle) => {
        let x = rect.x
        let y = rect.y

        if (handle.dx === 0) x += rect.width / 2
        else if (handle.dx === 1) x += rect.width

        if (handle.dy === 0) y += rect.height / 2
        else if (handle.dy === 1) y += rect.height

        const isCorner = handle.dx !== 0 && handle.dy !== 0
        const size = isCorner ? 8 : 6

        return (
          <div
            key={handle.position}
            onPointerDown={(e) => handlePointerDown(e, handle)}
            className="absolute z-[60]"
            style={{
              left: x - size / 2,
              top: y - size / 2,
              width: size,
              height: size,
              cursor: handle.cursor,
              borderRadius: isCorner ? "2px" : "1px",
              backgroundColor: "#fff",
              border: "1.5px solid #3b82f6",
              boxShadow: "0 0 3px rgba(0,0,0,0.2)",
              touchAction: "none",
            }}
          />
        )
      })}

      {/* Dimension tooltip while dragging */}
      {dragging && currentDims && (
        <div
          className="absolute z-[70] pointer-events-none"
          style={{
            left: tooltipPos.x,
            top: tooltipPos.y,
          }}
        >
          <div
            className="rounded px-1.5 py-0.5 text-[11px] font-mono tabular-nums whitworkspace-nowrap shadow-md"
            style={{
              backgroundColor: "#1e1e1e",
              color: "#fff",
              lineHeight: "16px",
            }}
          >
            {currentDims.w} &times; {currentDims.h}
          </div>
        </div>
      )}
    </>
  )
}
