"use client"

import { useState, useMemo, useEffect, useCallback } from "react"
import { useDraggable } from "@dnd-kit/core"
import { useEditorStore } from "@/stores/editor-store"
import { ELEMENT_REGISTRY, ELEMENT_CATEGORIES, type ElementMeta } from "@/lib/element-registry"
import type { NodeType } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Search, X, Star, Clock } from "lucide-react"
import {
  trackElementUsage,
  getRecentElements,
  getFavoriteElements,
  toggleFavorite,
  isFavorite,
} from "@/lib/element-usage-tracker"

export function ElementsPanel() {
  const { addNode, selectedNodeId, getSelectedNode, rootNodeIds } = useEditorStore()
  const [search, setSearch] = useState("")

  // Favorites and recents state
  const [favorites, setFavorites] = useState<string[]>([])
  const [recents, setRecents] = useState<string[]>([])

  // Load favorites and recents on mount
  useEffect(() => {
    setFavorites(getFavoriteElements())
    setRecents(getRecentElements(6))
  }, [])

  // Handle toggling favorite on an element type
  const handleToggleFavorite = useCallback((type: string) => {
    const newState = toggleFavorite(type)
    // Update local state
    setFavorites((prev) =>
      newState ? [...prev, type] : prev.filter((t) => t !== type)
    )
  }, [])

  // Flat filtered results for search mode
  const allFiltered = useMemo(() => {
    if (!search.trim()) return []
    const q = search.toLowerCase()
    return Object.values(ELEMENT_REGISTRY).filter(
      (m) => m.label.toLowerCase().includes(q) || m.type.toLowerCase().includes(q)
    )
  }, [search])

  // Quick-add handler (click instead of drag)
  const handleQuickAdd = (type: NodeType) => {
    const meta = ELEMENT_REGISTRY[type]
    if (!meta) return

    // Track usage
    trackElementUsage(type)
    setRecents(getRecentElements(6))

    if (type === "section") {
      addNode("section", null)
      return
    }

    // Smart placement
    const selectedNode = getSelectedNode()
    if (selectedNode) {
      const selectedMeta = ELEMENT_REGISTRY[selectedNode.type]
      if (selectedMeta?.isContainer) {
        addNode(type, selectedNode.id)
      } else if (selectedNode.parentId) {
        addNode(type, selectedNode.parentId)
      } else {
        addNode(type, null)
      }
    } else if (rootNodeIds.length > 0) {
      const lastRootId = rootNodeIds[rootNodeIds.length - 1]
      const lastRoot = useEditorStore.getState().nodes[lastRootId]
      if (lastRoot?.children.length > 0) {
        addNode(type, lastRoot.children[0])
      } else {
        addNode(type, lastRootId)
      }
    } else {
      // Empty canvas — auto-create section > container > element
      const sectionId = addNode("section", null)
      const containerId = addNode("container", sectionId)
      addNode(type, containerId)
    }
  }

  // Resolve element types to their ElementMeta, filtering out any invalid ones
  const favoriteMetas = useMemo(
    () => favorites.map((t) => ELEMENT_REGISTRY[t as NodeType]).filter(Boolean),
    [favorites]
  )

  const recentMetas = useMemo(
    () => recents.map((t) => ELEMENT_REGISTRY[t as NodeType]).filter(Boolean),
    [recents]
  )

  const isSearching = search.trim().length > 0
  const showFavorites = !isSearching && favoriteMetas.length > 0
  const showRecents = !isSearching && recentMetas.length > 0

  return (
    <div className="flex h-full flex-col">
      {/* Panel header */}
      <div className="border-b border-border/30 px-4 py-4">
        <h3 className="text-sm font-semibold text-foreground">Elements</h3>
        <p className="text-xs text-muted-foreground mt-1">Glisser ou cliquer pour ajouter</p>

        {/* Search input */}
        <div className="relative mt-2">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/50" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search elements..."
            className="w-full rounded-md border border-border/40 bg-muted/30 pl-8 pr-8 py-1.5 text-xs outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 placeholder:text-muted-foreground/40"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground/50 hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Element categories */}
      <ScrollArea className="flex-1 [&>[data-slot=scroll-area-viewport]>div]:!block">
        <div className="p-2 space-y-4 overflow-hidden">
          {isSearching ? (
            // Flat search results
            <div className="space-y-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 px-1">
                {allFiltered.length} result{allFiltered.length !== 1 ? "s" : ""}
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {allFiltered.map((meta) => (
                  <ElementCard
                    key={meta.type}
                    meta={meta}
                    onClick={() => handleQuickAdd(meta.type)}
                    isFavorited={favorites.includes(meta.type)}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Favorites section */}
              {showFavorites && (
                <div className="space-y-2">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 px-1 mb-2.5 flex items-center gap-1.5">
                    <Star className="h-3 w-3" />
                    Favorites
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {favoriteMetas.map((meta) => (
                      <ElementCard
                        key={meta.type}
                        meta={meta}
                        onClick={() => handleQuickAdd(meta.type)}
                        isFavorited={true}
                        onToggleFavorite={handleToggleFavorite}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Recent section */}
              {showRecents && (
                <div className="space-y-2">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 px-1 mb-2.5 flex items-center gap-1.5">
                    <Clock className="h-3 w-3" />
                    Recent
                  </h3>
                  <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
                    {recentMetas.map((meta) => (
                      <RecentElementCard
                        key={meta.type}
                        meta={meta}
                        onClick={() => handleQuickAdd(meta.type)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Divider between favorites/recent and main categories */}
              {(showFavorites || showRecents) && (
                <div className="border-t border-border/30" />
              )}

              {/* Original category-grouped view */}
              {ELEMENT_CATEGORIES.map((category) => {
                const elements = Object.values(ELEMENT_REGISTRY).filter(
                  (m) => m.category === category.key
                )
                if (elements.length === 0) return null

                return (
                  <div key={category.key} className="space-y-2">
                    <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60 px-1 mb-2.5">
                      {category.label}
                    </h3>
                    <div className="grid grid-cols-2 gap-2">
                      {elements.map((meta) => (
                        <ElementCard
                          key={meta.type}
                          meta={meta}
                          onClick={() => handleQuickAdd(meta.type)}
                          isFavorited={favorites.includes(meta.type)}
                          onToggleFavorite={handleToggleFavorite}
                        />
                      ))}
                    </div>
                  </div>
                )
              })}
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}

// ---- Draggable Element Card with favorite star ----

function ElementCard({
  meta,
  onClick,
  isFavorited,
  onToggleFavorite,
}: {
  meta: ElementMeta
  onClick: () => void
  isFavorited: boolean
  onToggleFavorite: (type: string) => void
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `new-${meta.type}`,
    data: {
      type: "new-element",
      elementType: meta.type,
    },
  })

  const Icon = meta.icon

  return (
    <button
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={onClick}
      className={cn(
        "group relative flex flex-col items-center gap-1.5 rounded-lg border border-border/40 bg-card/50 p-3 text-center transition-all duration-150 min-w-0 overflow-hidden",
        "hover:border-border hover:bg-card hover:shadow-md hover:scale-[1.02]",
        "active:scale-[0.97]",
        isDragging && "opacity-50"
      )}
    >
      {/* Favorite star button — visible on hover or when favorited */}
      <span
        role="button"
        tabIndex={-1}
        onClick={(e) => {
          e.stopPropagation()
          e.preventDefault()
          onToggleFavorite(meta.type)
        }}
        onPointerDown={(e) => {
          // Prevent drag from starting when clicking star
          e.stopPropagation()
        }}
        className={cn(
          "absolute top-1.5 right-1.5 z-10 flex items-center justify-center rounded-sm transition-opacity duration-150",
          isFavorited
            ? "opacity-100"
            : "opacity-0 group-hover:opacity-100"
        )}
      >
        <Star
          className={cn(
            "h-3 w-3 transition-colors duration-150",
            isFavorited
              ? "fill-yellow-400 text-yellow-400"
              : "text-muted-foreground/40 hover:text-yellow-400"
          )}
        />
      </span>

      <Icon className="h-6 w-6 text-muted-foreground" />
      <span className="text-xs font-medium text-muted-foreground leading-tight truncate w-full">
        {meta.label}
      </span>
    </button>
  )
}

// ---- Compact Recent Element Card (horizontal scroll) ----

function RecentElementCard({
  meta,
  onClick,
}: {
  meta: ElementMeta
  onClick: () => void
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `recent-${meta.type}`,
    data: {
      type: "new-element",
      elementType: meta.type,
    },
  })

  const Icon = meta.icon

  return (
    <button
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-0.5 rounded-md border border-border/40 bg-card/50 px-1.5 py-1.5 text-center transition-all duration-150 shrink-0 w-14",
        "hover:border-border hover:bg-card hover:shadow-md hover:scale-[1.02]",
        "active:scale-[0.97]",
        isDragging && "opacity-50"
      )}
    >
      <Icon className="h-4 w-4 text-muted-foreground" />
      <span className="text-[9px] font-medium text-muted-foreground leading-tight truncate w-full">
        {meta.label}
      </span>
    </button>
  )
}
