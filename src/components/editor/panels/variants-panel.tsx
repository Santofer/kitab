"use client"

import { useState, useCallback, useMemo } from "react"
import { useEditorStore } from "@/stores/editor-store"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import {
  Plus,
  Trash2,
  Star,
  MousePointer2,
  Hand,
  Focus,
  Zap,
  Camera,
  ChevronDown,
  Undo2,
  Sparkles,
  Save,
  Check,
} from "lucide-react"
import { toast } from "sonner"
import type { ComponentDefinition, ComponentVariant, VariantTrigger } from "@/types/editor-nodes"

// ---- Hover presets (same as section-animation for consistency) ----

const HOVER_PRESETS = [
  { value: "none", label: "None", description: "No hover effect", apply: {} },
  { value: "lift", label: "Lift", description: "Float up with shadow", apply: { hoverY: -4, hoverScale: 1.02, hoverShadow: "0px 8px 24px 0px rgba(0,0,0,0.12)" } },
  { value: "grow", label: "Grow", description: "Scale up slightly", apply: { hoverScale: 1.05 } },
  { value: "shrink", label: "Shrink", description: "Scale down slightly", apply: { hoverScale: 0.95 } },
  { value: "glow", label: "Glow", description: "Blue glow effect", apply: { hoverShadow: "0px 0px 20px 4px rgba(59,130,246,0.3)" } },
  { value: "dim", label: "Dim", description: "Reduce opacity", apply: { hoverOpacity: 0.7 } },
  { value: "tilt", label: "Tilt", description: "Slight rotation", apply: { hoverRotate: 3, hoverScale: 1.02 } },
] as const

// ---- Trigger options ----

const TRIGGER_OPTIONS: { value: VariantTrigger; label: string; icon: typeof MousePointer2 }[] = [
  { value: "none", label: "None (manual)", icon: Zap },
  { value: "hover", label: "Hover", icon: MousePointer2 },
  { value: "click", label: "Click", icon: Hand },
  { value: "active", label: "Active", icon: Star },
  { value: "focus", label: "Focus", icon: Focus },
]

// ---- Easing options ----

const EASING_OPTIONS = [
  { value: "ease", label: "Ease" },
  { value: "ease-in", label: "Ease In" },
  { value: "ease-out", label: "Ease Out" },
  { value: "ease-in-out", label: "Ease In-Out" },
  { value: "linear", label: "Linear" },
] as const

// ---- Duration presets ----

const DURATION_PRESETS = ["100ms", "200ms", "300ms", "400ms", "500ms", "700ms", "1000ms"]

// ---- Hover prop keys ----

const HOVER_KEYS = [
  "hoverScale", "hoverRotate", "hoverOpacity", "hoverY", "hoverX",
  "hoverShadow", "hoverBackground", "hoverColor", "hoverBorderColor",
] as const

