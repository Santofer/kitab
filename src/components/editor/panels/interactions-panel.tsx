"use client"

import { useState, useCallback } from "react"
import { useEditorStore } from "@/stores/editor-store"
import type { Interaction, InteractionTrigger, InteractionAction } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import { CompactInput } from "./style-panel/shared"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import {
  Plus,
  Trash2,
  MousePointer2,
  Hand,
  ScrollText,
  Timer,
  ChevronDown,
  ChevronRight,
  Zap,
  ExternalLink,
  Eye,
  EyeOff,
  ArrowDown,
  Sparkles,
  GripVertical,
} from "lucide-react"

// ---- Helpers ----

function uid(): string {
  return crypto.randomUUID().slice(0, 12)
}

const TRIGGER_ICONS: Record<string, typeof MousePointer2> = {
  click: MousePointer2,
  hover: Hand,
  "scroll-into-view": ScrollText,
  timer: Timer,
}

const TRIGGER_LABELS: Record<string, string> = {
  click: "Click",
  hover: "Hover",
  "scroll-into-view": "Scroll Into View",
  timer: "Timer",
}

const ACTION_LABELS: Record<string, string> = {
  navigate: "Navigate to URL",
  "scroll-to": "Scroll to Element",
  show: "Show Element",
  hide: "Hide Element",
  "toggle-visibility": "Toggle Visibility",
  "add-class": "Add Class",
  "remove-class": "Remove Class",
  "toggle-class": "Toggle Class",
  animate: "Play Animation",
  "open-url": "Open URL",
}

function getNodeLabel(nodeId: string): string {
  const node = useEditorStore.getState().nodes[nodeId]
  if (!node) return nodeId
  return node.label || node.type
}

// ---- Main Panel ----

export function InteractionsPanel() {
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId)
  const node = useEditorStore((s) => s.selectedNodeId ? s.nodes[s.selectedNodeId] : undefined)
  const updateNodeProps = useEditorStore((s) => s.updateNodeProps)
  const pushHistory = useEditorStore((s) => s.pushHistory)
  const nodes = useEditorStore((s) => s.nodes)

  const interactions = (node?.interactions || []) as Interaction[]

  const setInteractions = useCallback((newInteractions: Interaction[]) => {
    if (!selectedNodeId) return
    pushHistory()
    // Store interactions directly on the node via a store action
    useEditorStore.setState((s) => {
      const n = s.nodes[selectedNodeId]
      if (n) {
        n.interactions = newInteractions.length > 0 ? newInteractions : undefined
      }
    })
  }, [selectedNodeId, pushHistory])

  const addInteraction = useCallback(() => {
    const newInteraction: Interaction = {
      id: uid(),
      trigger: { type: "click" },
      actions: [],
      enabled: true,
    }
    setInteractions([...interactions, newInteraction])
  }, [interactions, setInteractions])

  const removeInteraction = useCallback((id: string) => {
    setInteractions(interactions.filter((i) => i.id !== id))
  }, [interactions, setInteractions])

  const updateInteraction = useCallback((id: string, updates: Partial<Interaction>) => {
    setInteractions(
      interactions.map((i) => (i.id === id ? { ...i, ...updates } : i))
    )
  }, [interactions, setInteractions])

  // Collect selectable node IDs for target pickers
  const nodeOptions = Object.values(nodes)
    .filter((n) => n.id !== selectedNodeId)
    .map((n) => ({ id: n.id, label: n.label || `${n.type} (${n.id.slice(0, 6)})` }))

  if (!node) return null

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-amber-500" />
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Interactions</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={addInteraction}
          className="h-7 px-2 text-xs"
        >
          <Plus className="h-3.5 w-3.5 mr-1" />
          Add
        </Button>
      </div>

      {interactions.length === 0 && (
        <div className="rounded-lg border border-dashed border-border/60 p-4 text-center">
          <Zap className="h-5 w-5 mx-auto mb-2 text-muted-foreground/50" />
          <p className="text-[11px] text-muted-foreground">No interactions yet</p>
          <p className="text-[10px] text-muted-foreground/70 mt-1">Add triggers like Click, Hover, or Scroll to create interactive behaviors.</p>
          <Button variant="outline" size="sm" onClick={addInteraction} className="mt-3 h-7 text-xs">
            <Plus className="h-3 w-3 mr-1" /> Add Interaction
          </Button>
        </div>
      )}

      {interactions.map((interaction) => (
        <InteractionCard
          key={interaction.id}
          interaction={interaction}
          nodeOptions={nodeOptions}
          onUpdate={(updates) => updateInteraction(interaction.id, updates)}
          onRemove={() => removeInteraction(interaction.id)}
        />
      ))}
    </div>
  )
}

