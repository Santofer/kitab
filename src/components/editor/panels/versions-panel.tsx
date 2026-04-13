"use client"

import { useState, useEffect } from "react"
import { useEditorStore } from "@/stores/editor-store"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { History, RotateCcw, Loader2, Eye, X, GitCompare } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

type Version = {
  id: string
  versionNum: number
  createdBy: string | null
  label: string | null
  createdAt: string
}

type VersionDiff = {
  oldSections: number
  newSections: number
  oldElements: number
  newElements: number
  added: { id: string; type: string; label?: string }[]
  removed: { id: string; type: string; label?: string }[]
  modified: { id: string; type: string; label?: string }[]
}

export function VersionsPanel() {
  const pageId = useEditorStore((s) => s.pageId)
  const initPage = useEditorStore((s) => s.initPage)
  const siteId = useEditorStore((s) => s.siteId)
  const pageName = useEditorStore((s) => s.pageName)
  const [versions, setVersions] = useState<Version[]>([])
  const [loading, setLoading] = useState(true)
  const [restoring, setRestoring] = useState<string | null>(null)
  const [previewVersion, setPreviewVersion] = useState<string | null>(null)
  const [previewData, setPreviewData] = useState<{ sections: number; elements: number } | null>(null)
  const [compareOpen, setCompareOpen] = useState(false)
  const [compareVersionId, setCompareVersionId] = useState<string | null>(null)
  const [compareDiff, setCompareDiff] = useState<VersionDiff | null>(null)
  const [comparing, setComparing] = useState(false)

  useEffect(() => {
    if (!pageId) return
    async function fetchVersions() {
      try {
        const res = await fetch(`/api/pages/${pageId}/versions`)
        if (res.ok) {
          const data = await res.json()
          setVersions(data)
        }
      } catch (err) {
        console.error("Failed to fetch versions:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchVersions()
  }, [pageId])

  const handlePreview = async (versionId: string) => {
    if (previewVersion === versionId) {
      setPreviewVersion(null)
      setPreviewData(null)
      return
    }
    try {
      const res = await fetch(`/api/pages/${pageId}/versions/${versionId}`)
      if (!res.ok) return
      const version = await res.json()
      const content = JSON.parse(version.sections || "{}")
      if (content.version === 2) {
        const nodeCount = Object.keys(content.nodes || {}).length
        const sectionCount = (content.rootNodeIds || []).length
        setPreviewData({ sections: sectionCount, elements: nodeCount })
        setPreviewVersion(versionId)
      }
    } catch {
      toast.error("Error loading preview")
    }
  }

  const handleRestore = async (versionId: string, versionNum: number) => {
    if (!pageId || !siteId) return
    setRestoring(versionId)
    try {
      const res = await fetch(`/api/pages/${pageId}/versions/${versionId}`, { method: "PUT" })
      if (!res.ok) throw new Error()
      const detailRes = await fetch(`/api/pages/${pageId}/versions/${versionId}`)
      if (detailRes.ok) {
        const version = await detailRes.json()
        try {
          const content = JSON.parse(version.sections || "{}")
          if (content.version === 2) {
            initPage(pageId, siteId, pageName, content)
          } else {
            const { createPageDocument } = await import("@/types/editor-nodes")
            initPage(pageId, siteId, pageName, createPageDocument())
          }
        } catch {
          const { createPageDocument } = await import("@/types/editor-nodes")
          initPage(pageId, siteId, pageName, createPageDocument())
        }
      }
      toast.success(`Version ${versionNum} restored`)
      const listRes = await fetch(`/api/pages/${pageId}/versions`)
      if (listRes.ok) setVersions(await listRes.json())
    } catch {
      toast.error("Error restoring version")
    } finally {
      setRestoring(null)
      setPreviewVersion(null)
    }
  }

  const handleCompare = async (versionId: string) => {
    setComparing(true)
    setCompareVersionId(versionId)
    try {
      const res = await fetch(`/api/pages/${pageId}/versions/${versionId}`)
      if (!res.ok) throw new Error()
      const version = await res.json()
      const oldDoc = JSON.parse(version.sections || "{}") as { version?: number; nodes?: Record<string, { type: string; id: string; label?: string }>; rootNodeIds?: string[] }

      if (oldDoc.version !== 2 || !oldDoc.nodes) {
        toast.error("Cannot compare: old version format")
        return
      }

      // Current state
      const currentNodes = useEditorStore.getState().nodes
      const currentRootIds = useEditorStore.getState().rootNodeIds

      const oldNodeIds = new Set(Object.keys(oldDoc.nodes))
      const newNodeIds = new Set(Object.keys(currentNodes))

      const added: string[] = []
      const removed: string[] = []
      const modified: string[] = []

      for (const id of newNodeIds) {
        if (!oldNodeIds.has(id)) {
          added.push(id)
        } else {
          // Compare styles+props
          const oldJson = JSON.stringify(oldDoc.nodes[id])
          const newJson = JSON.stringify(currentNodes[id])
          if (oldJson !== newJson) modified.push(id)
        }
      }
      for (const id of oldNodeIds) {
        if (!newNodeIds.has(id)) removed.push(id)
      }

      setCompareDiff({
        oldSections: oldDoc.rootNodeIds?.length || 0,
        newSections: currentRootIds.length,
        oldElements: oldNodeIds.size,
        newElements: newNodeIds.size,
        added: added.map((id) => ({ id, type: currentNodes[id]?.type || "unknown", label: currentNodes[id]?.label })),
        removed: removed.map((id) => ({ id, type: (oldDoc.nodes?.[id] as { type: string } | undefined)?.type || "unknown", label: (oldDoc.nodes?.[id] as { label?: string } | undefined)?.label })),
        modified: modified.map((id) => ({ id, type: currentNodes[id]?.type || "unknown", label: currentNodes[id]?.label })),
      })
      setCompareOpen(true)
    } catch {
      toast.error("Error loading version for comparison")
    } finally {
      setComparing(false)
    }
  }

  function timeAgo(dateStr: string) {
    const date = new Date(dateStr)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    if (minutes < 1) return "Just now"
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`
    const days = Math.floor(hours / 24)
    if (days < 7) return `${days}d ago`
    return date.toLocaleDateString("en-US", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center gap-2">
        <History className="h-4 w-4" />
        <h3 className="font-semibold text-sm">Version History</h3>
      </div>
      {versions.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-8">
          No versions saved yet. Versions are created automatically on each save.
        </p>
      ) : (
        <ScrollArea className="h-[60vh]">
          <div className="space-y-2 pr-4">
            {versions.map((v, index) => (
              <div key={v.id}>
                <div
                  className={`rounded-lg border p-3 space-y-2 ${index === 0 ? "border-primary/50 bg-primary/5" : ""}`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-medium">
                        Version {v.versionNum}
                      </span>
                      {index === 0 && (
                        <span className="ml-2 text-xs text-primary font-medium">Current</span>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {timeAgo(v.createdAt)}
                    </span>
                  </div>
                  {v.label && (
                    <p className="text-xs text-muted-foreground">{v.label}</p>
                  )}
                  <div className="flex gap-1.5">
                    {index > 0 && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs flex-1"
                          onClick={() => handlePreview(v.id)}
                        >
                          {previewVersion === v.id ? (
                            <X className="mr-1 h-3 w-3" />
                          ) : (
                            <Eye className="mr-1 h-3 w-3" />
                          )}
                          {previewVersion === v.id ? "Close" : "Preview"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => handleCompare(v.id)}
                          disabled={comparing && compareVersionId === v.id}
                          title="Compare with current"
                        >
                          {comparing && compareVersionId === v.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <GitCompare className="h-3 w-3" />
                          )}
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 text-xs flex-1"
                              disabled={restoring === v.id}
                            >
                              {restoring === v.id ? (
                                <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                              ) : (
                                <RotateCcw className="mr-1 h-3 w-3" />
                              )}
                              Restore
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Restore version {v.versionNum}?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will replace the current page content with version {v.versionNum}.
                                A new version will be created to save the current state.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleRestore(v.id, v.versionNum)}>
                                Restore
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </>
                    )}
                  </div>
                </div>
                {/* Version preview card */}
                {previewVersion === v.id && previewData && (
                  <div className="mt-1 rounded-lg border border-blue-500/20 bg-blue-50/50 dark:bg-blue-950/20 p-3">
                    <div className="flex gap-3 mb-2">
                      <div className="bg-white dark:bg-background rounded-md px-3 py-2 flex-1 text-center border">
                        <div className="text-lg font-semibold">{previewData.sections}</div>
                        <div className="text-[10px] text-muted-foreground">Sections</div>
                      </div>
                      <div className="bg-white dark:bg-background rounded-md px-3 py-2 flex-1 text-center border">
                        <div className="text-lg font-semibold">{previewData.elements}</div>
                        <div className="text-[10px] text-muted-foreground">Elements</div>
                      </div>
                    </div>
                    <p className="text-[10px] text-muted-foreground text-center">
                      Click Restore to apply this version
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>
      )}
      {/* Version Comparison Dialog */}
      <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <GitCompare className="h-4 w-4" />
              Version Comparison
            </DialogTitle>
          </DialogHeader>
          {compareDiff && (
            <div className="space-y-4">
              {/* Summary */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border p-3 text-center">
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Selected Version</div>
                  <div className="text-lg font-semibold">{compareDiff.oldElements}</div>
                  <div className="text-xs text-muted-foreground">{compareDiff.oldSections} sections</div>
                </div>
                <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-center">
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Current</div>
                  <div className="text-lg font-semibold">{compareDiff.newElements}</div>
                  <div className="text-xs text-muted-foreground">{compareDiff.newSections} sections</div>
                </div>
              </div>

              {/* Changes stats */}
              <div className="flex gap-3 text-sm">
                <span className="text-emerald-600">+{compareDiff.added.length} added</span>
                <span className="text-red-500">-{compareDiff.removed.length} removed</span>
                <span className="text-amber-500">~{compareDiff.modified.length} modified</span>
              </div>

              {/* Detailed changes */}
              <ScrollArea className="max-h-[300px]">
                <div className="space-y-2">
                  {compareDiff.added.length > 0 && (
                    <div>
                      <div className="text-[10px] text-emerald-600 uppercase tracking-wider mb-1 font-medium">Added</div>
                      {compareDiff.added.map((n) => (
                        <div key={n.id} className="flex items-center gap-2 text-xs py-0.5 text-emerald-600">
                          <span className="w-4 text-center">+</span>
                          <span className="font-mono text-[10px] text-muted-foreground">{n.type}</span>
                          {n.label && <span>{n.label}</span>}
                        </div>
                      ))}
                    </div>
                  )}
                  {compareDiff.removed.length > 0 && (
                    <div>
                      <div className="text-[10px] text-red-500 uppercase tracking-wider mb-1 font-medium">Removed</div>
                      {compareDiff.removed.map((n) => (
                        <div key={n.id} className="flex items-center gap-2 text-xs py-0.5 text-red-500">
                          <span className="w-4 text-center">-</span>
                          <span className="font-mono text-[10px] text-muted-foreground">{n.type}</span>
                          {n.label && <span>{n.label}</span>}
                        </div>
                      ))}
                    </div>
                  )}
                  {compareDiff.modified.length > 0 && (
                    <div>
                      <div className="text-[10px] text-amber-500 uppercase tracking-wider mb-1 font-medium">Modified</div>
                      {compareDiff.modified.map((n) => (
                        <div key={n.id} className="flex items-center gap-2 text-xs py-0.5 text-amber-500">
                          <span className="w-4 text-center">~</span>
                          <span className="font-mono text-[10px] text-muted-foreground">{n.type}</span>
                          {n.label && <span>{n.label}</span>}
                        </div>
                      ))}
                    </div>
                  )}
                  {compareDiff.added.length === 0 && compareDiff.removed.length === 0 && compareDiff.modified.length === 0 && (
                    <p className="text-xs text-muted-foreground text-center py-4">No changes detected between versions.</p>
                  )}
                </div>
              </ScrollArea>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