export function VariantsPanel() {
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId)
  const nodes = useEditorStore((s) => s.nodes)
  const savedComponents = useEditorStore((s) => s.savedComponents)
  const previewingVariantId = useEditorStore((s) => s.previewingVariantId)

  const {
    addComponentVariant,
    removeComponentVariant,
    updateComponentVariant,
    previewVariant,
    setVariantTrigger,
    captureVariantOverrides,
    updateNodeProps,
    saveAsComponent,
  } = useEditorStore()

  const [newVariantName, setNewVariantName] = useState("")
  const [expandedVariantId, setExpandedVariantId] = useState<string | null>(null)
  const [saveName, setSaveName] = useState("")
  const [showSaveForm, setShowSaveForm] = useState(false)

  const selectedNode = selectedNodeId ? nodes[selectedNodeId] : null

  // Find the component definition for the selected node
  const selectedComponent = useMemo((): ComponentDefinition | null => {
    if (!selectedNodeId) return null
    const node = nodes[selectedNodeId]
    if (!node?.componentId) return null
    return savedComponents.find((c) => c.id === node.componentId) || null
  }, [selectedNodeId, nodes, savedComponents])

  const variants = selectedComponent?.variants || []

  // Detect current hover preset
  const currentHoverPreset = useMemo(() => {
    if (!selectedNode) return "none"
    const props = selectedNode.props
    for (const preset of HOVER_PRESETS) {
      if (preset.value === "none") continue
      const applyKeys = Object.keys(preset.apply)
      const match = applyKeys.every((k) => {
        const pv = props[k]
        const av = (preset.apply as Record<string, unknown>)[k]
        return pv === av
      })
      if (match && applyKeys.length > 0) return preset.value
    }
    // Check if any hover prop is set
    const hasAny = HOVER_KEYS.some((k) => props[k] !== undefined)
    return hasAny ? "custom" : "none"
  }, [selectedNode])

  const handleApplyHoverPreset = useCallback((preset: typeof HOVER_PRESETS[number]) => {
    if (!selectedNodeId) return
    // Clear all hover props first
    const clearProps: Record<string, undefined> = {}
    for (const k of HOVER_KEYS) clearProps[k] = undefined
    updateNodeProps(selectedNodeId, { ...clearProps, ...preset.apply })
    if (preset.value === "none") {
      toast.success("Hover effects removed")
    } else {
      toast.success(`Applied "${preset.label}" hover effect`)
    }
  }, [selectedNodeId, updateNodeProps])

  const handleClearHover = useCallback(() => {
    if (!selectedNodeId) return
    const clearProps: Record<string, undefined> = {}
    for (const k of HOVER_KEYS) clearProps[k] = undefined
    updateNodeProps(selectedNodeId, clearProps)
    toast.success("Hover effects cleared")
  }, [selectedNodeId, updateNodeProps])

  const handleSaveAsComponent = useCallback(() => {
    if (!selectedNodeId) return
    const name = saveName.trim() || `Component ${Date.now().toString(36)}`
    const id = saveAsComponent(selectedNodeId, name)
    if (id) {
      toast.success(`Saved "${name}" as component`)
      setSaveName("")
      setShowSaveForm(false)
    }
  }, [selectedNodeId, saveName, saveAsComponent])

  const handleAddVariant = useCallback(() => {
    if (!selectedComponent) return
    const name = newVariantName.trim() || `Variant ${variants.length + 1}`
    const id = addComponentVariant(selectedComponent.id, name)
    if (id) {
      toast.success(`Added variant "${name}"`)
      setNewVariantName("")
      setExpandedVariantId(id)
    }
  }, [selectedComponent, newVariantName, variants.length, addComponentVariant])

  const handleDeleteVariant = useCallback(
    (variantId: string, variantName: string) => {
      if (!selectedComponent) return
      if (confirm(`Delete variant "${variantName}"?`)) {
        removeComponentVariant(selectedComponent.id, variantId)
        toast.success(`Deleted variant "${variantName}"`)
        if (expandedVariantId === variantId) {
          setExpandedVariantId(null)
        }
      }
    },
    [selectedComponent, removeComponentVariant, expandedVariantId]
  )

  const handlePreviewVariant = useCallback(
    (variantId: string) => {
      if (!selectedComponent) return
      if (previewingVariantId === variantId) {
        previewVariant(selectedComponent.id, null)
      } else {
        previewVariant(selectedComponent.id, variantId)
      }
    },
    [selectedComponent, previewingVariantId, previewVariant]
  )

  const handleCaptureOverrides = useCallback(
    (variantId: string, variantName: string) => {
      if (!selectedComponent) return
      captureVariantOverrides(selectedComponent.id, variantId)
      toast.success(`Captured current styles for "${variantName}"`)
    },
    [selectedComponent, captureVariantOverrides]
  )

  const handleRestoreBase = useCallback(() => {
    if (!selectedComponent) return
    previewVariant(selectedComponent.id, null)
  }, [selectedComponent, previewVariant])

  // ---- No element selected ----
  if (!selectedNode) {
    return (
      <div className="flex h-full flex-col">
        <div className="border-b border-border/30 p-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Variants & Hover
          </h2>
        </div>
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center space-y-2">
            <MousePointer2 className="h-8 w-8 mx-auto text-muted-foreground/30" />
            <div className="text-[11px] text-muted-foreground/60">
              Select an element
            </div>
            <div className="text-[9px] text-muted-foreground/40 max-w-[200px] mx-auto">
              Select any element on the canvas to add hover effects or manage component variants.
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-b border-border/30 p-3 space-y-1">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Variants & Hover
          </h2>
          {previewingVariantId && selectedComponent && (
            <button
              onClick={handleRestoreBase}
              className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium text-amber-600 bg-amber-500/10 hover:bg-amber-500/20 transition-colors"
            >
              <Undo2 className="h-3 w-3" />
              Restore base
            </button>
          )}
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-4">

          {/* ── Quick Hover Effects ── */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-primary/70" />
              <span className="text-[11px] font-semibold text-foreground/90">Quick Hover Effects</span>
            </div>
            <p className="text-[9px] text-muted-foreground/60 -mt-0.5">
              Apply instant hover animations to any element
            </p>

            <div className="grid grid-cols-2 gap-1.5">
              {HOVER_PRESETS.map((preset) => {
                const isActive = currentHoverPreset === preset.value
                return (
                  <button
                    key={preset.value}
                    onClick={() => handleApplyHoverPreset(preset)}
                    className={cn(
                      "flex flex-col items-start gap-0.5 p-2 rounded-lg border text-left transition-all",
                      isActive
                        ? "border-primary/50 bg-primary/5 shadow-sm"
                        : "border-border/30 bg-card/50 hover:border-border hover:bg-accent/30"
                    )}
                  >
                    <span className={cn(
                      "text-[10px] font-medium",
                      isActive ? "text-primary" : "text-foreground/80"
                    )}>
                      {isActive && preset.value !== "none" && <Check className="h-2.5 w-2.5 inline mr-1" />}
                      {preset.label}
                    </span>
                    <span className="text-[8px] text-muted-foreground/50">{preset.description}</span>
                  </button>
                )
              })}
            </div>

            {currentHoverPreset === "custom" && (
              <div className="flex items-center justify-between px-2 py-1.5 rounded-md bg-muted/30 border border-border/20">
                <span className="text-[9px] text-muted-foreground">Custom hover (set in Animation tab)</span>
                <button
                  onClick={handleClearHover}
                  className="text-[9px] text-red-500 hover:text-red-600 font-medium transition-colors"
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          {/* ── Divider ── */}
          <div className="border-t border-border/20" />

          {/* ── Component Variants Section ── */}
          {!selectedComponent ? (
            /* Not a component — show save prompt */
            <div className="space-y-3">
              <div className="flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-muted-foreground/60" />
                <span className="text-[11px] font-semibold text-foreground/90">Component Variants</span>
              </div>

              <div className="rounded-lg border border-dashed border-border/40 p-4 text-center space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted/50 mx-auto">
                  <Zap className="h-5 w-5 text-muted-foreground/40" />
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-medium text-foreground/70">
                    Not a component yet
                  </p>
                  <p className="text-[9px] text-muted-foreground/50 max-w-[220px] mx-auto">
                    Save this element as a component to define multiple visual states (hover, active, etc.) with advanced transitions.
                  </p>
                </div>

                {showSaveForm ? (
                  <div className="flex gap-1.5 pt-1">
                    <input
                      type="text"
                      value={saveName}
                      onChange={(e) => setSaveName(e.target.value)}
                      placeholder="Component name..."
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSaveAsComponent()
                        if (e.key === "Escape") setShowSaveForm(false)
                      }}
                      autoFocus
                      className="flex-1 h-7 px-2.5 rounded-md border border-border/40 bg-background text-[11px] placeholder:text-muted-foreground/40 focus:border-primary/50 focus:outline-none"
                    />
                    <button
                      onClick={handleSaveAsComponent}
                      className="flex items-center gap-1 px-3 h-7 rounded-md bg-foreground text-background text-[10px] font-medium hover:bg-foreground/90 transition-colors"
                    >
                      <Save className="h-3 w-3" />
                      Save
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowSaveForm(true)}
                    className="flex items-center gap-1.5 mx-auto px-4 h-8 rounded-lg bg-foreground text-background text-[11px] font-medium hover:bg-foreground/90 transition-colors"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save as Component
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Is a component — show variants management */
            <div className="space-y-3">
              <div className="flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-primary/70" />
                <span className="text-[11px] font-semibold text-foreground/90">Component Variants</span>
              </div>

              {/* Component badge */}
              <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-md bg-muted/40 border border-border/30">
                <Zap className="h-3.5 w-3.5 text-primary/70 flex-shrink-0" />
                <span className="text-[11px] font-medium text-foreground/80 truncate">
                  {selectedComponent.name}
                </span>
                <span className="text-[9px] text-muted-foreground/60 ml-auto flex-shrink-0">
                  {variants.length} variant{variants.length !== 1 ? "s" : ""}
                </span>
              </div>

              {/* Variant list */}
              {variants.length === 0 ? (
                <div className="py-4 text-center space-y-1.5">
                  <div className="text-[10px] text-muted-foreground/50">No variants yet</div>
                  <div className="text-[9px] text-muted-foreground/40 max-w-[220px] mx-auto">
                    Variants let you define different visual states (hover, active, focus) with custom transitions for this component.
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {variants.map((variant) => (
                    <VariantCard
                      key={variant.id}
                      variant={variant}
                      componentId={selectedComponent.id}
                      isPreviewing={previewingVariantId === variant.id}
                      isExpanded={expandedVariantId === variant.id}
                      onToggleExpand={() =>
                        setExpandedVariantId(
                          expandedVariantId === variant.id ? null : variant.id
                        )
                      }
                      onPreview={() => handlePreviewVariant(variant.id)}
                      onCapture={() =>
                        handleCaptureOverrides(variant.id, variant.name)
                      }
                      onDelete={() => handleDeleteVariant(variant.id, variant.name)}
                      onUpdateTrigger={(trigger) =>
                        setVariantTrigger(selectedComponent.id, variant.id, trigger)
                      }
                      onUpdateVariant={(updates) =>
                        updateComponentVariant(
                          selectedComponent.id,
                          variant.id,
                          updates
                        )
                      }
                    />
                  ))}
                </div>
              )}

              {/* Add variant form */}
              <div className="space-y-2 pt-1">
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={newVariantName}
                    onChange={(e) => setNewVariantName(e.target.value)}
                    placeholder="Variant name..."
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleAddVariant()
                    }}
                    className="flex-1 h-7 px-2.5 rounded-md border border-border/40 bg-background text-[11px] placeholder:text-muted-foreground/40 focus:border-primary/50 focus:outline-none"
                  />
                  <button
                    onClick={handleAddVariant}
                    className="flex items-center gap-1 px-3 h-7 rounded-md bg-foreground text-background text-[10px] font-medium hover:bg-foreground/90 transition-colors"
                  >
                    <Plus className="h-3 w-3" />
                    Add
                  </button>
                </div>
              </div>

              {/* Instructions */}
              <div className="rounded-md border border-border/30 bg-muted/30 p-2.5 space-y-1.5 mt-2">
                <div className="text-[10px] font-medium text-muted-foreground">How variants work:</div>
                <ol className="text-[9px] text-muted-foreground/70 space-y-1 list-decimal list-inside">
                  <li>Add a variant and give it a name (e.g., &quot;Hover&quot;)</li>
                  <li>Preview the variant, then modify styles on the canvas</li>
                  <li>Click &quot;Capture&quot; to save the current styles as overrides</li>
                  <li>Set a trigger (hover, click, etc.) for automatic activation</li>
                  <li>Restore base styles when done editing</li>
                </ol>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}

// ---- Variant Card ----

interface VariantCardProps {
  variant: ComponentVariant
  componentId: string
  isPreviewing: boolean
  isExpanded: boolean
  onToggleExpand: () => void
  onPreview: () => void
  onCapture: () => void
  onDelete: () => void
  onUpdateTrigger: (trigger: VariantTrigger) => void
  onUpdateVariant: (
    updates: Partial<
      Pick<ComponentVariant, "name" | "transitionDuration" | "transitionEasing" | "trigger">
    >
  ) => void
}

function VariantCard({
  variant,
  isPreviewing,
  isExpanded,
  onToggleExpand,
  onPreview,
  onCapture,
  onDelete,
  onUpdateTrigger,
  onUpdateVariant,
}: VariantCardProps) {
  const [isEditingName, setIsEditingName] = useState(false)
  const [editName, setEditName] = useState(variant.name)

  const overrideCount = Object.values(variant.styleOverrides).reduce(
    (acc, overrides) => acc + Object.keys(overrides).length,
    0
  )

  const triggerInfo = TRIGGER_OPTIONS.find((t) => t.value === variant.trigger) || TRIGGER_OPTIONS[0]
  const TriggerIcon = triggerInfo.icon

  return (
    <div
      className={cn(
        "rounded-lg border transition-all",
        isPreviewing
          ? "border-primary/50 bg-primary/5 shadow-sm shadow-primary/10"
          : "border-border/40 bg-card/50 hover:border-border"
      )}
    >
      {/* Card header */}
      <div className="flex items-center gap-2 px-2.5 py-2">
        {/* Expand toggle */}
        <button
          onClick={onToggleExpand}
          className="p-0.5 rounded hover:bg-muted/50 transition-colors"
        >
          <ChevronDown
            className={cn(
              "h-3 w-3 text-muted-foreground transition-transform duration-150",
              !isExpanded && "-rotate-90"
            )}
          />
        </button>

        {/* Name */}
        <div className="flex-1 min-w-0">
          {isEditingName ? (
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={() => {
                onUpdateVariant({ name: editName.trim() || variant.name })
                setIsEditingName(false)
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  onUpdateVariant({ name: editName.trim() || variant.name })
                  setIsEditingName(false)
                }
                if (e.key === "Escape") {
                  setEditName(variant.name)
                  setIsEditingName(false)
                }
              }}
              autoFocus
              className="w-full h-5 px-1 rounded border border-primary/30 bg-background text-[11px] font-medium focus:outline-none"
            />
          ) : (
            <button
              onClick={() => {
                setEditName(variant.name)
                setIsEditingName(true)
              }}
              className="text-[11px] font-medium text-foreground/90 truncate hover:text-foreground block text-left w-full"
            >
              {variant.name}
            </button>
          )}
        </div>

        {/* Trigger badge */}
        <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-muted/50 text-muted-foreground/60 flex-shrink-0">
          <TriggerIcon className="h-2.5 w-2.5" />
          <span className="text-[8px] capitalize">{variant.trigger}</span>
        </div>

        {/* Preview button */}
        <button
          onClick={onPreview}
          className={cn(
            "px-2 py-1 rounded text-[9px] font-medium transition-colors flex-shrink-0",
            isPreviewing
              ? "bg-primary text-primary-foreground"
              : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          {isPreviewing ? "Active" : "Preview"}
        </button>

        {/* Delete */}
        <button
          onClick={onDelete}
          className="p-1 rounded text-muted-foreground/40 hover:text-destructive hover:bg-destructive/10 transition-colors flex-shrink-0"
          title="Delete variant"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>

      {/* Expanded content */}
      {isExpanded && (
        <div className="px-3 pb-3 pt-1 space-y-3 border-t border-border/20">
          {/* Override count */}
          <div className="flex items-center justify-between">
            <span className="text-[9px] text-muted-foreground/60">
              {overrideCount} style override{overrideCount !== 1 ? "s" : ""}
            </span>
            <button
              onClick={onCapture}
              className="flex items-center gap-1 px-2 py-1 rounded text-[9px] font-medium bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 transition-colors"
            >
              <Camera className="h-3 w-3" />
              Capture styles
            </button>
          </div>

          {/* Trigger */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-medium text-muted-foreground">Trigger</label>
            <div className="flex flex-wrap gap-1">
              {TRIGGER_OPTIONS.map((opt) => {
                const Icon = opt.icon
                return (
                  <button
                    key={opt.value}
                    onClick={() => onUpdateTrigger(opt.value)}
                    className={cn(
                      "flex items-center gap-1 px-2 py-1 rounded text-[9px] font-medium transition-colors",
                      variant.trigger === opt.value
                        ? "bg-foreground text-background"
                        : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Icon className="h-3 w-3" />
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Transition duration */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-medium text-muted-foreground">Duration</label>
            <div className="flex flex-wrap gap-1">
              {DURATION_PRESETS.map((d) => (
                <button
                  key={d}
                  onClick={() => onUpdateVariant({ transitionDuration: d })}
                  className={cn(
                    "px-2 py-0.5 rounded text-[9px] font-medium transition-colors",
                    variant.transitionDuration === d
                      ? "bg-foreground text-background"
                      : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Transition easing */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-medium text-muted-foreground">Easing</label>
            <div className="flex flex-wrap gap-1">
              {EASING_OPTIONS.map((e) => (
                <button
                  key={e.value}
                  onClick={() =>
                    onUpdateVariant({
                      transitionEasing: e.value as ComponentVariant["transitionEasing"],
                    })
                  }
                  className={cn(
                    "px-2 py-0.5 rounded text-[9px] font-medium transition-colors",
                    variant.transitionEasing === e.value
                      ? "bg-foreground text-background"
                      : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {e.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
