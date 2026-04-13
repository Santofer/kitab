"use client"

import { useEffect, useState, useCallback } from "react"
import { useEditorStore } from "@/stores/editor-store"

interface GuideLine {
  type: "horizontal" | "vertical"
  position: number // px from top/left of canvas container
  start: number   // px start
  end: number     // px end
}

const SNAP_THRESHOLD = 4 // px

export function SmartGuidesOverlay() {
  const isDragging = useEditorStore((s) => s.isDragging)
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId)
  const nodes = useEditorStore((s) => s.nodes)
  const rootNodeIds = useEditorStore((s) => s.rootNodeIds)
  const [guides, setGuides] = useState<GuideLine[]>([])

  // Collect bounding rects of sibling elements (same parent)
  const collectSiblingRects = useCallback(() => {
    if (!selectedNodeId) return []
    const node = nodes[selectedNodeId]
    if (!node) return []

    const parentId = node.parentId
    const siblingIds = parentId
      ? (nodes[parentId]?.children || []).filter((id) => id !== selectedNodeId)
      : rootNodeIds.filter((id) => id !== selectedNodeId)

    return siblingIds
      .map((id) => {
        const el = document.querySelector(`[data-node-id="${id}"]`)
        if (!el) return null
        return { id, rect: el.getBoundingClientRect() }
      })
      .filter((s): s is { id: string; rect: DOMRect } => s !== null)
  }, [selectedNodeId, nodes, rootNodeIds])

  useEffect(() => {
    if (!isDragging || !selectedNodeId) {
      setGuides([])
      return
    }

    let rafId: number

    function checkAlignment() {
      const draggedEl = document.querySelector(
        `[data-node-id="${selectedNodeId}"]`
      )
      if (!draggedEl) {
        rafId = requestAnimationFrame(checkAlignment)
        return
      }

      const dragRect = draggedEl.getBoundingClientRect()

      // Find the canvas content container (.gs-page-content)
      const canvas = document.querySelector(".gs-page-content")
      if (!canvas) {
        rafId = requestAnimationFrame(checkAlignment)
        return
      }
      const canvasRect = canvas.getBoundingClientRect()

      const siblings = collectSiblingRects()
      const newGuides: GuideLine[] = []

      const dragCenterX = dragRect.left + dragRect.width / 2
      const dragCenterY = dragRect.top + dragRect.height / 2

      for (const sib of siblings) {
        const r = sib.rect
        const sibCenterX = r.left + r.width / 2
        const sibCenterY = r.top + r.height / 2

        // --- Vertical guides (X-axis alignment) ---

        // Left-to-left
        if (Math.abs(dragRect.left - r.left) < SNAP_THRESHOLD) {
          newGuides.push({
            type: "vertical",
            position: r.left - canvasRect.left,
            start: Math.min(dragRect.top, r.top) - canvasRect.top,
            end: Math.max(dragRect.bottom, r.bottom) - canvasRect.top,
          })
        }
        // Right-to-right
        if (Math.abs(dragRect.right - r.right) < SNAP_THRESHOLD) {
          newGuides.push({
            type: "vertical",
            position: r.right - canvasRect.left,
            start: Math.min(dragRect.top, r.top) - canvasRect.top,
            end: Math.max(dragRect.bottom, r.bottom) - canvasRect.top,
          })
        }
        // Left-to-right
        if (Math.abs(dragRect.left - r.right) < SNAP_THRESHOLD) {
          newGuides.push({
            type: "vertical",
            position: r.right - canvasRect.left,
            start: Math.min(dragRect.top, r.top) - canvasRect.top,
            end: Math.max(dragRect.bottom, r.bottom) - canvasRect.top,
          })
        }
        // Right-to-left
        if (Math.abs(dragRect.right - r.left) < SNAP_THRESHOLD) {
          newGuides.push({
            type: "vertical",
            position: r.left - canvasRect.left,
            start: Math.min(dragRect.top, r.top) - canvasRect.top,
            end: Math.max(dragRect.bottom, r.bottom) - canvasRect.top,
          })
        }
        // Center-to-center X
        if (Math.abs(dragCenterX - sibCenterX) < SNAP_THRESHOLD) {
          newGuides.push({
            type: "vertical",
            position: sibCenterX - canvasRect.left,
            start: Math.min(dragRect.top, r.top) - canvasRect.top,
            end: Math.max(dragRect.bottom, r.bottom) - canvasRect.top,
          })
        }

        // --- Horizontal guides (Y-axis alignment) ---

        // Top-to-top
        if (Math.abs(dragRect.top - r.top) < SNAP_THRESHOLD) {
          newGuides.push({
            type: "horizontal",
            position: r.top - canvasRect.top,
            start: Math.min(dragRect.left, r.left) - canvasRect.left,
            end: Math.max(dragRect.right, r.right) - canvasRect.left,
          })
        }
        // Bottom-to-bottom
        if (Math.abs(dragRect.bottom - r.bottom) < SNAP_THRESHOLD) {
          newGuides.push({
            type: "horizontal",
            position: r.bottom - canvasRect.top,
            start: Math.min(dragRect.left, r.left) - canvasRect.left,
            end: Math.max(dragRect.right, r.right) - canvasRect.left,
          })
        }
        // Top-to-bottom
        if (Math.abs(dragRect.top - r.bottom) < SNAP_THRESHOLD) {
          newGuides.push({
            type: "horizontal",
            position: r.bottom - canvasRect.top,
            start: Math.min(dragRect.left, r.left) - canvasRect.left,
            end: Math.max(dragRect.right, r.right) - canvasRect.left,
          })
        }
        // Bottom-to-top
        if (Math.abs(dragRect.bottom - r.top) < SNAP_THRESHOLD) {
          newGuides.push({
            type: "horizontal",
            position: r.top - canvasRect.top,
            start: Math.min(dragRect.left, r.left) - canvasRect.left,
            end: Math.max(dragRect.right, r.right) - canvasRect.left,
          })
        }
        // Center-to-center Y
        if (Math.abs(dragCenterY - sibCenterY) < SNAP_THRESHOLD) {
          newGuides.push({
            type: "horizontal",
            position: sibCenterY - canvasRect.top,
            start: Math.min(dragRect.left, r.left) - canvasRect.left,
            end: Math.max(dragRect.right, r.right) - canvasRect.left,
          })
        }
      }

      setGuides(newGuides)
      rafId = requestAnimationFrame(checkAlignment)
    }

    rafId = requestAnimationFrame(checkAlignment)
    return () => cancelAnimationFrame(rafId)
  }, [isDragging, selectedNodeId, collectSiblingRects])

  if (guides.length === 0) return null

  return (
    <div className="pointer-events-none absolute inset-0 z-50">
      {guides.map((g, i) =>
        g.type === "vertical" ? (
          <div
            key={`v-${i}`}
            className="absolute"
            style={{
              left: g.position,
              top: g.start,
              width: 1,
              height: g.end - g.start,
              backgroundColor: "#3b82f6",
            }}
          />
        ) : (
          <div
            key={`h-${i}`}
            className="absolute"
            style={{
              top: g.position,
              left: g.start,
              height: 1,
              width: g.end - g.start,
              backgroundColor: "#3b82f6",
            }}
          />
        )
      )}
    </div>
  )
}
