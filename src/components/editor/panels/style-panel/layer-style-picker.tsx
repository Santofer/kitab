"use client"

import React, { useState, useMemo } from "react"
import { useEditorStore } from "@/stores/editor-store"
import type { LayerStyleCategory } from "@/types/layer-styles"
import { LAYER_STYLE_CATEGORIES } from "@/types/layer-styles"
import type { NodeStyles } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Layers,
  Plus,
  Unlink,
  RefreshCw,
  Trash2,
  Check,
  Search,
  X,
} from "lucide-react"

// ─── Style Preview Strip ───────────────────────────────────────────────
// Renders a small visual preview of key style properties.

function StylePreviewStrip({ styles }: { styles: Partial<NodeStyles> }) {
  const bg = styles.backgroundColor || styles.backgroundGradient || null
  const color = styles.color || null
  const border = styles.borderColor || null
  const fontFamily = styles.fontFamily || null

  return (
    <div className="flex items-center gap-1.5">
      {bg && (
        <div
          className="w-4 h-4 rounded-sm border border-border/30 shrink-0"
          style={{
            background: styles.backgroundGradient || styles.backgroundColor,
          }}
          title={`Background: ${bg}`}
        />
      )}
      {color && (
        <div
          className="w-4 h-4 rounded-full border border-border/30 shrink-0"
          style={{ backgroundColor: color }}
          title={`Color: ${color}`}
        />
      )}
      {border && (
        <div
          className="w-4 h-4 rounded-sm shrink-0"
          style={{
            border: `2px ${styles.borderStyle || "solid"} ${border}`,
          }}
          title={`Border: ${border}`}
        />
      )}
      {fontFamily && (
        <span
          className="text-[10px] text-muted-foreground truncate max-w-[60px]"
          title={fontFamily}
        >
          {fontFamily}
        </span>
      )}
      {!bg && !color && !border && !fontFamily && (
        <span className="text-[10px] text-muted-foreground italic">
          mixed styles
        </span>
      )}
    </div>
  )
}

// ─── Save Dialog ───────────────────────────────────────────────────────

