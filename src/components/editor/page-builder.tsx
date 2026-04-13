"use client"

import { useEffect, useCallback, useState } from "react"
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core"
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable"
import { useEditorStore, type LeftPanelTab } from "@/stores/editor-store"
import { EditorToolbar } from "./editor-toolbar"
import { BreakpointBar } from "./breakpoint-bar"
import { EditorBottomToolbar } from "./editor-bottom-toolbar"
import { ElementsPanel } from "./panels/elements-panel"
import { NavigatorPanel } from "./panels/navigator-panel"
import { BlocksPanel } from "./panels/blocks-panel"
import { LayoutsPanel } from "./panels/layouts-panel"
import { GlobalStylesPanel } from "./panels/global-styles-panel"
import { PagesPanel } from "./panels/pages-panel"
import { CMSPanel } from "./panels/cms-panel"
import { AssetsPanel } from "./panels/assets-panel"
import { VariantsPanel } from "./panels/variants-panel"
import { AIStylesPanel } from "./panels/ai-styles-panel"
import { StylePanel } from "./panels/style-panel"
import { EditorCanvas } from "./canvas/editor-canvas"
import { useAutoSave } from "@/hooks/use-auto-save"
import { useEditorKeyboard } from "@/hooks/use-editor-keyboard"
import { ELEMENT_REGISTRY } from "@/lib/element-registry"
import type { PageDocument, NodeType } from "@/types/editor-nodes"
import type { GlobalStyles } from "@/types"
import { cn } from "@/lib/utils"
import { CommandPalette } from "./command-palette"
import { ImportDialog } from "./import-dialog"
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"
import {
  Plus,
  Compass,
  LayoutTemplate,
  FileStack,
  FileText,
  Database,
  Paintbrush,
  Image as ImageIcon,
  ToggleLeft,
  Sparkles,
} from "lucide-react"

// ---- Icon Rail Tab Config ----

const ICON_RAIL_TABS: { key: LeftPanelTab; icon: typeof Plus; label: string }[] = [
  { key: "elements", icon: Plus, label: "Elements" },
  { key: "blocks", icon: LayoutTemplate, label: "Blocks" },
  { key: "layouts", icon: FileStack, label: "Layouts" },
  { key: "pages", icon: FileText, label: "Pages" },
  { key: "cms", icon: Database, label: "CMS" },
  { key: "navigator", icon: Compass, label: "Navigator" },
  { key: "assets", icon: ImageIcon, label: "Assets" },
  { key: "global-styles", icon: Paintbrush, label: "Styles" },
  { key: "variants", icon: ToggleLeft, label: "Variants" },
  { key: "ai-styles", icon: Sparkles, label: "AI Styles" },
]

interface PageBuilderProps {
  pageId: string
  siteId: string
  pageName: string
  initialDocument: PageDocument
  siteName: string
  initialGlobalStyles?: GlobalStyles
  languageCode?: string
}