// ---- Interaction Card ----

interface InteractionCardProps {
  interaction: Interaction
  nodeOptions: { id: string; label: string }[]
  onUpdate: (updates: Partial<Interaction>) => void
  onRemove: () => void
}

function InteractionCard({ interaction, nodeOptions, onUpdate, onRemove }: InteractionCardProps) {
  const [expanded, setExpanded] = useState(true)
  const TriggerIcon = TRIGGER_ICONS[interaction.trigger.type] || Zap

  const setTrigger = (trigger: InteractionTrigger) => onUpdate({ trigger })
  const setActions = (actions: InteractionAction[]) => onUpdate({ actions })

  const addAction = () => {
    setActions([
      ...interaction.actions,
      { type: "toggle-visibility", targetNodeId: "" },
    ])
  }

  const removeAction = (index: number) => {
    setActions(interaction.actions.filter((_, i) => i !== index))
  }

  const updateAction = (index: number, action: InteractionAction) => {
    setActions(interaction.actions.map((a, i) => (i === index ? action : a)))
  }

  return (
    <div className={cn(
      "rounded-lg border transition-colors",
      interaction.enabled !== false ? "border-border bg-card" : "border-border/50 bg-muted/30 opacity-70"
    )}>
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2 cursor-pointer" onClick={() => setExpanded(!expanded)}>
        {expanded ? <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />}
        <TriggerIcon className="h-3.5 w-3.5 text-amber-500" />
        <span className="text-[11px] font-medium flex-1">
          {TRIGGER_LABELS[interaction.trigger.type]}
          {interaction.actions.length > 0 && (
            <span className="text-muted-foreground"> → {interaction.actions.length} action{interaction.actions.length > 1 ? "s" : ""}</span>
          )}
        </span>
        <Switch
          checked={interaction.enabled !== false}
          onCheckedChange={(v) => onUpdate({ enabled: v })}
          className="scale-75"
        />
        <button
          onClick={(e) => { e.stopPropagation(); onRemove() }}
          className="h-6 w-6 flex items-center justify-center rounded hover:bg-red-500/10 hover:text-red-500 text-muted-foreground"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Content */}
      {expanded && (
        <div className="px-3 pb-3 space-y-3 border-t border-border/30 pt-2">
          {/* Trigger Config */}
          <div>
            <span className="text-[9px] text-muted-foreground uppercase tracking-wider">Trigger</span>
            <Select
              value={interaction.trigger.type}
              onValueChange={(v) => {
                if (v === "timer") {
                  setTrigger({ type: "timer", delay: 1000 })
                } else if (v === "scroll-into-view") {
                  setTrigger({ type: "scroll-into-view", threshold: 0.5 })
                } else {
                  setTrigger({ type: v as "click" | "hover" })
                }
              }}
            >
              <SelectTrigger className="h-7 text-[11px] mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="click">Click</SelectItem>
                <SelectItem value="hover">Hover</SelectItem>
                <SelectItem value="scroll-into-view">Scroll Into View</SelectItem>
                <SelectItem value="timer">Timer</SelectItem>
              </SelectContent>
            </Select>

            {/* Timer delay */}
            {interaction.trigger.type === "timer" && (
              <div className="mt-1.5 flex items-center gap-2">
                <span className="text-[10px] text-muted-foreground w-10">Delay</span>
                <CompactInput
                  value={String((interaction.trigger as { delay: number }).delay || 1000)}
                  onChange={(e) => setTrigger({ type: "timer", delay: parseInt(e.target.value) || 1000 })}
                  placeholder="1000"
                  className="flex-1"
                />
                <span className="text-[10px] text-muted-foreground">ms</span>
              </div>
            )}

            {/* Scroll threshold */}
            {interaction.trigger.type === "scroll-into-view" && (
              <div className="mt-1.5 flex items-center gap-2">
                <span className="text-[10px] text-muted-foreground w-14">Threshold</span>
                <CompactInput
                  value={String((interaction.trigger as { threshold?: number }).threshold || 0.5)}
                  onChange={(e) => setTrigger({ type: "scroll-into-view", threshold: parseFloat(e.target.value) || 0.5 })}
                  placeholder="0.5"
                  className="flex-1"
                />
              </div>
            )}
          </div>

          {/* Actions */}
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[9px] text-muted-foreground uppercase tracking-wider">Actions</span>
              <button
                onClick={addAction}
                className="text-[9px] text-muted-foreground hover:text-foreground transition-colors"
              >
                + Add action
              </button>
            </div>

            {interaction.actions.length === 0 && (
              <p className="text-[10px] text-muted-foreground/70 mt-1">No actions configured.</p>
            )}

            <div className="mt-1.5 space-y-2">
              {interaction.actions.map((action, index) => (
                <ActionEditor
                  key={index}
                  action={action}
                  nodeOptions={nodeOptions}
                  onChange={(a) => updateAction(index, a)}
                  onRemove={() => removeAction(index)}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ---- Action Editor ----

interface ActionEditorProps {
  action: InteractionAction
  nodeOptions: { id: string; label: string }[]
  onChange: (action: InteractionAction) => void
  onRemove: () => void
}

function ActionEditor({ action, nodeOptions, onChange, onRemove }: ActionEditorProps) {
  return (
    <div className="rounded-md border border-border/40 bg-muted/20 p-2 space-y-1.5">
      <div className="flex items-center gap-1.5">
        <Select
          value={action.type}
          onValueChange={(v) => {
            // Create default action based on type
            switch (v) {
              case "navigate":
              case "open-url":
                onChange({ type: v, url: "", newTab: false })
                break
              case "scroll-to":
                onChange({ type: "scroll-to", targetNodeId: "", smooth: true })
                break
              case "show":
              case "hide":
              case "toggle-visibility":
                onChange({ type: v, targetNodeId: "" })
                break
              case "add-class":
              case "remove-class":
              case "toggle-class":
                onChange({ type: v, targetNodeId: "", className: "" })
                break
              case "animate":
                onChange({ type: "animate", targetNodeId: "", animation: "fade-in", duration: "0.6s" })
                break
              default:
                onChange({ type: v as InteractionAction["type"], targetNodeId: "" } as InteractionAction)
            }
          }}
        >
          <SelectTrigger className="h-6 text-[10px] flex-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(ACTION_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value} className="text-[11px]">{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <button
          onClick={onRemove}
          className="h-5 w-5 flex items-center justify-center rounded hover:bg-red-500/10 hover:text-red-500 text-muted-foreground flex-shrink-0"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>

      {/* URL actions */}
      {(action.type === "navigate" || action.type === "open-url") && (
        <div className="space-y-1">
          <CompactInput
            value={(action as { url: string }).url}
            onChange={(e) => onChange({ ...action, url: e.target.value } as InteractionAction)}
            placeholder="https://example.com or #section-id"
          />
          <label className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <input
              type="checkbox"
              checked={(action as { newTab?: boolean }).newTab || false}
              onChange={(e) => onChange({ ...action, newTab: e.target.checked } as InteractionAction)}
              className="h-3 w-3 rounded"
            />
            Open in new tab
          </label>
        </div>
      )}

      {/* Target node actions */}
      {"targetNodeId" in action && (
        <Select
          value={(action as { targetNodeId: string }).targetNodeId || "__none__"}
          onValueChange={(v) => onChange({ ...action, targetNodeId: v === "__none__" ? "" : v } as InteractionAction)}
        >
          <SelectTrigger className="h-6 text-[10px]">
            <SelectValue placeholder="Select target element..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__none__" className="text-[11px] text-muted-foreground">Select element...</SelectItem>
            {nodeOptions.map((n) => (
              <SelectItem key={n.id} value={n.id} className="text-[11px]">{n.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {/* Class name input */}
      {(action.type === "add-class" || action.type === "remove-class" || action.type === "toggle-class") && (
        <CompactInput
          value={(action as { className: string }).className}
          onChange={(e) => onChange({ ...action, className: e.target.value } as InteractionAction)}
          placeholder="CSS class name"
        />
      )}

      {/* Animate action */}
      {action.type === "animate" && (
        <div className="flex gap-1.5">
          <Select
            value={(action as { animation: string }).animation}
            onValueChange={(v) => onChange({ ...action, animation: v } as InteractionAction)}
          >
            <SelectTrigger className="h-6 text-[10px] flex-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {["fade-in", "slide-up", "slide-down", "slide-left", "slide-right", "scale-up", "scale-down", "blur-in", "rotate-in", "bounce-in"].map((a) => (
                <SelectItem key={a} value={a} className="text-[11px]">{a}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <CompactInput
            value={(action as { duration?: string }).duration || "0.6s"}
            onChange={(e) => onChange({ ...action, duration: e.target.value } as InteractionAction)}
            placeholder="0.6s"
            className="w-16"
          />
        </div>
      )}

      {/* Scroll-to smooth */}
      {action.type === "scroll-to" && (
        <label className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
          <input
            type="checkbox"
            checked={(action as { smooth?: boolean }).smooth !== false}
            onChange={(e) => onChange({ ...action, smooth: e.target.checked } as InteractionAction)}
            className="h-3 w-3 rounded"
          />
          Smooth scroll
        </label>
      )}
    </div>
  )
}
