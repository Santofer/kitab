"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { useEditorStore } from "@/stores/editor-store"
import { cn } from "@/lib/utils"
import { Monitor, Laptop, Tablet, Smartphone } from "lucide-react"
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"
import type { Breakpoint } from "@/types/breakpoints"
import type { LucideIcon } from "lucide-react"

// Map breakpoint IDs to icons
function getBreakpointIcon(bp: Breakpoint): LucideIcon {
  if (bp.isBase || bp.id === "desktop") return Monitor
  if (bp.id === "laptop") return Laptop
  if (bp.id === "tablet") return Tablet
  return Smartphone
}

// Colors for the responsive ruler markers
const RULER_COLORS: Record<string, string> = {
  desktop: "bg-blue-500",
  laptop: "bg-violet-500",
  tablet: "bg-amber-500",
  "mobile-l": "bg-orange-500",
  mobile: "bg-rose-500",
}

export function BreakpointBar() {
  const breakpoints = useEditorStore((s) => s.breakpoints)
  const activeBreakpointId = useEditorStore((s) => s.activeBreakpointId)
  const setActiveBreakpoint = useEditorStore((s) => s.setActiveBreakpoint)
  const updateBreakpoint = useEditorStore((s) => s.updateBreakpoint)

  const activeBp = breakpoints.find((b) => b.id === activeBreakpointId) || breakpoints[0]

  const [isEditingWidth, setIsEditingWidth] = useState(false)
  const [editValue, setEditValue] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  // Focus input when editing starts
  useEffect(() => {
    if (isEditingWidth && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditingWidth])

  const startEditing = useCallback(() => {
    setEditValue(String(activeBp.width))
    setIsEditingWidth(true)
  }, [activeBp.width])

  const commitEdit = useCallback(() => {
    const parsed = parseInt(editValue, 10)
    if (!isNaN(parsed) && parsed >= 200 && parsed <= 2560) {
      updateBreakpoint(activeBp.id, { width: parsed })
    }
    setIsEditingWidth(false)
  }, [editValue, activeBp.id, updateBreakpoint])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        commitEdit()
      } else if (e.key === "Escape") {
        setIsEditingWidth(false)
      }
    },
    [commitEdit]
  )

  // Compute ruler: max width for the ruler is the desktop (base) width
  const maxWidth = breakpoints[0]?.width || 1200

  return (
    <div className="flex items-center h-10 border-b border-border/30 bg-muted/30 px-4 gap-3 flex-shrink-0">
      {/* Device breakpoint buttons */}
      <div className="flex items-center gap-1">
        {breakpoints.map((bp) => {
          const isActive = bp.id === activeBreakpointId
          const Icon = getBreakpointIcon(bp)

          return (
            <Tooltip key={bp.id}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setActiveBreakpoint(bp.id)}
                  className={cn(
                    "flex items-center gap-1.5 h-7 px-2 rounded-md text-xs transition-all",
                    isActive
                      ? "bg-background text-foreground shadow-sm font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-background/50"
                  )}
                >
                  <Icon className="h-3.5 w-3.5 flex-shrink-0" />
                  <span className="hidden sm:inline">{bp.label}</span>
                  <span
                    className={cn(
                      "tabular-nums text-[10px] px-1 py-0.5 rounded",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "bg-muted/50 text-muted-foreground"
                    )}
                  >
                    {bp.width}
                  </span>
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" sideOffset={6}>
                {bp.label} {bp.isBase ? "(Base)" : ""} - {bp.width}px
              </TooltipContent>
            </Tooltip>
          )
        })}
      </div>

      {/* Separator */}
      <div className="w-px h-5 bg-border/40" />

      {/* Width indicator / inline editor */}
      <div className="flex items-center gap-1.5">
        <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">
          W
        </span>
        {isEditingWidth ? (
          <input
            ref={inputRef}
            type="number"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={handleKeyDown}
            className="w-16 h-6 px-1.5 text-xs tabular-nums bg-background border border-border rounded text-foreground outline-none focus:ring-1 focus:ring-primary/50"
            min={200}
            max={2560}
          />
        ) : (
          <button
            onClick={startEditing}
            className="h-6 px-1.5 text-xs tabular-nums text-foreground hover:bg-background/80 rounded transition-colors cursor-text"
            title="Click to edit width"
          >
            {activeBp.width}px
          </button>
        )}
      </div>

      {/* Separator */}
      <div className="w-px h-5 bg-border/40" />

      {/* Responsive ruler */}
      <div className="flex-1 flex items-center min-w-0">
        <div className="relative w-full h-1.5 bg-border/20 rounded-full overflow-hidden">
          {/* Colored segments for each breakpoint region */}
          {breakpoints.map((bp, idx) => {
            const nextBp = breakpoints[idx + 1]
            const leftPx = nextBp ? nextBp.width : 0
            const rightPx = bp.width

            // Convert to percentages
            const leftPct = (leftPx / maxWidth) * 100
            const widthPct = ((rightPx - leftPx) / maxWidth) * 100

            const isActive = bp.id === activeBreakpointId
            const color = RULER_COLORS[bp.id] || "bg-gray-400"

            return (
              <button
                key={bp.id}
                onClick={() => setActiveBreakpoint(bp.id)}
                className={cn(
                  "absolute top-0 h-full transition-opacity rounded-sm",
                  color,
                  isActive ? "opacity-80" : "opacity-20 hover:opacity-40"
                )}
                style={{
                  left: `${leftPct}%`,
                  width: `${widthPct}%`,
                }}
                title={`${bp.label} (${bp.width}px)`}
              />
            )
          })}

          {/* Active breakpoint marker line */}
          <div
            className="absolute top-0 h-full w-0.5 bg-foreground/60 rounded-full transition-all duration-300 z-10"
            style={{
              left: `${(activeBp.width / maxWidth) * 100}%`,
              transform: "translateX(-50%)",
            }}
          />
        </div>
      </div>
    </div>
  )
}
