"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useEditorStore } from "@/stores/editor-store"

/**
 * DragMoveOverlay — allows dragging absolutely-positioned elements 
 * on the canvas to reposition them (updates top/left styles).
 * 
 * Shows a subtle drag handle indicator when hovering an absolute element.
 */
export function DragMoveOverlay() {
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId)
  const nodes = useEditorStore((s) => s.nodes)
  const updateNodeStyles = useEditorStore((s) => s.updateNodeStyles)
  const pushHistory = useEditorStore((s) => s.pushHistory)
  const zoom = useEditorStore((s) => s.zoom)
  const editingNodeId = useEditorStore((s) => s.editingNodeId)

  const [isDragging, setIsDragging] = useState(false)
  const startRef = useRef<{ x: number; y: number; top: number; left: number }>({ x: 0, y: 0, top: 0, left: 0 })
  const rafRef = useRef<number>(0)

  const node = selectedNodeId ? nodes[selectedNodeId] : null
  const isAbsolute = node?.styles.position === "absolute" || node?.styles.position === "fixed"
  const isActive = selectedNodeId && isAbsolute && !editingNodeId && !node?.locked

  // Handle mousedown on the selected absolute element
  useEffect(() => {
    if (!isActive || !selectedNodeId) return

    const handleMouseDown = (e: MouseEvent) => {
      // Only handle left-click
      if (e.button !== 0) return
      
      const target = e.target as HTMLElement
      
      // Check if click is on a resize handle — don't interfere
      if (target.closest("[class*='z-[60]']")) return
      
      // Find the selected element
      const el = target.closest(`[data-node-id="${selectedNodeId}"]`) as HTMLElement
      if (!el) return

      // Must be inside editor canvas
      if (!el.closest(".gs-page-content")) return

      e.preventDefault()

      // Get current computed position
      const computed = window.getComputedStyle(el)
      startRef.current = {
        x: e.clientX,
        y: e.clientY,
        top: parseFloat(computed.top) || 0,
        left: parseFloat(computed.left) || 0,
      }

      pushHistory()
      setIsDragging(true)
    }

    // Attach to the canvas area
    const canvas = document.querySelector(".gs-page-content")
    if (canvas) {
      canvas.addEventListener("mousedown", handleMouseDown as EventListener)
    }

    return () => {
      if (canvas) {
        canvas.removeEventListener("mousedown", handleMouseDown as EventListener)
      }
    }
  }, [isActive, selectedNodeId, pushHistory])

  useEffect(() => {
    if (!isDragging || !selectedNodeId) return

    const handleMouseMove = (e: MouseEvent) => {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(() => {
        const dx = (e.clientX - startRef.current.x) / zoom
        const dy = (e.clientY - startRef.current.y) / zoom

        updateNodeStyles(selectedNodeId, {
          top: `${Math.round(startRef.current.top + dy)}px`,
          left: `${Math.round(startRef.current.left + dx)}px`,
        })
      })
    }

    const handleMouseUp = () => {
      setIsDragging(false)
      cancelAnimationFrame(rafRef.current)
    }

    window.addEventListener("mousemove", handleMouseMove)
    window.addEventListener("mouseup", handleMouseUp)

    // Add a body-level cursor override while dragging
    document.body.style.cursor = "move"

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("mouseup", handleMouseUp)
      document.body.style.cursor = ""
      cancelAnimationFrame(rafRef.current)
    }
  }, [isDragging, selectedNodeId, zoom, updateNodeStyles])

  // Show a move cursor on absolute elements when selected
  useEffect(() => {
    if (!isActive || !selectedNodeId) return

    const el = document.querySelector(`[data-node-id="${selectedNodeId}"]`) as HTMLElement
    if (!el) return

    const prevCursor = el.style.cursor
    el.style.cursor = "move"

    return () => {
      el.style.cursor = prevCursor
    }
  }, [isActive, selectedNodeId])

  // No visual render needed — this is behavior-only
  return null
}
