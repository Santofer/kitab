"use client"

import { useEditorStore } from "@/stores/editor-store"
import { getSaveEndpoint } from "@/lib/save-endpoint"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Undo2,
  Redo2,
  Save,
  Check,
  Loader2,
  ZoomIn,
  ZoomOut,
} from "lucide-react"
import { toast } from "sonner"

export function EditorBottomToolbar() {
  const {
    saveStatus,
    pageId,
    setSaveStatus,
    setLastSavedAt,
    getPageDocument,
    zoom,
    setZoom,
  } = useEditorStore()

  const canUndo = useEditorStore((s) => s.canUndo())
  const canRedo = useEditorStore((s) => s.canRedo())
  const undo = useEditorStore((s) => s.undo)
  const redo = useEditorStore((s) => s.redo)

  const handleSave = async () => {
    const customEndpoint = getSaveEndpoint()
    if (!pageId && !customEndpoint) return
    setSaveStatus("saving")
    try {
      const document = getPageDocument()
      const endpoint = customEndpoint || `/api/pages/${pageId}/save`
      const res = await fetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(customEndpoint ? document : { document }),
      })
      if (!res.ok) throw new Error("Save error")
      setSaveStatus("saved")
      setLastSavedAt(new Date())
      toast.success(customEndpoint ? "Template saved" : "Page saved")
    } catch {
      setSaveStatus("error")
      toast.error("Error saving")
    }
  }

  const zoomPercent = Math.round(zoom * 100)

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50">
      <div className="flex items-center gap-1 rounded-full border border-border/50 bg-background/95 backdrop-blur-xl px-3 py-2 shadow-lg shadow-black/5 dark:shadow-black/20">
        {/* Zoom */}
        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full"
            onClick={() => setZoom(zoom - 0.1)}
            disabled={zoom <= 0.25}
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <button
            className="text-xs tabular-nums text-muted-foreground w-9 text-center hover:text-foreground transition-colors"
            onClick={() => setZoom(1)}
            title="Reset zoom"
          >
            {zoomPercent}%
          </button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full"
            onClick={() => setZoom(zoom + 0.1)}
            disabled={zoom >= 2}
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
        </div>

        <Separator orientation="vertical" className="mx-1 h-5" />

        {/* Undo/Redo */}
        <Button
          variant="ghost"
          size="icon"
          onClick={undo}
          disabled={!canUndo}
          className="h-8 w-8 rounded-full"
          title="Undo (Ctrl+Z)"
        >
          <Undo2 className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={redo}
          disabled={!canRedo}
          className="h-8 w-8 rounded-full"
          title="Redo (Ctrl+Y)"
        >
          <Redo2 className="h-4 w-4" />
        </Button>

        <Separator orientation="vertical" className="mx-1 h-5" />

        {/* Save */}
        <Button
          size="sm"
          onClick={handleSave}
          disabled={saveStatus === "saving" || saveStatus === "saved"}
          className={`h-8 rounded-full gap-2 text-xs font-medium px-3 transition-all ${
            saveStatus === "saved"
              ? "bg-emerald-600 hover:bg-emerald-600 text-white"
              : "bg-foreground text-background hover:bg-foreground/90"
          }`}
        >
          {saveStatus === "saving" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : saveStatus === "saved" ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          {saveStatus === "saving" ? "Saving..." : saveStatus === "saved" ? "Saved" : "Save"}
        </Button>
      </div>
    </div>
  )
}
