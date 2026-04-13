"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useDroppable } from "@dnd-kit/core"
import { useEditorStore, type EditingSection } from "@/stores/editor-store"
import { ElementRenderer } from "@/components/elements/element-renderer"
import { GlobalStylesInjector } from "@/components/public/global-styles-injector"
import { V2DropdownStyles } from "@/components/public/v2-dropdown-styles"
import { EditorResponsiveStyles } from "./editor-responsive-styles"
import { EmptyCanvas } from "./empty-canvas"
import { SectionSwitcher } from "./section-switcher"
import { BreadcrumbBar } from "./breadcrumb-bar"
import { GridOverlay } from "./grid-overlay"
import { DrawOverlay } from "./draw-overlay"
import { SmartGuidesOverlay } from "./smart-guides-overlay"
import { DragMoveOverlay } from "./drag-move-overlay"
import { ResizeHandles } from "./resize-handles"
import { SpacingOverlay } from "./spacing-overlay"
import { MultiSelectToolbar } from "./multi-select-toolbar"
import { CanvasContextMenuPortal } from "./context-menu"
import { cn } from "@/lib/utils"
import type { PageDocument } from "@/types/editor-nodes"

export function EditorCanvas() {
  const rootNodeIds = useEditorStore((s) => s.rootNodeIds)
  const selectNode = useEditorStore((s) => s.selectNode)
  const breakpoints = useEditorStore((s) => s.breakpoints)
  const activeBreakpointId = useEditorStore((s) => s.activeBreakpointId)
  const zoom = useEditorStore((s) => s.zoom)
  const setZoom = useEditorStore((s) => s.setZoom)
  const drawMode = useEditorStore((s) => s.drawMode)
  const globalStyles = useEditorStore((s) => s.globalStyles)
  const nodes = useEditorStore((s) => s.nodes)

  // Build a minimal PageDocument for V2DropdownStyles
  const dropdownDoc = useMemo<PageDocument>(() => ({
    version: 2,
    rootNodeIds,
    nodes,
  }), [rootNodeIds, nodes])

  const canvasRef = useRef<HTMLDivElement>(null)
  const [isPanning, setIsPanning] = useState(false)
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 })
  const panStartRef = useRef({ x: 0, y: 0, offsetX: 0, offsetY: 0 })
  const [spaceHeld, setSpaceHeld] = useState(false)

  const { setNodeRef, isOver } = useDroppable({
    id: "canvas-drop-zone",
  })

  const activeBp = breakpoints.find((b) => b.id === activeBreakpointId) || breakpoints[0]
  const isBase = activeBp?.isBase
  const layoutMode = globalStyles?.layout?.mode || "fullscreen"
  const isCanvasMode = layoutMode === "canvas"
  const canvasMaxWidth = globalStyles?.layout?.canvasMaxWidth || "1280px"
  const canvasWidth = isBase ? (isCanvasMode ? canvasMaxWidth : "100%") : `${activeBp.width}px`

  // ---- Keyboard: space for panning ----
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && !e.repeat && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault()
        setSpaceHeld(true)
      }
    }
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        setSpaceHeld(false)
        setIsPanning(false)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("keyup", handleKeyUp)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("keyup", handleKeyUp)
    }
  }, [])

  // ---- Ctrl+Scroll zoom ----
  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault()
        const delta = e.deltaY > 0 ? -0.05 : 0.05
        setZoom(zoom + delta)
      }
    },
    [zoom, setZoom]
  )

  // ---- Panning with space+drag ----
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (spaceHeld) {
        e.preventDefault()
        setIsPanning(true)
        panStartRef.current = {
          x: e.clientX,
          y: e.clientY,
          offsetX: panOffset.x,
          offsetY: panOffset.y,
        }
      }
    },
    [spaceHeld, panOffset]
  )

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (isPanning) {
        const dx = e.clientX - panStartRef.current.x
        const dy = e.clientY - panStartRef.current.y
        setPanOffset({
          x: panStartRef.current.offsetX + dx,
          y: panStartRef.current.offsetY + dy,
        })
      }
    },
    [isPanning]
  )

  const handleMouseUp = useCallback(() => {
    setIsPanning(false)
  }, [])

  return (
    <div className="flex flex-col min-h-full">
      <SectionSwitcher />
      <BreadcrumbBar />
      {/* Canvas area with subtle dotted background */}
      <div
        ref={canvasRef}
        className="flex justify-center p-6 flex-1 overflow-auto relative"
        style={{
          backgroundImage: "radial-gradient(circle, oklch(0.5 0 0 / 8%) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
          cursor: spaceHeld ? (isPanning ? "grabbing" : "grab") : undefined,
        }}
        onClick={(e) => {
          if (!spaceHeld) {
            e.stopPropagation()
            selectNode(null)
          }
        }}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <MultiSelectToolbar />
        <CanvasContextMenuPortal />
        <div
          className={cn(
            "transition-all duration-300 ease-in-out origin-top w-full",
            !isBase && "flex flex-col items-center"
          )}
          style={{
            maxWidth: isBase ? canvasWidth : undefined,
            transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`,
            transformOrigin: "top center",
          }}
        >
          {/* Device frame label for non-base breakpoints */}
          {!isBase && (
            <div className="flex items-center justify-center gap-2 mb-2 select-none">
              <span className="text-[11px] font-medium text-muted-foreground/70 tracking-wide">
                {activeBp.label}
              </span>
              <span className="text-[10px] tabular-nums text-muted-foreground/50">
                {activeBp.width}px
              </span>
            </div>
          )}
          <div
            ref={setNodeRef}
            className={cn(
              "w-full transition-all duration-300 ease-in-out",
              !isBase && "rounded-xl overflow-hidden border border-border/40 shadow-2xl bg-background",
              isBase && isCanvasMode && "rounded-lg overflow-hidden border border-border/20 shadow-[0_0_40px_rgba(0,0,0,0.06)]"
            )}
            style={{
              maxWidth: canvasWidth,
            }}
          >
          {/* Page content — WYSIWYG with global styles scoped to canvas */}
          <div
            className="gs-page-content min-h-[60vh] relative"
            style={{
              backgroundColor: globalStyles?.colors?.background || "#ffffff",
              color: globalStyles?.colors?.foreground || "#111111",
            }}
          >
            {globalStyles && <GlobalStylesInjector globalStyles={globalStyles} scopeSelector=".gs-page-content" />}
            <V2DropdownStyles document={dropdownDoc} isEditor={true} />
            <EditorResponsiveStyles />
            <GridOverlay />
            <SmartGuidesOverlay />
            <DragMoveOverlay />
            <ResizeHandles />
            <SpacingOverlay />
            <DrawOverlay />
            {rootNodeIds.length === 0 ? (
              <EmptyCanvas isOver={isOver} />
            ) : (
              <>
                {rootNodeIds.map((nodeId) => (
                  <ElementRenderer
                    key={nodeId}
                    nodeId={nodeId}
                    isEditor={true}
                  />
                ))}
                {/* Drop zone indicator at bottom */}
                {isOver && (
                  <div className="h-2 bg-blue-500/30 transition-all" />
                )}
              </>
            )}
          </div>
        </div>
        </div>
      </div>
    </div>
  )
}
