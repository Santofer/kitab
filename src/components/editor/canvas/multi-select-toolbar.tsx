"use client"

import { useCallback } from "react"
import { useEditorStore } from "@/stores/editor-store"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  AlignHorizontalJustifyStart,
  AlignHorizontalJustifyCenter,
  AlignHorizontalJustifyEnd,
  AlignVerticalJustifyStart,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  AlignHorizontalDistributeCenter,
  AlignVerticalDistributeCenter,
  Copy,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

// ---- Helpers: read DOM rects for selected nodes ----

interface NodeRect {
  id: string
  left: number
  top: number
  right: number
  bottom: number
  width: number
  height: number
  centerX: number
  centerY: number
}

function getNodeRects(nodeIds: string[]): NodeRect[] {
  const rects: NodeRect[] = []
  for (const id of nodeIds) {
    const el = document.querySelector(`[data-node-id="${id}"]`) as HTMLElement | null
    if (!el) continue
    const r = el.getBoundingClientRect()
    rects.push({
      id,
      left: r.left,
      top: r.top,
      right: r.right,
      bottom: r.bottom,
      width: r.width,
      height: r.height,
      centerX: r.left + r.width / 2,
      centerY: r.top + r.height / 2,
    })
  }
  return rects
}

// ---- Component ----

