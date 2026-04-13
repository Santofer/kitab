"use client"

import { Monitor, Tablet, Smartphone, RotateCcw } from "lucide-react"
import { cn } from "@/lib/utils"

interface ResponsiveIndicatorProps {
  breakpointLabel: string
  breakpointWidth: number
  overrideCount: number
  onResetAll: () => void
}

/**
 * Banner shown at the top of the style panel when a non-base breakpoint is active.
 * Shows the current breakpoint info and allows resetting all responsive overrides.
 */
export function ResponsiveIndicator({
  breakpointLabel,
  breakpointWidth,
  overrideCount,
  onResetAll,
}: ResponsiveIndicatorProps) {
  // Determine color scheme based on breakpoint width
  const isTablet = breakpointWidth >= 600
  const colorScheme = isTablet ? "amber" : "rose"

  const Icon = breakpointWidth >= 1024 ? Monitor : breakpointWidth >= 600 ? Tablet : Smartphone

  return (
    <div
      className={cn(
        "mx-4 mb-2 rounded-lg border px-3 py-2.5",
        colorScheme === "amber"
          ? "bg-amber-500/10 border-amber-500/20"
          : "bg-rose-500/10 border-rose-500/20"
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon
            className={cn(
              "h-4 w-4",
              colorScheme === "amber" ? "text-amber-500" : "text-rose-500"
            )}
          />
          <div className="flex flex-col">
            <span
              className={cn(
                "text-xs font-semibold",
                colorScheme === "amber" ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400"
              )}
            >
              Editing: {breakpointLabel} ({breakpointWidth}px)
            </span>
            <span className="text-[10px] text-muted-foreground">
              Changes only apply to this breakpoint
              {overrideCount > 0 && (
                <span className={cn(
                  "ml-1 font-medium",
                  colorScheme === "amber" ? "text-amber-500" : "text-rose-500"
                )}>
                  ({overrideCount} override{overrideCount !== 1 ? "s" : ""})
                </span>
              )}
            </span>
          </div>
        </div>
        {overrideCount > 0 && (
          <button
            onClick={onResetAll}
            className={cn(
              "flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium transition-colors",
              colorScheme === "amber"
                ? "text-amber-600 dark:text-amber-400 hover:bg-amber-500/20"
                : "text-rose-600 dark:text-rose-400 hover:bg-rose-500/20"
            )}
            title="Reset all responsive overrides for this breakpoint"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>
    </div>
  )
}
