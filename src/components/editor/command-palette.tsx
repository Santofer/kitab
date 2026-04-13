"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useEditorStore, type LeftPanelTab } from "@/stores/editor-store"
import { ELEMENT_REGISTRY } from "@/lib/element-registry"
import { toast } from "sonner"
import { Search, X, Code, FileInput } from "lucide-react"
import { nodeToHtml, copyHtmlToClipboard } from "@/lib/node-to-html"
import type { NodeType } from "@/types/editor-nodes"

interface Command {
  id: string
  label: string
  category: "element" | "action" | "panel" | "view"
  icon?: React.ComponentType<{ className?: string }>
  shortcut?: string
  action: () => void
}

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // Store references
  const addNode = useEditorStore((s) => s.addNode)
  const undo = useEditorStore((s) => s.undo)
  const redo = useEditorStore((s) => s.redo)
  const duplicateNode = useEditorStore((s) => s.duplicateNode)
  const removeNode = useEditorStore((s) => s.removeNode)
  const copyStyles = useEditorStore((s) => s.copyStyles)
  const pasteStyles = useEditorStore((s) => s.pasteStyles)
  const toggleGrid = useEditorStore((s) => s.toggleGrid)
  const setDrawMode = useEditorStore((s) => s.setDrawMode)
  const setLeftPanelTab = useEditorStore((s) => s.setLeftPanelTab)
  const toggleLeftPanel = useEditorStore((s) => s.toggleLeftPanel)
  const toggleRightPanel = useEditorStore((s) => s.toggleRightPanel)
  const setZoom = useEditorStore((s) => s.setZoom)
  const zoom = useEditorStore((s) => s.zoom)
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId)
  const nodes = useEditorStore((s) => s.nodes)
  const rootNodeIds = useEditorStore((s) => s.rootNodeIds)
  const leftPanelOpen = useEditorStore((s) => s.leftPanelOpen)
  const drawMode = useEditorStore((s) => s.drawMode)
  const getSelectedNode = useEditorStore((s) => s.getSelectedNode)

  // Build commands list
  const commands = useMemo<Command[]>(() => {
    const cmds: Command[] = []

    // Element commands
    for (const [type, meta] of Object.entries(ELEMENT_REGISTRY)) {
      cmds.push({
        id: `add-${type}`,
        label: `Add ${meta.label}`,
        category: "element",
        icon: meta.icon,
        action: () => {
          // Smart placement (same logic as elements panel)
          if (type === "section") {
            addNode(type as NodeType, null)
            toast.success(`${meta.label} added`)
            return
          }
          const selectedNode = getSelectedNode()
          if (selectedNode) {
            const selectedMeta = ELEMENT_REGISTRY[selectedNode.type]
            if (selectedMeta?.isContainer) {
              addNode(type as NodeType, selectedNode.id)
            } else if (selectedNode.parentId) {
              addNode(type as NodeType, selectedNode.parentId)
            } else {
              addNode(type as NodeType, null)
            }
          } else if (rootNodeIds.length > 0) {
            const lastRootId = rootNodeIds[rootNodeIds.length - 1]
            const lastRoot = useEditorStore.getState().nodes[lastRootId]
            if (lastRoot?.children.length > 0) {
              addNode(type as NodeType, lastRoot.children[0])
            } else {
              addNode(type as NodeType, lastRootId)
            }
          } else {
            const sectionId = addNode("section", null)
            const containerId = addNode("container", sectionId)
            addNode(type as NodeType, containerId)
          }
          toast.success(`${meta.label} added`)
        },
      })
    }

    // Action commands
    cmds.push(
      {
        id: "undo",
        label: "Undo",
        category: "action",
        shortcut: "\u2318Z",
        action: () => {
          undo()
          toast.success("Undo")
        },
      },
      {
        id: "redo",
        label: "Redo",
        category: "action",
        shortcut: "\u2318\u21e7Z",
        action: () => {
          redo()
          toast.success("Redo")
        },
      },
      {
        id: "save",
        label: "Save Page",
        category: "action",
        shortcut: "\u2318S",
        action: () => {
          document.dispatchEvent(
            new KeyboardEvent("keydown", { key: "s", ctrlKey: true })
          )
        },
      },
      {
        id: "duplicate",
        label: "Duplicate Element",
        category: "action",
        shortcut: "\u2318D",
        action: () => {
          if (selectedNodeId) {
            duplicateNode(selectedNodeId)
            toast.success("Duplicated")
          }
        },
      },
      {
        id: "delete",
        label: "Delete Element",
        category: "action",
        shortcut: "Del",
        action: () => {
          if (selectedNodeId) {
            removeNode(selectedNodeId)
            toast.success("Deleted")
          }
        },
      },
      {
        id: "copy-styles",
        label: "Copy Styles",
        category: "action",
        shortcut: "\u2318C",
        action: () => {
          copyStyles()
          toast.success("Styles copied")
        },
      },
      {
        id: "paste-styles",
        label: "Paste Styles",
        category: "action",
        shortcut: "\u2318V",
        action: () => {
          pasteStyles()
          toast.success("Styles pasted")
        },
      },
      {
        id: "toggle-grid",
        label: "Toggle Grid Overlay",
        category: "action",
        shortcut: "G",
        action: () => {
          toggleGrid()
        },
      },
      {
        id: "toggle-draw",
        label: "Toggle Draw Mode",
        category: "action",
        shortcut: "F",
        action: () => {
          setDrawMode(!drawMode, "flex")
        },
      },
      {
        id: "copy-as-html",
        label: "Copy as HTML",
        category: "action",
        icon: Code,
        shortcut: "\u2318\u21e7H",
        action: async () => {
          if (selectedNodeId) {
            const html = nodeToHtml(selectedNodeId, nodes)
            const ok = await copyHtmlToClipboard(html)
            if (ok) toast.success("HTML copied to clipboard")
            else toast.error("Failed to copy HTML")
          } else {
            toast.error("No element selected")
          }
        },
      },
      {
        id: "import-html",
        label: "Import HTML",
        category: "action",
        icon: FileInput,
        action: () => {
          window.dispatchEvent(new CustomEvent("open-import-dialog"))
        },
      }
    )

    // Panel commands
    const panels: { key: LeftPanelTab; label: string }[] = [
      { key: "elements", label: "Elements" },
      { key: "navigator", label: "Navigator" },
      { key: "blocks", label: "Blocks" },
      { key: "layouts", label: "Layouts" },
      { key: "cms", label: "CMS" },
      { key: "pages", label: "Pages" },
      { key: "assets", label: "Assets" },
      { key: "global-styles", label: "Global Styles & Tokens" },
    ]
    for (const panel of panels) {
      cmds.push({
        id: `panel-${panel.key}`,
        label: `Open ${panel.label}`,
        category: "panel",
        action: () => {
          setLeftPanelTab(panel.key)
          if (!leftPanelOpen) toggleLeftPanel()
        },
      })
    }

    // View commands
    cmds.push(
      {
        id: "zoom-in",
        label: "Zoom In",
        category: "view",
        shortcut: "\u2318+",
        action: () => setZoom(Math.min(zoom + 0.1, 2)),
      },
      {
        id: "zoom-out",
        label: "Zoom Out",
        category: "view",
        shortcut: "\u2318-",
        action: () => setZoom(Math.max(zoom - 0.1, 0.25)),
      },
      {
        id: "zoom-100",
        label: "Zoom to 100%",
        category: "view",
        shortcut: "\u23180",
        action: () => setZoom(1),
      },
      {
        id: "toggle-left",
        label: "Toggle Left Panel",
        category: "view",
        action: () => toggleLeftPanel(),
      },
      {
        id: "toggle-right",
        label: "Toggle Right Panel",
        category: "view",
        action: () => toggleRightPanel(),
      }
    )

    return cmds
  }, [
    addNode,
    undo,
    redo,
    duplicateNode,
    removeNode,
    copyStyles,
    pasteStyles,
    toggleGrid,
    setDrawMode,
    drawMode,
    nodes,
    setLeftPanelTab,
    leftPanelOpen,
    toggleLeftPanel,
    toggleRightPanel,
    setZoom,
    zoom,
    selectedNodeId,
    rootNodeIds,
    getSelectedNode,
  ])

  // Filter commands
  const filtered = useMemo(() => {
    if (!query.trim()) return commands
    const q = query.toLowerCase()
    return commands.filter((cmd) => cmd.label.toLowerCase().includes(q))
  }, [commands, query])

  // Open/Close handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setOpen((prev) => !prev)
        setQuery("")
        setSelectedIndex(0)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  // Focus input when opening
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  // Reset selection when filter changes
  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  // Keyboard navigation
  const handleInputKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault()
        setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1))
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setSelectedIndex((i) => Math.max(i - 1, 0))
      } else if (e.key === "Enter" && filtered[selectedIndex]) {
        e.preventDefault()
        filtered[selectedIndex].action()
        setOpen(false)
      } else if (e.key === "Escape") {
        setOpen(false)
      }
    },
    [filtered, selectedIndex]
  )

  // Scroll selected item into view
  useEffect(() => {
    if (listRef.current) {
      const item = listRef.current.querySelector(
        `[data-index="${selectedIndex}"]`
      )
      item?.scrollIntoView({ block: "nearest" })
    }
  }, [selectedIndex])

  if (!open) return null

  // Group filtered commands by category
  const categoryLabels: Record<string, string> = {
    element: "Elements",
    action: "Actions",
    panel: "Panels",
    view: "View",
  }
  const grouped = filtered.reduce(
    (acc, cmd) => {
      if (!acc[cmd.category]) acc[cmd.category] = []
      acc[cmd.category].push(cmd)
      return acc
    },
    {} as Record<string, Command[]>
  )

  let globalIndex = 0

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[9998] bg-black/40 backdrop-blur-sm"
        onClick={() => setOpen(false)}
      />

      {/* Dialog */}
      <div className="fixed top-[20%] left-1/2 -translate-x-1/2 z-[9999] w-full max-w-lg">
        <div className="rounded-xl border border-border/60 bg-popover/95 backdrop-blur-xl shadow-2xl overflow-hidden">
          {/* Search input */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border/40">
            <Search className="h-4 w-4 text-muted-foreground shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Type a command or search..."
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/60"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Results */}
          <div ref={listRef} className="max-h-[360px] overflow-y-auto p-1.5">
            {filtered.length === 0 && (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No results found
              </div>
            )}
            {Object.entries(grouped).map(([category, cmds]) => (
              <div key={category}>
                <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/50">
                  {categoryLabels[category] || category}
                </div>
                {cmds.map((cmd) => {
                  const idx = globalIndex++
                  const isActive = idx === selectedIndex
                  const Icon = cmd.icon
                  return (
                    <button
                      key={cmd.id}
                      data-index={idx}
                      onClick={() => {
                        cmd.action()
                        setOpen(false)
                      }}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                        isActive
                          ? "bg-accent text-accent-foreground"
                          : "text-popover-foreground hover:bg-accent/50"
                      }`}
                    >
                      {Icon && (
                        <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                      )}
                      {!Icon && <div className="w-4" />}
                      <span className="flex-1 text-left truncate">
                        {cmd.label}
                      </span>
                      {cmd.shortcut && (
                        <span className="text-[10px] text-muted-foreground/60 font-mono">
                          {cmd.shortcut}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            ))}
          </div>

          {/* Footer hint */}
          <div className="border-t border-border/40 px-4 py-2 flex items-center gap-4 text-[10px] text-muted-foreground/50">
            <span>↑↓ Navigate</span>
            <span>↵ Execute</span>
            <span>Esc Close</span>
          </div>
        </div>
      </div>
    </>
  )
}
