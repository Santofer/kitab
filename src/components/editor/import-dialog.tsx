"use client"

import { useState, useCallback, useMemo } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { useEditorStore } from "@/stores/editor-store"
import {
  convertHtmlToNodes,
  getImportPreview,
  nodeTypeLabel,
  addDefaultResponsiveStyles,
  type ConvertResult,
  type ImportPreview,
} from "@/lib/html-to-nodes"
import { toast } from "sonner"
import { ClipboardPaste, Globe, Loader2, AlertCircle, CheckCircle2 } from "lucide-react"

interface ImportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ImportDialog({ open, onOpenChange }: ImportDialogProps) {
  const [tab, setTab] = useState<"html" | "url">("html")
  const [htmlInput, setHtmlInput] = useState("")
  const [urlInput, setUrlInput] = useState("")
  const [fetching, setFetching] = useState(false)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [fetchedHtml, setFetchedHtml] = useState<string | null>(null)

  const mergeNodes = useEditorStore((s) => s.mergeNodes)

  // Parse preview from current HTML input
  const preview = useMemo<{
    result: ConvertResult | null
    preview: ImportPreview | null
    error: string | null
  }>(() => {
    const source = tab === "html" ? htmlInput : fetchedHtml
    if (!source || source.trim().length < 10) {
      return { result: null, preview: null, error: null }
    }

    try {
      const result = convertHtmlToNodes(source)
      if (result.rootNodeIds.length === 0) {
        return { result: null, preview: null, error: "No valid elements detected in the HTML." }
      }
      const prev = getImportPreview(result)
      return { result, preview: prev, error: null }
    } catch (err) {
      return {
        result: null,
        preview: null,
        error: `Parse error: ${err instanceof Error ? err.message : "Unknown error"}`,
      }
    }
  }, [htmlInput, fetchedHtml, tab])

  // Fetch URL handler
  const handleFetchUrl = useCallback(async () => {
    if (!urlInput.trim()) return

    setFetching(true)
    setFetchError(null)
    setFetchedHtml(null)

    try {
      const res = await fetch("/api/import/fetch-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlInput.trim() }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || `Failed to fetch URL (${res.status})`)
      }

      const data = await res.json()
      if (data.html) {
        setFetchedHtml(data.html)
      } else {
        setFetchError("No HTML content returned from URL.")
      }
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : "Failed to fetch URL")
    } finally {
      setFetching(false)
    }
  }, [urlInput])

  // Import handler
  const handleImport = useCallback(() => {
    if (!preview.result) return

    try {
      // Add responsive styles
      addDefaultResponsiveStyles(preview.result.nodes)

      // Merge into editor
      mergeNodes(preview.result.nodes, preview.result.rootNodeIds)

      const count = preview.preview?.totalElements || 0
      toast.success(`Imported ${count} elements`)

      // Reset and close
      setHtmlInput("")
      setUrlInput("")
      setFetchedHtml(null)
      setFetchError(null)
      onOpenChange(false)
    } catch (err) {
      console.error("[import-dialog] Import failed:", err)
      toast.error("Failed to import HTML")
    }
  }, [preview.result, preview.preview, mergeNodes, onOpenChange])

  // Reset on close
  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (!open) {
        setHtmlInput("")
        setUrlInput("")
        setFetchedHtml(null)
        setFetchError(null)
        setTab("html")
      }
      onOpenChange(open)
    },
    [onOpenChange]
  )

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>Import Content</DialogTitle>
          <DialogDescription>
            Paste HTML or fetch from a URL to import elements into your page.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={tab} onValueChange={(v) => setTab(v as "html" | "url")}>
          <TabsList className="w-full">
            <TabsTrigger value="html" className="flex-1 gap-1.5">
              <ClipboardPaste className="h-3.5 w-3.5" />
              Paste HTML
            </TabsTrigger>
            <TabsTrigger value="url" className="flex-1 gap-1.5">
              <Globe className="h-3.5 w-3.5" />
              From URL
            </TabsTrigger>
          </TabsList>

          {/* --- Paste HTML Tab --- */}
          <TabsContent value="html" className="mt-3">
            <textarea
              value={htmlInput}
              onChange={(e) => setHtmlInput(e.target.value)}
              placeholder="Paste your HTML here...&#10;&#10;Supports HTML from websites, Figma exports, Tailwind components, etc."
              className="w-full h-[200px] rounded-lg border border-border bg-muted/30 px-3 py-2.5 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-ring/40 placeholder:text-muted-foreground/50"
              spellCheck={false}
            />
          </TabsContent>

          {/* --- From URL Tab --- */}
          <TabsContent value="url" className="mt-3">
            <div className="flex gap-2">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value)
                  setFetchError(null)
                  setFetchedHtml(null)
                }}
                placeholder="https://example.com/page"
                className="flex-1 rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40 placeholder:text-muted-foreground/50"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    handleFetchUrl()
                  }
                }}
              />
              <Button
                onClick={handleFetchUrl}
                disabled={fetching || !urlInput.trim()}
                size="sm"
                className="shrink-0"
              >
                {fetching ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Fetch"
                )}
              </Button>
            </div>

            {fetchError && (
              <div className="mt-2 flex items-center gap-2 text-sm text-destructive">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {fetchError}
              </div>
            )}

            {fetchedHtml && (
              <div className="mt-2 flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                HTML fetched successfully ({Math.round(fetchedHtml.length / 1024)}KB)
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* --- Preview --- */}
        {preview.error && (
          <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {preview.error}
          </div>
        )}

        {preview.preview && (
          <div className="rounded-lg border border-border/60 bg-muted/20 px-3 py-2.5">
            <div className="text-sm font-medium mb-1.5">
              Preview: {preview.preview.totalElements} elements detected
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              {Object.entries(preview.preview.byType)
                .sort(([, a], [, b]) => b - a)
                .map(([type, count]) => (
                  <span key={type}>
                    {count} {nodeTypeLabel(type)}
                    {count > 1 ? "s" : ""}
                  </span>
                ))}
            </div>
          </div>
        )}

        {/* --- Footer --- */}
        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleImport}
            disabled={!preview.result}
          >
            Import{preview.preview ? ` (${preview.preview.totalElements})` : ""}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
