"use client"

import { CollapsibleSection, StyleRow } from "./shared"
import { Eye, EyeOff, Monitor, Laptop, Tablet, Smartphone } from "lucide-react"
import { cn } from "@/lib/utils"
import { useEditorStore } from "@/stores/editor-store"
import type { Breakpoint } from "@/types/breakpoints"
import type { NodeProps } from "@/types/editor-nodes"

// Map breakpoint IDs to icons
function getBreakpointIcon(bp: Breakpoint) {
  if (bp.isBase || bp.width >= 1200) return Monitor
  if (bp.width >= 1024) return Laptop
  if (bp.width >= 768) return Tablet
  return Smartphone
}

interface SectionVisibilityProps {
  nodeId: string
  props: NodeProps
  onPropChange: (key: string, value: unknown) => void
  pushHistory: () => void
}

export function SectionVisibility({
  nodeId,
  props,
  onPropChange,
  pushHistory,
}: SectionVisibilityProps) {
  const breakpoints = useEditorStore((s) => s.breakpoints)
  const activeBreakpointId = useEditorStore((s) => s.activeBreakpointId)

  const hideOnBreakpoints: string[] = (props.hideOnBreakpoints as string[]) || []

  const isHiddenOnBreakpoint = (bpId: string) => hideOnBreakpoints.includes(bpId)

  const toggleBreakpoint = (bpId: string) => {
    pushHistory()
    const current = [...hideOnBreakpoints]
    const idx = current.indexOf(bpId)
    if (idx >= 0) {
      current.splice(idx, 1)
    } else {
      current.push(bpId)
    }
    onPropChange("hideOnBreakpoints", current.length > 0 ? current : undefined)
  }

  // Check if the element is hidden on the currently active breakpoint
  const isHiddenOnCurrent = isHiddenOnBreakpoint(activeBreakpointId)
  const currentBp = breakpoints.find((bp) => bp.id === activeBreakpointId)

  return (
    <CollapsibleSection title="Visibility" icon={Eye} defaultOpen={false}>
      {/* Breakpoint Toggles */}
      <div className="space-y-2">
        <span className="text-[11px] text-muted-foreground">
          Show/hide on breakpoints
        </span>
        <div className="flex flex-wrap gap-1.5">
          {breakpoints.map((bp) => {
            const Icon = getBreakpointIcon(bp)
            const hidden = isHiddenOnBreakpoint(bp.id)
            const isActive = bp.id === activeBreakpointId

            return (
              <button
                key={bp.id}
                type="button"
                onClick={() => toggleBreakpoint(bp.id)}
                className={cn(
                  "flex items-center gap-1.5 h-8 px-2.5 rounded-md text-xs font-medium transition-colors border",
                  hidden
                    ? "bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20"
                    : "bg-muted/50 border-border/50 text-foreground hover:bg-muted",
                  isActive && !hidden && "ring-1 ring-blue-500/50",
                  isActive && hidden && "ring-1 ring-red-500/50"
                )}
                title={
                  hidden
                    ? `Hidden on ${bp.label} (click to show)`
                    : `Visible on ${bp.label} (click to hide)`
                }
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{bp.label}</span>
                {hidden ? (
                  <EyeOff className="h-3 w-3 ml-0.5 opacity-70" />
                ) : (
                  <Eye className="h-3 w-3 ml-0.5 opacity-40" />
                )}
              </button>
            )
          })}
        </div>

        {/* Status message when hidden on current breakpoint */}
        {isHiddenOnCurrent && currentBp && (
          <div className="flex items-center gap-2 px-2.5 py-2 rounded-md bg-red-500/10 border border-red-500/20 text-xs text-red-400">
            <EyeOff className="h-3.5 w-3.5 shrink-0" />
            <span>Hidden on {currentBp.label}</span>
          </div>
        )}

        {/* Summary of hidden breakpoints */}
        {hideOnBreakpoints.length > 0 && !isHiddenOnCurrent && (
          <div className="flex items-center gap-2 px-2.5 py-2 rounded-md bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400">
            <EyeOff className="h-3.5 w-3.5 shrink-0" />
            <span>
              Hidden on{" "}
              {hideOnBreakpoints
                .map((id) => breakpoints.find((bp) => bp.id === id)?.label || id)
                .join(", ")}
            </span>
          </div>
        )}
      </div>
    </CollapsibleSection>
  )
}
