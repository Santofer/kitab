"use client"

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { useEditorStore } from "@/stores/editor-store"
import { ELEMENT_REGISTRY } from "@/lib/element-registry"
import {
  Copy,
  Trash2,
  ArrowUp,
  ArrowDown,
  Paintbrush,
  ClipboardPaste,
  BoxSelect,
  Columns,
  Grid3x3,
  LayoutList,
  MousePointerClick,
} from "lucide-react"

interface CanvasContextMenuProps {
  nodeId: string
  children: React.ReactNode
}

export function CanvasContextMenu({ nodeId, children }: CanvasContextMenuProps) {
  const {
    duplicateNode,
    removeNode,
    reorderNode,
    selectNode,
    copyStyles,
    pasteStyles,
    wrapInContainer,
    pushHistory,
    nodes,
    clipboardStyles,
  } = useEditorStore()

  const node = nodes[nodeId]
  if (!node) return <>{children}</>

  const parent = node.parentId ? nodes[node.parentId] : null
  const siblings = parent ? parent.children : useEditorStore.getState().rootNodeIds
  const currentIndex = siblings.indexOf(nodeId)
  const canMoveUp = currentIndex > 0
  const canMoveDown = currentIndex < siblings.length - 1
  const meta = ELEMENT_REGISTRY[node.type]

  const handleDuplicate = () => {
    pushHistory()
    duplicateNode(nodeId)
  }

  const handleDelete = () => {
    pushHistory()
    removeNode(nodeId)
  }

  const handleMoveUp = () => {
    if (!canMoveUp) return
    pushHistory()
    reorderNode(nodeId, currentIndex - 1)
  }

  const handleMoveDown = () => {
    if (!canMoveDown) return
    pushHistory()
    reorderNode(nodeId, currentIndex + 1)
  }

  const handleSelectParent = () => {
    if (node.parentId) {
      selectNode(node.parentId)
    }
  }

  const handleWrapIn = (type: "container" | "flex" | "grid") => {
    pushHistory()
    wrapInContainer([nodeId], type)
  }

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuItem
          onClick={handleDuplicate}
          className="text-xs gap-2"
        >
          <Copy className="h-3.5 w-3.5" />
          Duplicate
        </ContextMenuItem>

        <ContextMenuItem
          onClick={handleDelete}
          className="text-xs gap-2 text-red-500 focus:text-red-500"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </ContextMenuItem>

        <ContextMenuSeparator />

        <ContextMenuItem
          onClick={handleMoveUp}
          disabled={!canMoveUp}
          className="text-xs gap-2"
        >
          <ArrowUp className="h-3.5 w-3.5" />
          Move Up
        </ContextMenuItem>

        <ContextMenuItem
          onClick={handleMoveDown}
          disabled={!canMoveDown}
          className="text-xs gap-2"
        >
          <ArrowDown className="h-3.5 w-3.5" />
          Move Down
        </ContextMenuItem>

        <ContextMenuSeparator />

        <ContextMenuSub>
          <ContextMenuSubTrigger className="text-xs gap-2">
            <BoxSelect className="h-3.5 w-3.5" />
            Wrap in...
          </ContextMenuSubTrigger>
          <ContextMenuSubContent className="w-40">
            <ContextMenuItem
              onClick={() => handleWrapIn("container")}
              className="text-xs gap-2"
            >
              <LayoutList className="h-3.5 w-3.5" />
              Container
            </ContextMenuItem>
            <ContextMenuItem
              onClick={() => handleWrapIn("flex")}
              className="text-xs gap-2"
            >
              <Columns className="h-3.5 w-3.5" />
              Flex
            </ContextMenuItem>
            <ContextMenuItem
              onClick={() => handleWrapIn("grid")}
              className="text-xs gap-2"
            >
              <Grid3x3 className="h-3.5 w-3.5" />
              Grid
            </ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>

        <ContextMenuSeparator />

        <ContextMenuItem
          onClick={() => copyStyles()}
          className="text-xs gap-2"
        >
          <Paintbrush className="h-3.5 w-3.5" />
          Copy Styles
        </ContextMenuItem>

        <ContextMenuItem
          onClick={() => {
            selectNode(nodeId)
            pasteStyles()
          }}
          disabled={!clipboardStyles}
          className="text-xs gap-2"
        >
          <ClipboardPaste className="h-3.5 w-3.5" />
          Paste Styles
        </ContextMenuItem>

        {node.parentId && (
          <>
            <ContextMenuSeparator />
            <ContextMenuItem
              onClick={handleSelectParent}
              className="text-xs gap-2"
            >
              <MousePointerClick className="h-3.5 w-3.5" />
              Select Parent
            </ContextMenuItem>
          </>
        )}
      </ContextMenuContent>
    </ContextMenu>
  )
}
