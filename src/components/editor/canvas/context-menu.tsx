"use client"

import { useCallback, useEffect, useState } from "react"
import { useEditorStore } from "@/stores/editor-store"
import {
  Copy,
  Clipboard,
  Scissors,
  Trash2,
  Layers,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  ChevronsUp,
  ChevronsDown,
  BoxSelect,
  Ungroup,
  Paintbrush,
  Code,
} from "lucide-react"
import { nodeToHtml, copyHtmlToClipboard } from "@/lib/node-to-html"
import { toast } from "sonner"

interface ContextMenuState {
  x: number
  y: number
  nodeId: string
}

export function CanvasContextMenuPortal() {
  const [menu, setMenu] = useState<ContextMenuState | null>(null)

  // Store actions
  const selectNode = useEditorStore((s) => s.selectNode)
  const removeNode = useEditorStore((s) => s.removeNode)
  const duplicateNode = useEditorStore((s) => s.duplicateNode)
  const copySection = useEditorStore((s) => s.copySection)
  const pasteSection = useEditorStore((s) => s.pasteSection)
  const copyStyles = useEditorStore((s) => s.copyStyles)
  const pasteStyles = useEditorStore((s) => s.pasteStyles)
  const wrapInContainer = useEditorStore((s) => s.wrapInContainer)
  const unwrapNode = useEditorStore((s) => s.unwrapNode)
  const setNodeLocked = useEditorStore((s) => s.setNodeLocked)
  const setNodeHidden = useEditorStore((s) => s.setNodeHidden)
  const reorderNode = useEditorStore((s) => s.reorderNode)
  const nodes = useEditorStore((s) => s.nodes)
  const rootNodeIds = useEditorStore((s) => s.rootNodeIds)
  const clipboardStyles = useEditorStore((s) => s.clipboardStyles)
  const clipboardNodes = useEditorStore((s) => s.clipboardNodes)

  // Listen for right-click on elements
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      // Find the closest element with data-node-id
      const target = e.target as HTMLElement
      const nodeEl = target.closest("[data-node-id]") as HTMLElement
      if (!nodeEl) {
        setMenu(null)
        return
      }

      // Make sure we're inside the editor canvas
      const canvas = nodeEl.closest(".gs-page-content")
      if (!canvas) return

      e.preventDefault()
      const nodeId = nodeEl.getAttribute("data-node-id")!
      selectNode(nodeId)
      setMenu({ x: e.clientX, y: e.clientY, nodeId })
    }

    const handleClick = () => setMenu(null)
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(null)
    }
    const handleScroll = () => setMenu(null)

    document.addEventListener("contextmenu", handleContextMenu)
    document.addEventListener("click", handleClick)
    document.addEventListener("keydown", handleKeyDown)
    window.addEventListener("scroll", handleScroll, true)

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu)
      document.removeEventListener("click", handleClick)
      document.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("scroll", handleScroll, true)
    }
  }, [selectNode])

  const handleAction = useCallback(
    (action: () => void) => {
      action()
      setMenu(null)
    },
    []
  )

  if (!menu) return null

  const node = nodes[menu.nodeId]
  if (!node) return null

  const isLocked = !!node.locked
  const isHidden = !!node.hidden
  const hasChildren = node.children.length > 0
  const parentChildren = node.parentId
    ? nodes[node.parentId]?.children || []
    : rootNodeIds
  const currentIndex = parentChildren.indexOf(menu.nodeId)
  const canMoveUp = currentIndex > 0
  const canMoveDown = currentIndex < parentChildren.length - 1

  // Position: adjust if near viewport edges
  const menuWidth = 220
  const menuHeight = 500
  const x =
    menu.x + menuWidth > window.innerWidth ? menu.x - menuWidth : menu.x
  const y =
    menu.y + menuHeight > window.innerHeight
      ? Math.max(8, menu.y - menuHeight)
      : menu.y

  return (
    <div
      className="fixed z-[9999] min-w-[200px] rounded-lg border border-border/60 bg-popover/95 backdrop-blur-xl shadow-xl py-1 text-xs"
      style={{ left: x, top: y }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Cut / Copy / Paste */}
      <MenuItem
        icon={Scissors}
        label="Cut"
        shortcut="⌘X"
        onClick={() =>
          handleAction(() => {
            copySection(menu.nodeId)
            removeNode(menu.nodeId)
          })
        }
      />
      <MenuItem
        icon={Copy}
        label="Copy"
        shortcut="⌘C"
        onClick={() => handleAction(() => copySection(menu.nodeId))}
      />
      <MenuItem
        icon={Clipboard}
        label="Paste"
        shortcut="⌘V"
        onClick={() => handleAction(() => pasteSection())}
        disabled={!clipboardNodes}
      />
      <Separator />

      {/* Duplicate / Delete */}
      <MenuItem
        icon={Layers}
        label="Duplicate"
        shortcut="⌘D"
        onClick={() => handleAction(() => duplicateNode(menu.nodeId))}
      />
      <MenuItem
        icon={Trash2}
        label="Delete"
        shortcut="Del"
        onClick={() => handleAction(() => removeNode(menu.nodeId))}
        destructive
      />
      <Separator />

      {/* Wrap / Unwrap */}
      <MenuItem
        icon={BoxSelect}
        label="Wrap in Container"
        onClick={() => handleAction(() => wrapInContainer([menu.nodeId]))}
      />
      {hasChildren && (
        <MenuItem
          icon={Ungroup}
          label="Unwrap Children"
          onClick={() => handleAction(() => unwrapNode(menu.nodeId))}
        />
      )}
      <Separator />

      {/* Copy/Paste Styles */}
      <MenuItem
        icon={Paintbrush}
        label="Copy Styles"
        onClick={() => handleAction(() => copyStyles())}
      />
      <MenuItem
        icon={Paintbrush}
        label="Paste Styles"
        onClick={() => handleAction(() => pasteStyles())}
        disabled={!clipboardStyles}
      />
      <MenuItem
        icon={Code}
        label="Copy as HTML"
        shortcut="⌘⇧H"
        onClick={() =>
          handleAction(async () => {
            const html = nodeToHtml(menu.nodeId, nodes)
            const ok = await copyHtmlToClipboard(html)
            if (ok) toast.success("HTML copied to clipboard")
            else toast.error("Failed to copy HTML")
          })
        }
      />
      <Separator />

      {/* Lock / Hide */}
      <MenuItem
        icon={isLocked ? Unlock : Lock}
        label={isLocked ? "Unlock" : "Lock"}
        onClick={() =>
          handleAction(() => setNodeLocked(menu.nodeId, !isLocked))
        }
      />
      <MenuItem
        icon={isHidden ? Eye : EyeOff}
        label={isHidden ? "Show" : "Hide"}
        onClick={() =>
          handleAction(() => setNodeHidden(menu.nodeId, !isHidden))
        }
      />
      <Separator />

      {/* Ordering */}
      <MenuItem
        icon={ChevronsUp}
        label="Move to Top"
        onClick={() => handleAction(() => reorderNode(menu.nodeId, 0))}
        disabled={!canMoveUp}
      />
      <MenuItem
        icon={ArrowUp}
        label="Bring Forward"
        onClick={() =>
          handleAction(() => reorderNode(menu.nodeId, currentIndex - 1))
        }
        disabled={!canMoveUp}
      />
      <MenuItem
        icon={ArrowDown}
        label="Send Backward"
        onClick={() =>
          handleAction(() => reorderNode(menu.nodeId, currentIndex + 1))
        }
        disabled={!canMoveDown}
      />
      <MenuItem
        icon={ChevronsDown}
        label="Move to Bottom"
        onClick={() =>
          handleAction(() =>
            reorderNode(menu.nodeId, parentChildren.length - 1)
          )
        }
        disabled={!canMoveDown}
      />
    </div>
  )
}

// ---- Sub-components ----

function MenuItem({
  icon: Icon,
  label,
  shortcut,
  onClick,
  disabled,
  destructive,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  shortcut?: string
  onClick: () => void
  disabled?: boolean
  destructive?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`w-full flex items-center gap-2.5 px-3 py-1.5 text-left text-xs transition-colors
        ${disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}
        ${
          destructive
            ? "text-red-500 hover:bg-red-500/10"
            : "text-popover-foreground hover:bg-accent"
        }
      `}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span className="flex-1">{label}</span>
      {shortcut && (
        <span className="text-[10px] text-muted-foreground">{shortcut}</span>
      )}
    </button>
  )
}

function Separator() {
  return <div className="my-1 h-px bg-border/50" />
}
