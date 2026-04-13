"use client"

import { useRef, useState, useEffect } from "react"
import { useEditorStore } from "@/stores/editor-store"
import { ELEMENT_REGISTRY } from "@/lib/element-registry"
import { cn } from "@/lib/utils"
import {
  Layers,
  ChevronRight,
  ChevronDown,
  ChevronsUpDown,
  ChevronsDownUp,
  Eye,
  EyeOff,
  Trash2,
  Copy,
  Lock,
} from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"

// ---- DnD State ----

type DropPosition = "before" | "inside" | "after"

interface DragState {
  draggedId: string | null
  overId: string | null
  position: DropPosition | null
}

const initialDragState: DragState = {
  draggedId: null,
  overId: null,
  position: null,
}

export function NavigatorPanel() {
  const rootNodeIds = useEditorStore((s) => s.rootNodeIds)
  const [dragState, setDragState] = useState<DragState>(initialDragState)
  const [expandSignal, setExpandSignal] = useState(0)
  const [collapseSignal, setCollapseSignal] = useState(0)

  return (
    <div className="flex h-full flex-col">
      {/* Panel header */}
      <div className="flex items-center justify-between border-b border-border/30 px-3 py-2">
        <span className="text-xs font-semibold text-foreground">Navigator</span>
        {rootNodeIds.length > 0 && (
          <div className="flex items-center gap-0.5">
            <button
              onClick={() => setExpandSignal((p) => p + 1)}
              className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
              title="Expand all"
            >
              <ChevronsUpDown className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setCollapseSignal((p) => p + 1)}
              className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
              title="Collapse all"
            >
              <ChevronsDownUp className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => {
                if (!window.confirm("Clear all elements from the canvas?")) return
                const state = useEditorStore.getState()
                const ids = [...state.rootNodeIds]
                ids.forEach((id) => state.removeNode(id))
              }}
              className="p-1 rounded text-muted-foreground hover:text-red-500 hover:bg-muted/50 transition-colors"
              title="Clear all"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Tree view */}
      <ScrollArea className="flex-1">
        <div className="p-1">
          {rootNodeIds.length === 0 ? (
            <div className="text-center py-8 text-xs text-muted-foreground">
              No elements yet.
              <br />
              Add elements from the Elements tab.
            </div>
          ) : (
            <div className="space-y-0">
              {rootNodeIds.map((nodeId) => (
                <NavigatorNode
                  key={nodeId}
                  nodeId={nodeId}
                  depth={0}
                  dragState={dragState}
                  setDragState={setDragState}
                  expandSignal={expandSignal}
                  collapseSignal={collapseSignal}
                />
              ))}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}

// ---- Tree Node ----

interface NavigatorNodeProps {
  nodeId: string
  depth: number
  dragState: DragState
  setDragState: React.Dispatch<React.SetStateAction<DragState>>
  expandSignal: number
  collapseSignal: number
}

function NavigatorNode({ nodeId, depth, dragState, setDragState, expandSignal, collapseSignal }: NavigatorNodeProps) {
  const node = useEditorStore((s) => s.nodes[nodeId])
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId)
  const selectNode = useEditorStore((s) => s.selectNode)
  const removeNode = useEditorStore((s) => s.removeNode)
  const duplicateNode = useEditorStore((s) => s.duplicateNode)
  const setNodeHidden = useEditorStore((s) => s.setNodeHidden)
  const moveNode = useEditorStore((s) => s.moveNode)
  const updateNodeProps = useEditorStore((s) => s.updateNodeProps)

  const [isExpanded, setIsExpanded] = useState(depth < 2)
  const [isRenaming, setIsRenaming] = useState(false)

  // React to expand/collapse all signals
  useEffect(() => {
    if (expandSignal > 0) setIsExpanded(true)
  }, [expandSignal])

  useEffect(() => {
    if (collapseSignal > 0) setIsExpanded(false)
  }, [collapseSignal])
  const [renameValue, setRenameValue] = useState("")
  const rowRef = useRef<HTMLDivElement>(null)
  const renameInputRef = useRef<HTMLInputElement>(null)

  // Auto-scroll navigator to selected element when clicked on canvas
  const isSelected = selectedNodeId === nodeId
  useEffect(() => {
    if (isSelected && rowRef.current) {
      rowRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" })
    }
  }, [isSelected])

  if (!node) return null

  const meta = ELEMENT_REGISTRY[node.type]
  const hasChildren = node.children.length > 0
  const isContainer = meta?.isContainer === true
  const Icon = meta?.icon || Layers

  const isDragged = dragState.draggedId === nodeId
  const isOver = dragState.overId === nodeId
  const dropPosition = isOver ? dragState.position : null

  // ---- Rename ----

  const startRenaming = () => {
    setRenameValue(node.label || meta?.label || node.type)
    setIsRenaming(true)
    setTimeout(() => renameInputRef.current?.select(), 50)
  }

  const commitRename = () => {
    const trimmed = renameValue.trim()
    if (trimmed && trimmed !== (meta?.label || node.type)) {
      updateNodeProps(nodeId, { label: trimmed })
    } else if (!trimmed) {
      updateNodeProps(nodeId, { label: undefined })
    }
    setIsRenaming(false)
  }

  const cancelRename = () => {
    setIsRenaming(false)
  }

  // ---- Drag & Drop ----

  const handleDragStart = (e: React.DragEvent) => {
    e.stopPropagation()
    e.dataTransfer.effectAllowed = "move"
    e.dataTransfer.setData("text/plain", nodeId)
    setDragState({ draggedId: nodeId, overId: null, position: null })
  }

  const handleDragEnd = () => {
    setDragState(initialDragState)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (dragState.draggedId === nodeId) return

    const rect = rowRef.current?.getBoundingClientRect()
    if (!rect) return

    const y = e.clientY - rect.top
    const h = rect.height

    let position: DropPosition
    if (isContainer && y > h * 0.25 && y < h * 0.75) {
      position = "inside"
    } else if (y < h / 2) {
      position = "before"
    } else {
      position = "after"
    }

    setDragState((prev) => ({
      ...prev,
      overId: nodeId,
      position,
    }))
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.stopPropagation()
    if (!rowRef.current?.contains(e.relatedTarget as Node)) {
      setDragState((prev) => ({
        ...prev,
        overId: prev.overId === nodeId ? null : prev.overId,
        position: prev.overId === nodeId ? null : prev.position,
      }))
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const draggedId = dragState.draggedId
    if (!draggedId || draggedId === nodeId) {
      setDragState(initialDragState)
      return
    }

    const position = dragState.position

    if (position === "inside" && isContainer) {
      moveNode(draggedId, nodeId)
      setIsExpanded(true)
    } else if (position === "before") {
      const parent = node.parentId
      const siblings = parent
        ? useEditorStore.getState().nodes[parent]?.children || []
        : useEditorStore.getState().rootNodeIds
      const myIndex = siblings.indexOf(nodeId)
      moveNode(draggedId, parent, myIndex)
    } else if (position === "after") {
      const parent = node.parentId
      const siblings = parent
        ? useEditorStore.getState().nodes[parent]?.children || []
        : useEditorStore.getState().rootNodeIds
      const myIndex = siblings.indexOf(nodeId)
      moveNode(draggedId, parent, myIndex + 1)
    }

    setDragState(initialDragState)
  }

  // ---- Drop indicator classes ----

  const dropIndicatorClass = (() => {
    if (!isOver || !dropPosition) return ""
    if (dropPosition === "before") return "before:absolute before:inset-x-0 before:-top-[1px] before:h-[2px] before:bg-blue-500 before:rounded-full"
    if (dropPosition === "after") return "after:absolute after:inset-x-0 after:-bottom-[1px] after:h-[2px] after:bg-blue-500 after:rounded-full"
    if (dropPosition === "inside") return "ring-1 ring-blue-500 ring-inset"
    return ""
  })()

  return (
    <div>
      {/* Node row */}
      <div
        ref={rowRef}
        className={cn(
          "group relative flex items-center gap-1 rounded-md px-1 py-[3px] text-xs cursor-pointer transition-colors",
          isSelected
            ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
            : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
          isDragged && "opacity-40",
          dropIndicatorClass
        )}
        style={{ paddingLeft: `${depth * 12 + 4}px` }}
        onClick={(e) => {
          e.stopPropagation()
          selectNode(nodeId)
        }}
        onDoubleClick={(e) => {
          e.stopPropagation()
          startRenaming()
        }}
        draggable={!isRenaming && !node.locked}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Expand toggle */}
        {hasChildren ? (
          <button
            onClick={(e) => {
              e.stopPropagation()
              setIsExpanded(!isExpanded)
            }}
            className="shrink-0 p-0 hover:bg-muted rounded"
          >
            {isExpanded ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
          </button>
        ) : (
          <span className="w-3 shrink-0" />
        )}

        {/* Icon */}
        <Icon className="h-3 w-3 shrink-0" />

        {/* Label (editable on double-click) */}
        {isRenaming ? (
          <input
            ref={renameInputRef}
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitRename()
              if (e.key === "Escape") cancelRename()
              e.stopPropagation()
            }}
            onClick={(e) => e.stopPropagation()}
            className="flex-1 min-w-0 h-5 px-1 text-[11px] bg-background border border-border rounded focus:outline-none focus:ring-1 focus:ring-primary"
            autoFocus
          />
        ) : (
          <span className="truncate flex-1 text-[11px]">
            {node.label || meta?.label || node.type}
          </span>
        )}

        {/* Lock indicator */}
        {node.locked && (
          <Lock className="h-3 w-3 text-muted-foreground/40 shrink-0" />
        )}

        {/* Hidden indicator */}
        {node.hidden && (
          <EyeOff className="h-3 w-3 text-muted-foreground/40 shrink-0" />
        )}

        {/* Actions (on hover) */}
        {!isRenaming && (
          <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
            <button
              onClick={(e) => {
                e.stopPropagation()
                setNodeHidden(nodeId, !node.hidden)
              }}
              className="p-0.5 rounded hover:bg-muted"
              title={node.hidden ? "Show" : "Hide"}
            >
              {node.hidden ? (
                <EyeOff className="h-3 w-3" />
              ) : (
                <Eye className="h-3 w-3" />
              )}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                duplicateNode(nodeId)
              }}
              className="p-0.5 rounded hover:bg-muted"
              title="Duplicate"
            >
              <Copy className="h-3 w-3" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                removeNode(nodeId)
              }}
              className="p-0.5 rounded hover:bg-red-500/10 hover:text-red-500"
              title="Delete"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div>
          {node.children.map((childId) => (
            <NavigatorNode
              key={childId}
              nodeId={childId}
              depth={depth + 1}
              dragState={dragState}
              setDragState={setDragState}
              expandSignal={expandSignal}
              collapseSignal={collapseSignal}
            />
          ))}
        </div>
      )}
    </div>
  )
}
