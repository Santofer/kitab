"use client"

import { useEditorStore } from "@/stores/editor-store"
import { Circle, CheckCircle2, AlertCircle, Loader2 } from "lucide-react"

export function EditorStatusBar() {
  const { pageName, saveStatus, lastSavedAt, rootNodeIds } = useEditorStore()

  const formatTime = (date: Date | null) => {
    if (!date) return ""
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="flex h-7 items-center justify-between border-t border-border/30 bg-background/80 backdrop-blur-sm px-4 text-[11px] text-muted-foreground">
      {/* Left: Page info */}
      <div className="flex items-center gap-3">
        <span className="font-medium">{pageName}</span>
        <span className="text-muted-foreground/50">|</span>
        <span>{rootNodeIds.length} section{rootNodeIds.length !== 1 ? "s" : ""}</span>
      </div>

      {/* Right: Save status */}
      <div className="flex items-center gap-1.5">
        {saveStatus === "saved" && (
          <>
            <CheckCircle2 className="h-3 w-3 text-emerald-400" />
            <span className="text-emerald-400">
              Saved{lastSavedAt ? ` at ${formatTime(lastSavedAt)}` : ""}
            </span>
          </>
        )}
        {saveStatus === "saving" && (
          <>
            <Loader2 className="h-3 w-3 animate-spin text-primary" />
            <span className="text-primary">Saving...</span>
          </>
        )}
        {saveStatus === "unsaved" && (
          <>
            <Circle className="h-3 w-3 text-amber-400" />
            <span className="text-amber-400">Unsaved changes</span>
          </>
        )}
        {saveStatus === "error" && (
          <>
            <AlertCircle className="h-3 w-3 text-red-400" />
            <span className="text-red-400">Save error</span>
          </>
        )}
      </div>
    </div>
  )
}
