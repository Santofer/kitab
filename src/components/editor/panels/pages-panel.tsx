"use client"

import { useState, useEffect } from "react"
import { useEditorStore } from "@/stores/editor-store"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  FileText,
  Loader2,
  Globe,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface PageItem {
  id: string
  title: string
  slug: string
  type: string
  status: string
  isPublished: boolean
}

export function PagesPanel() {
  const { siteId, pageId } = useEditorStore()
  const [pages, setPages] = useState<PageItem[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!siteId) return
    setLoading(true)
    fetch(`/api/pages?siteId=${siteId}`)
      .then((r) => r.json())
      .then((data) => {
        setPages(Array.isArray(data) ? data : data.pages || [])
      })
      .catch(() => setPages([]))
      .finally(() => setLoading(false))
  }, [siteId])

  const handlePageSwitch = (id: string) => {
    // Navigate to the page editor
    window.location.href = window.location.pathname.replace(/\/editor\/.*/, `/editor/${id}`)
  }

  return (
    <div className="flex h-full flex-col">
      {/* Panel header */}
      <div className="border-b border-border/30 px-4 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Pages</h3>
            <p className="text-xs text-muted-foreground mt-1">{pages.length} pages</p>
          </div>
        </div>
      </div>

      {/* Pages list */}
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-1">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : pages.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-xs text-muted-foreground">No pages</p>
            </div>
          ) : (
            pages.map((page) => {
              const isCurrentPage = page.id === pageId
              return (
                <button
                  key={page.id}
                  onClick={() => !isCurrentPage && handlePageSwitch(page.id)}
                  className={cn(
                    "flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-left transition-colors",
                    isCurrentPage
                      ? "bg-foreground text-background"
                      : "hover:bg-accent/50"
                  )}
                >
                  <FileText className={cn("h-4 w-4 shrink-0", isCurrentPage ? "text-background/70" : "text-muted-foreground")} />
                  <div className="flex-1 min-w-0">
                    <p className={cn("text-xs font-medium truncate", !isCurrentPage && "text-foreground")}>
                      {page.title}
                    </p>
                    <p className={cn("text-[10px] truncate", isCurrentPage ? "text-background/60" : "text-muted-foreground")}>
                      /{page.slug}
                    </p>
                  </div>
                  {page.isPublished && (
                    <Globe className={cn("h-3 w-3 shrink-0", isCurrentPage ? "text-background/60" : "text-emerald-500")} />
                  )}
                </button>
              )
            })
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