export function PageBuilder({
  pageId,
  siteId,
  pageName,
  initialDocument,
  siteName,
  initialGlobalStyles,
  languageCode,
}: PageBuilderProps) {
  const {
    initPage,
    addNode,
    selectNode,
    setDragging,
    leftPanelOpen,
    leftPanelTab,
    setLeftPanelTab,
    toggleLeftPanel,
    rightPanelOpen,
    selectedNodeId,
    rootNodeIds,
  } = useEditorStore()

  const [dragBlockType, setDragBlockType] = useState<string | null>(null)
  const [importDialogOpen, setImportDialogOpen] = useState(false)

  // Initialize store with page data
  useEffect(() => {
    initPage(pageId, siteId, pageName, initialDocument, initialGlobalStyles, languageCode)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageId])

  // Listen for custom event to open import dialog (from command palette)
  useEffect(() => {
    const handler = () => setImportDialogOpen(true)
    window.addEventListener("open-import-dialog", handler)
    return () => window.removeEventListener("open-import-dialog", handler)
  }, [])

  // Hooks
  useAutoSave()
  useEditorKeyboard()

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  // DnD handlers
  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      setDragging(true)
      const data = event.active.data.current
      if (data?.type === "new-element") {
        setDragBlockType(data.elementType as string)
      }
    },
    [setDragging]
  )

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setDragging(false)
      setDragBlockType(null)

      const { active, over } = event
      if (!over) return

      const activeData = active.data.current

      if (activeData?.type === "new-element") {
        const elementType = activeData.elementType as NodeType

        // For sections, always add to root
        if (elementType === "section") {
          addNode("section", null)
        } else {
          // Smart placement: add inside selected container, or create section wrapper
          const selectedNode = useEditorStore.getState().getSelectedNode()
          if (selectedNode) {
            const meta = ELEMENT_REGISTRY[selectedNode.type]
            if (meta?.isContainer) {
              addNode(elementType, selectedNode.id)
            } else if (selectedNode.parentId) {
              addNode(elementType, selectedNode.parentId)
            } else {
              addNode(elementType, null)
            }
          } else if (rootNodeIds.length > 0) {
            // Add to last root section's first child container
            const lastRootId = rootNodeIds[rootNodeIds.length - 1]
            const lastRoot = useEditorStore.getState().nodes[lastRootId]
            if (lastRoot?.children.length > 0) {
              addNode(elementType, lastRoot.children[0])
            } else {
              addNode(elementType, lastRootId)
            }
          } else {
            // Empty canvas — auto-create section > container > element
            const sectionId = addNode("section", null)
            const containerId = addNode("container", sectionId)
            addNode(elementType, containerId)
          }
        }
      }
    },
    [addNode, rootNodeIds, setDragging]
  )

  const handleDragCancel = useCallback(() => {
    setDragging(false)
    setDragBlockType(null)
  }, [setDragging])

  const handleCanvasBackgroundClick = useCallback(() => {
    selectNode(null)
  }, [selectNode])

  const handleTabClick = useCallback(
    (tab: LeftPanelTab) => {
      if (leftPanelTab === tab && leftPanelOpen) {
        toggleLeftPanel() // close if clicking same tab
      } else {
        setLeftPanelTab(tab)
        if (!leftPanelOpen) toggleLeftPanel()
      }
    },
    [leftPanelTab, leftPanelOpen, setLeftPanelTab, toggleLeftPanel]
  )

  return (
    <div className="flex h-screen flex-col">
      <EditorToolbar siteName={siteName} />
      <BreakpointBar />

      <div className="flex flex-1 overflow-hidden">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          {/* Icon Rail — always visible */}
          <div className="flex flex-col items-center gap-1 w-14 bg-background border-r border-border/40 py-3 flex-shrink-0">
            {ICON_RAIL_TABS.map((tab) => {
              const Icon = tab.icon
              const isActive = leftPanelOpen && leftPanelTab === tab.key
              return (
                <Tooltip key={tab.key}>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => handleTabClick(tab.key)}
                      className={cn(
                        "relative flex items-center justify-center w-10 h-10 rounded-lg transition-all",
                        isActive
                          ? "bg-primary/10 text-primary before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-0.5 before:bg-primary before:rounded-full"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="right" sideOffset={10}>
                    {tab.label}
                  </TooltipContent>
                </Tooltip>
              )
            })}
          </div>

          {/* Left Panel Content */}
          <div
            className={cn(
              "h-full overflow-hidden border-r border-border/40 bg-background transition-all duration-200 flex-shrink-0",
              leftPanelOpen ? "w-[280px]" : "w-0"
            )}
          >
            {leftPanelOpen && (
              leftPanelTab === "elements" ? <ElementsPanel />
              : leftPanelTab === "navigator" ? <NavigatorPanel />
              : leftPanelTab === "blocks" ? <BlocksPanel />
              : leftPanelTab === "layouts" ? <LayoutsPanel />
              : leftPanelTab === "global-styles" ? <GlobalStylesPanel />
              : leftPanelTab === "pages" ? <PagesPanel />
              : leftPanelTab === "cms" ? <CMSPanel />
              : leftPanelTab === "assets" ? <AssetsPanel />
              : leftPanelTab === "variants" ? <VariantsPanel />
              : leftPanelTab === "ai-styles" ? <AIStylesPanel />
              : <ElementsPanel />
            )}
          </div>

          {/* Center Canvas */}
          <div
            className="relative flex-1 overflow-auto"
            onClick={handleCanvasBackgroundClick}
          >
            <EditorCanvas />
            <EditorBottomToolbar />
          </div>

          {/* Right Panel — Style */}
          <div
            className={cn(
              "h-full overflow-hidden border-l border-border/40 bg-background transition-all duration-200 flex-shrink-0",
              rightPanelOpen && selectedNodeId ? "w-[320px]" : "w-0"
            )}
          >
            {rightPanelOpen && selectedNodeId && <StylePanel />}
          </div>

          {/* Drag Overlay */}
          <DragOverlay>
            {dragBlockType && ELEMENT_REGISTRY[dragBlockType as NodeType] && (
              <div className="rounded-lg border border-border bg-background/95 px-4 py-3 shadow-xl backdrop-blur-xl">
                <div className="flex items-center gap-2 text-sm font-medium">
                  {(() => {
                    const Icon = ELEMENT_REGISTRY[dragBlockType as NodeType]!.icon
                    return <Icon className="h-4 w-4 text-muted-foreground" />
                  })()}
                  <span>{ELEMENT_REGISTRY[dragBlockType as NodeType]!.label}</span>
                </div>
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </div>
      <CommandPalette />
      <ImportDialog open={importDialogOpen} onOpenChange={setImportDialogOpen} />
    </div>
  )
}