function SaveStyleDialog({
  onSave,
  onCancel,
}: {
  onSave: (name: string, category: LayerStyleCategory) => void
  onCancel: () => void
}) {
  const [name, setName] = useState("")
  const [category, setCategory] = useState<LayerStyleCategory>("custom")

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium">Save as Layer Style</span>
        <button
          onClick={onCancel}
          className="h-5 w-5 flex items-center justify-center rounded hover:bg-muted text-muted-foreground"
        >
          <X className="h-3 w-3" />
        </button>
      </div>

      <Input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Style name..."
        className="h-8 text-xs bg-muted/50 border-border/50"
        autoFocus
        onKeyDown={(e) => {
          if (e.key === "Enter" && name.trim()) {
            onSave(name.trim(), category)
          }
          if (e.key === "Escape") {
            onCancel()
          }
        }}
      />

      <div className="flex flex-wrap gap-1">
        {LAYER_STYLE_CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setCategory(cat.value)}
            className={cn(
              "py-0.5 px-2 rounded-full text-[11px] border transition-colors",
              category === cat.value
                ? "bg-primary/15 border-primary/40 text-primary font-medium"
                : "bg-muted/40 border-border/40 text-muted-foreground hover:text-foreground hover:border-border"
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="flex justify-end gap-2">
        <Button
          variant="ghost"
          size="xs"
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          size="xs"
          disabled={!name.trim()}
          onClick={() => onSave(name.trim(), category)}
        >
          Save
        </Button>
      </div>
    </div>
  )
}

// ─── Layer Style Picker ────────────────────────────────────────────────

export function LayerStylePicker() {
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId)
  const node = useEditorStore((s) =>
    s.selectedNodeId ? s.nodes[s.selectedNodeId] : undefined
  )
  const layerStyles = useEditorStore((s) => s.layerStyles)
  const addLayerStyle = useEditorStore((s) => s.addLayerStyle)
  const applyLayerStyle = useEditorStore((s) => s.applyLayerStyle)
  const updateLayerStyle = useEditorStore((s) => s.updateLayerStyle)
  const deleteLayerStyle = useEditorStore((s) => s.deleteLayerStyle)
  const detachLayerStyle = useEditorStore((s) => s.detachLayerStyle)

  const [search, setSearch] = useState("")
  const [activeCategory, setActiveCategory] = useState<LayerStyleCategory | "all">("all")
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  // Current applied style
  const appliedStyle = useMemo(() => {
    if (!node?.layerStyleId) return null
    return layerStyles.find((s) => s.id === node.layerStyleId) || null
  }, [node?.layerStyleId, layerStyles])

  // Filtered styles
  const filteredStyles = useMemo(() => {
    let result = layerStyles
    if (activeCategory !== "all") {
      result = result.filter((s) => s.category === activeCategory)
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter((s) => s.name.toLowerCase().includes(q))
    }
    return result
  }, [layerStyles, activeCategory, search])

  if (!node || !selectedNodeId) return null

  const handleSave = (name: string, category: LayerStyleCategory) => {
    const styleId = addLayerStyle(name, category, node.styles)
    // Link the node to the new style
    applyLayerStyle(selectedNodeId, styleId)
    setShowSaveDialog(false)
  }

  const handleApply = (styleId: string) => {
    applyLayerStyle(selectedNodeId, styleId)
    setIsOpen(false)
  }

  const handleUpdate = () => {
    if (!appliedStyle) return
    updateLayerStyle(appliedStyle.id, node.styles)
  }

  const handleDetach = () => {
    detachLayerStyle(selectedNodeId)
  }

  const handleDelete = () => {
    if (!appliedStyle) return
    detachLayerStyle(selectedNodeId)
    deleteLayerStyle(appliedStyle.id)
  }

  // If a style is applied, show the compact applied state
  if (appliedStyle) {
    return (
      <div className="mx-4 mb-2">
        <div className="flex items-center gap-2 rounded-lg border border-border/40 bg-card/50 px-3 py-2">
          <Layers className="h-3.5 w-3.5 text-primary shrink-0" />
          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            <span className="text-xs font-medium truncate">{appliedStyle.name}</span>
            <Check className="h-3 w-3 text-primary shrink-0" />
          </div>
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              onClick={handleUpdate}
              className="h-6 w-6 flex items-center justify-center rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              title="Update style with current properties"
            >
              <RefreshCw className="h-3 w-3" />
            </button>
            <button
              onClick={handleDetach}
              className="h-6 w-6 flex items-center justify-center rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              title="Detach from style (keep current styles)"
            >
              <Unlink className="h-3 w-3" />
            </button>
            <button
              onClick={handleDelete}
              className="h-6 w-6 flex items-center justify-center rounded hover:bg-red-500/10 hover:text-red-500 text-muted-foreground transition-colors"
              title="Delete this layer style"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    )
  }

  // No style applied: show the "Apply layer style..." button
  return (
    <div className="mx-4 mb-2">
      <div className="flex items-center gap-1.5">
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger asChild>
            <button
              className={cn(
                "flex-1 flex items-center gap-2 rounded-lg border border-dashed border-border/40 bg-card/30 px-3 py-2",
                "text-xs text-muted-foreground hover:text-foreground hover:border-border hover:bg-card/50 transition-colors"
              )}
            >
              <Layers className="h-3.5 w-3.5 shrink-0" />
              <span>Apply layer style...</span>
            </button>
          </PopoverTrigger>
          <PopoverContent
            side="left"
            align="start"
            className="w-72 p-0"
          >
            {showSaveDialog ? (
              <div className="p-3">
                <SaveStyleDialog
                  onSave={handleSave}
                  onCancel={() => setShowSaveDialog(false)}
                />
              </div>
            ) : (
              <>
                {/* Search */}
                <div className="p-2 border-b border-border/30">
                  <div className="relative">
                    <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                    <Input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search styles..."
                      className="h-8 pl-7 text-xs bg-muted/30 border-border/30"
                    />
                  </div>
                </div>

                {/* Category pills */}
                <div className="px-2 pt-2 pb-1 flex flex-wrap gap-1">
                  <button
                    onClick={() => setActiveCategory("all")}
                    className={cn(
                      "py-0.5 px-2 rounded-full text-[11px] border transition-colors",
                      activeCategory === "all"
                        ? "bg-foreground/10 border-border text-foreground font-medium"
                        : "bg-muted/30 border-border/30 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    All
                  </button>
                  {LAYER_STYLE_CATEGORIES.map((cat) => {
                    const count = layerStyles.filter((s) => s.category === cat.value).length
                    if (count === 0 && activeCategory !== cat.value) return null
                    return (
                      <button
                        key={cat.value}
                        onClick={() => setActiveCategory(cat.value)}
                        className={cn(
                          "py-0.5 px-2 rounded-full text-[11px] border transition-colors",
                          activeCategory === cat.value
                            ? "bg-foreground/10 border-border text-foreground font-medium"
                            : "bg-muted/30 border-border/30 text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {cat.label}
                        {count > 0 && (
                          <span className="ml-1 text-[10px] text-muted-foreground">
                            {count}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>

                {/* Style list */}
                <div className="max-h-60 overflow-y-auto px-1 py-1">
                  {filteredStyles.length === 0 ? (
                    <div className="px-3 py-6 text-center">
                      <Layers className="h-8 w-8 mx-auto text-muted-foreground/30 mb-2" />
                      <p className="text-xs text-muted-foreground">
                        {layerStyles.length === 0
                          ? "No layer styles yet"
                          : "No matching styles"}
                      </p>
                      <p className="text-[11px] text-muted-foreground/60 mt-1">
                        Save the current element's styles as a reusable preset
                      </p>
                    </div>
                  ) : (
                    filteredStyles.map((style) => (
                      <button
                        key={style.id}
                        onClick={() => handleApply(style.id)}
                        className="w-full flex items-center gap-2.5 px-2 py-2 rounded-md hover:bg-muted/50 transition-colors group text-left"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-medium truncate">
                              {style.name}
                            </span>
                            <span className="text-[10px] text-muted-foreground/60 py-0.5 px-1.5 rounded-full bg-muted/40 shrink-0">
                              {style.category}
                            </span>
                          </div>
                          <div className="mt-1">
                            <StylePreviewStrip styles={style.styles} />
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteLayerStyle(style.id)
                          }}
                          className="h-6 w-6 flex items-center justify-center rounded opacity-0 group-hover:opacity-100 hover:bg-red-500/10 hover:text-red-500 text-muted-foreground transition-all shrink-0"
                          title="Delete style"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </button>
                    ))
                  )}
                </div>

                {/* Save as new */}
                <div className="border-t border-border/30 p-2">
                  <button
                    onClick={() => setShowSaveDialog(true)}
                    className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-muted/50 text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Save as new style...</span>
                  </button>
                </div>
              </>
            )}
          </PopoverContent>
        </Popover>

        {/* Quick "+" save button */}
        <Popover>
          <PopoverTrigger asChild>
            <button
              className="h-8 w-8 flex items-center justify-center rounded-lg border border-dashed border-border/40 bg-card/30 text-muted-foreground hover:text-foreground hover:border-border hover:bg-card/50 transition-colors shrink-0"
              title="Save current styles as a new layer style"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </PopoverTrigger>
          <PopoverContent
            side="left"
            align="start"
            className="w-64 p-3"
          >
            <SaveStyleDialog
              onSave={(name, category) => {
                handleSave(name, category)
              }}
              onCancel={() => {
                // Close by clicking outside
              }}
            />
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}