export function MultiSelectToolbar() {
  const selectedNodeIds = useEditorStore((s) => s.selectedNodeIds)
  const updateNodeStyles = useEditorStore((s) => s.updateNodeStyles)
  const pushHistory = useEditorStore((s) => s.pushHistory)
  const removeNode = useEditorStore((s) => s.removeNode)
  const duplicateNode = useEditorStore((s) => s.duplicateNode)
  const nodes = useEditorStore((s) => s.nodes)

  // ---- Alignment ----
  const handleAlign = useCallback(
    (direction: "left" | "center-h" | "right" | "top" | "center-v" | "bottom") => {
      const rects = getNodeRects(selectedNodeIds)
      if (rects.length < 2) return

      pushHistory()

      // Calculate target coordinate
      let target: number
      switch (direction) {
        case "left":
          target = Math.min(...rects.map((r) => r.left))
          break
        case "center-h": {
          const minL = Math.min(...rects.map((r) => r.left))
          const maxR = Math.max(...rects.map((r) => r.right))
          target = (minL + maxR) / 2
          break
        }
        case "right":
          target = Math.max(...rects.map((r) => r.right))
          break
        case "top":
          target = Math.min(...rects.map((r) => r.top))
          break
        case "center-v": {
          const minT = Math.min(...rects.map((r) => r.top))
          const maxB = Math.max(...rects.map((r) => r.bottom))
          target = (minT + maxB) / 2
          break
        }
        case "bottom":
          target = Math.max(...rects.map((r) => r.bottom))
          break
      }

      for (const rect of rects) {
        let deltaX = 0
        let deltaY = 0

        switch (direction) {
          case "left":
            deltaX = target - rect.left
            break
          case "center-h":
            deltaX = target - rect.centerX
            break
          case "right":
            deltaX = target - rect.right
            break
          case "top":
            deltaY = target - rect.top
            break
          case "center-v":
            deltaY = target - rect.centerY
            break
          case "bottom":
            deltaY = target - rect.bottom
            break
        }

        // Skip nodes that don't need moving
        if (Math.abs(deltaX) < 0.5 && Math.abs(deltaY) < 0.5) continue

        const node = nodes[rect.id]
        if (!node) continue

        // Apply offset via margin adjustments
        if (deltaX !== 0) {
          const currentML = parseFloat(node.styles.marginLeft || "0") || 0
          updateNodeStyles(rect.id, {
            marginLeft: `${currentML + deltaX}px`,
          })
        }
        if (deltaY !== 0) {
          const currentMT = parseFloat(node.styles.marginTop || "0") || 0
          updateNodeStyles(rect.id, {
            marginTop: `${currentMT + deltaY}px`,
          })
        }
      }

      toast.success(`Aligned ${direction.replace("-", " ")}`)
    },
    [selectedNodeIds, nodes, pushHistory, updateNodeStyles]
  )

  // ---- Distribute ----
  const handleDistribute = useCallback(
    (direction: "horizontal" | "vertical") => {
      const rects = getNodeRects(selectedNodeIds)
      if (rects.length < 3) {
        toast.info("Need at least 3 elements to distribute")
        return
      }

      pushHistory()

      if (direction === "horizontal") {
        // Sort by center X
        const sorted = [...rects].sort((a, b) => a.centerX - b.centerX)
        const first = sorted[0]
        const last = sorted[sorted.length - 1]
        const totalSpace = last.centerX - first.centerX
        const step = totalSpace / (sorted.length - 1)

        for (let i = 1; i < sorted.length - 1; i++) {
          const targetCenterX = first.centerX + step * i
          const deltaX = targetCenterX - sorted[i].centerX
          if (Math.abs(deltaX) < 0.5) continue

          const node = nodes[sorted[i].id]
          if (!node) continue

          const currentML = parseFloat(node.styles.marginLeft || "0") || 0
          updateNodeStyles(sorted[i].id, {
            marginLeft: `${currentML + deltaX}px`,
          })
        }
      } else {
        // Sort by center Y
        const sorted = [...rects].sort((a, b) => a.centerY - b.centerY)
        const first = sorted[0]
        const last = sorted[sorted.length - 1]
        const totalSpace = last.centerY - first.centerY
        const step = totalSpace / (sorted.length - 1)

        for (let i = 1; i < sorted.length - 1; i++) {
          const targetCenterY = first.centerY + step * i
          const deltaY = targetCenterY - sorted[i].centerY
          if (Math.abs(deltaY) < 0.5) continue

          const node = nodes[sorted[i].id]
          if (!node) continue

          const currentMT = parseFloat(node.styles.marginTop || "0") || 0
          updateNodeStyles(sorted[i].id, {
            marginTop: `${currentMT + deltaY}px`,
          })
        }
      }

      toast.success(`Distributed ${direction}ly`)
    },
    [selectedNodeIds, nodes, pushHistory, updateNodeStyles]
  )

  // ---- Group Actions ----
  const handleDeleteAll = useCallback(() => {
    const count = selectedNodeIds.length
    const ids = [...selectedNodeIds]
    for (const id of ids) {
      removeNode(id)
    }
    toast.success(`${count} elements deleted`)
  }, [selectedNodeIds, removeNode])

  const handleDuplicateAll = useCallback(() => {
    const count = selectedNodeIds.length
    for (const id of selectedNodeIds) {
      duplicateNode(id)
    }
    toast.success(`${count} elements duplicated`)
  }, [selectedNodeIds, duplicateNode])

  // Don't render if fewer than 2 nodes selected
  if (selectedNodeIds.length < 2) return null

  return (
    <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50">
      <TooltipProvider delayDuration={300}>
        <div className="flex items-center gap-0.5 rounded-full border border-border/50 bg-background/95 backdrop-blur-xl px-2 py-1.5 shadow-lg shadow-black/5 dark:shadow-black/20">
          {/* Selection count badge */}
          <span className="text-[10px] font-medium text-muted-foreground tabular-nums px-2">
            {selectedNodeIds.length} selected
          </span>

          <Separator orientation="vertical" className="mx-1 h-5" />

          {/* Align Horizontal */}
          <ToolbarButton
            icon={<AlignHorizontalJustifyStart className="h-3.5 w-3.5" />}
            tooltip="Align Left"
            onClick={() => handleAlign("left")}
          />
          <ToolbarButton
            icon={<AlignHorizontalJustifyCenter className="h-3.5 w-3.5" />}
            tooltip="Align Center"
            onClick={() => handleAlign("center-h")}
          />
          <ToolbarButton
            icon={<AlignHorizontalJustifyEnd className="h-3.5 w-3.5" />}
            tooltip="Align Right"
            onClick={() => handleAlign("right")}
          />

          <Separator orientation="vertical" className="mx-1 h-5" />

          {/* Align Vertical */}
          <ToolbarButton
            icon={<AlignVerticalJustifyStart className="h-3.5 w-3.5" />}
            tooltip="Align Top"
            onClick={() => handleAlign("top")}
          />
          <ToolbarButton
            icon={<AlignVerticalJustifyCenter className="h-3.5 w-3.5" />}
            tooltip="Align Middle"
            onClick={() => handleAlign("center-v")}
          />
          <ToolbarButton
            icon={<AlignVerticalJustifyEnd className="h-3.5 w-3.5" />}
            tooltip="Align Bottom"
            onClick={() => handleAlign("bottom")}
          />

          <Separator orientation="vertical" className="mx-1 h-5" />

          {/* Distribute */}
          <ToolbarButton
            icon={<AlignHorizontalDistributeCenter className="h-3.5 w-3.5" />}
            tooltip="Distribute Horizontally"
            onClick={() => handleDistribute("horizontal")}
          />
          <ToolbarButton
            icon={<AlignVerticalDistributeCenter className="h-3.5 w-3.5" />}
            tooltip="Distribute Vertically"
            onClick={() => handleDistribute("vertical")}
          />

          <Separator orientation="vertical" className="mx-1 h-5" />

          {/* Group actions */}
          <ToolbarButton
            icon={<Copy className="h-3.5 w-3.5" />}
            tooltip="Duplicate All"
            onClick={handleDuplicateAll}
          />
          <ToolbarButton
            icon={<Trash2 className="h-3.5 w-3.5 text-destructive" />}
            tooltip="Delete All"
            onClick={handleDeleteAll}
          />
        </div>
      </TooltipProvider>
    </div>
  )
}

// ---- Toolbar Button with Tooltip ----

function ToolbarButton({
  icon,
  tooltip,
  onClick,
}: {
  icon: React.ReactNode
  tooltip: string
  onClick: () => void
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 rounded-full"
          onClick={(e) => {
            e.stopPropagation()
            onClick()
          }}
        >
          {icon}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={8}>
        {tooltip}
      </TooltipContent>
    </Tooltip>
  )
}
