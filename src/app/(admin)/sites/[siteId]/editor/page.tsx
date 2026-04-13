"use client"

import { useState, useEffect, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PenTool, FileText, Loader2, LayoutGrid, List } from "lucide-react"

type PageItem = {
  id: string
  title: string
  slug: string
  isPublished: boolean
  createdAt: string
  updatedAt: string
  _count: { sections: number }
}

export default function EditorPage() {
  const params = useParams()
  const router = useRouter()
  const siteId = params.siteId as string
  const [pages, setPages] = useState<PageItem[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<"list" | "grid">("list")
  const [cols, setCols] = useState(3)

  const fetchPages = useCallback(async () => {
    try {
      const res = await fetch(`/api/pages?siteId=${siteId}`)
      if (res.ok) {
        const data = await res.json()
        setPages(data)
      }
    } catch (error) {
      console.error("Failed to fetch pages:", error)
    } finally {
      setLoading(false)
    }
  }, [siteId])

  useEffect(() => {
    fetchPages()
  }, [fetchPages])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Editor Visuel</h1>
          <p className="text-muted-foreground">
            Select a page to open l&apos;drag & drop editor
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView("list")}
            className={`p-1.5 rounded-md transition-colors ${view === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
            title="Vue liste"
          >
            <List className="h-4 w-4" />
          </button>
          <button
            onClick={() => setView("grid")}
            className={`p-1.5 rounded-md transition-colors ${view === "grid" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
            title="Vue grille"
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          {view === "grid" && (
            <div className="flex items-center gap-2 ml-2">
              <input
                type="range"
                min={2}
                max={5}
                step={1}
                value={cols}
                onChange={(e) => setCols(Number(e.target.value))}
                className="w-16 accent-primary"
              />
              <span className="text-xs text-muted-foreground w-3">{cols}</span>
            </div>
          )}
        </div>
      </div>

      {pages.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed rounded-lg">
          <FileText className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No pages</h3>
          <p className="text-muted-foreground mb-4">
            No pages found. Create une page d&apos;irst in the&apos;Pages tab.
          </p>
        </div>
      ) : view === "list" ? (
        <div className="overflow-y-auto" style={{ maxHeight: "calc(100vh - 14rem)" }}>
          <table className="w-full">
            <thead className="sticky top-0 bg-background z-10">
              <tr className="border-b text-xs text-muted-foreground">
                <th className="text-left py-3 px-4 font-medium">Page</th>
                <th className="text-left py-3 px-4 font-medium">Slug</th>
                <th className="text-left py-3 px-4 font-medium">Statut</th>
                <th className="text-left py-3 px-4 font-medium">Date</th>
                <th className="text-right py-3 px-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pages.map((page) => (
                <tr
                  key={page.id}
                  className="border-b border-border/50 hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => router.push(`/sites/${siteId}/editor/${page.id}`)}
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-muted-foreground shrink-0" />
                      <span className="font-medium text-sm truncate">{page.title}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">
                    /{page.slug}
                  </td>
                  <td className="py-3 px-4">
                    <Badge
                      variant="outline"
                      className={
                        page.isPublished
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 gap-1.5"
                          : "bg-amber-500/10 text-amber-400 border-amber-500/20 gap-1.5"
                      }
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${page.isPublished ? "bg-emerald-400" : "bg-amber-400"}`} />
                      {page.isPublished ? "Published" : "Draft"}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">
                    {new Date(page.updatedAt || page.createdAt).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button
                      size="sm"
                      className="h-7 px-2.5 text-xs gap-1.5"
                      onClick={(e) => {
                        e.stopPropagation()
                        router.push(`/sites/${siteId}/editor/${page.id}`)
                      }}
                    >
                      <PenTool className="h-3 w-3" />
                      Modifier
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-y-auto" style={{ maxHeight: "calc(100vh - 14rem)" }}>
          <div
            className="grid gap-4"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {pages.map((page) => (
              <div
                key={page.id}
                className="group rounded-lg border overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => router.push(`/sites/${siteId}/editor/${page.id}`)}
              >
                <div className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-sm truncate flex-1">{page.title}</h3>
                    <Badge
                      variant="outline"
                      className={
                        page.isPublished
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 gap-1.5 shrink-0"
                          : "bg-amber-500/10 text-amber-400 border-amber-500/20 gap-1.5 shrink-0"
                      }
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${page.isPublished ? "bg-emerald-400" : "bg-amber-400"}`} />
                      {page.isPublished ? "Published" : "Draft"}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>/{page.slug}</span>
                    <span>{page._count.sections} section(s)</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-muted-foreground">
                      {new Date(page.updatedAt || page.createdAt).toLocaleDateString("fr-FR")}
                    </span>
                    <Button
                      size="sm"
                      className="h-7 px-2.5 text-xs gap-1.5"
                      onClick={(e) => {
                        e.stopPropagation()
                        router.push(`/sites/${siteId}/editor/${page.id}`)
                      }}
                    >
                      <PenTool className="h-3 w-3" />
                      Modifier
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
