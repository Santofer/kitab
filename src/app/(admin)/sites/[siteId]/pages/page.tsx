"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Plus, Loader2, FileText, Search, Save, Download, Upload, Eye, Globe, GlobeLock, Pencil, ArrowUpCircle, Trash2, Copy, MoreHorizontal } from "lucide-react"
import { toast } from "sonner"
import { SeoPanel, type SeoFields } from "@/components/shared/seo-panel"

type Page = {
  id: string
  title: string
  slug: string
  pageType: string
  isPublished: boolean
  updatedAt: string
  languageCode: string
  seoTitle: string | null
  seoDescription: string | null
  focusKeyword: string | null
  ogImage: string | null
  canonicalUrl: string | null
  robotsIndex: boolean
  robotsFollow: boolean
  hasV2Document: boolean
  _count: { sections: number }
}

type SiteInfo = {
  defaultLanguage: string
  availableLanguages: string
}

const LANGUAGE_LABELS: Record<string, string> = {
  fr: "FR", en: "EN", ar: "AR", es: "ES", de: "DE",
  it: "IT", pt: "PT", nl: "NL", tr: "TR", zh: "ZH", ja: "JA",
}

const pageTypeLabels: Record<string, string> = {
  home: "Home",
  service: "Service",
  blog: "Blog",
  portfolio: "Portfolio",
  contact: "Contact",
  custom: "Custom",
  about: "About",
  "404": "Page 404",
}

function PageSeoDialog({
  page,
  onSaved,
}: {
  page: Page
  onSaved: () => void
}) {
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [fields, setFields] = useState<SeoFields>({
    seoTitle: page.seoTitle || "",
    seoDescription: page.seoDescription || "",
    focusKeyword: page.focusKeyword || "",
    slug: page.slug,
    canonicalUrl: page.canonicalUrl || "",
    ogImage: page.ogImage || "",
    robotsIndex: page.robotsIndex,
    robotsFollow: page.robotsFollow,
  })

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch(`/api/pages/${page.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seoTitle: fields.seoTitle || null,
          seoDescription: fields.seoDescription || null,
          focusKeyword: fields.focusKeyword || null,
          slug: fields.slug,
          canonicalUrl: fields.canonicalUrl || null,
          ogImage: fields.ogImage || null,
          robotsIndex: fields.robotsIndex,
          robotsFollow: fields.robotsFollow,
        }),
      })
      if (res.ok) {
        toast.success("SEO saved")
        onSaved()
        setOpen(false)
      } else {
        toast.error("Error saving")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="h-7 px-2">
          <Search className="h-3.5 w-3.5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto w-[95vw] sm:w-full">
        <DialogHeader>
          <DialogTitle>SEO — {page.title}</DialogTitle>
          <DialogDescription>
            Optimize the SEO of this page
          </DialogDescription>
        </DialogHeader>
        <SeoPanel fields={fields} onChange={setFields} />
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default function SitePagesPage() {
  const params = useParams()
  const siteId = params.siteId as string
  const [pages, setPages] = useState<Page[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [importDialogOpen, setImportDialogOpen] = useState(false)
  const [importing, setImporting] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [migratingId, setMigratingId] = useState<string | null>(null)
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null)
  const [site, setSite] = useState<SiteInfo | null>(null)

  const handleTogglePublish = async (page: Page) => {
    setTogglingId(page.id)
    try {
      const res = await fetch(`/api/pages/${page.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !page.isPublished }),
      })
      if (res.ok) {
        toast.success(page.isPublished ? "Page unpublished" : "Page published")
        fetchPages()
      } else {
        toast.error("Error publishing")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setTogglingId(null)
    }
  }

  const handleMigrateV2 = async (page: Page) => {
    setMigratingId(page.id)
    try {
      const res = await fetch(`/api/pages/${page.id}/migrate-v2`, { method: "POST" })
      if (res.ok) {
        toast.success("Page updated to V2")
        fetchPages()
      } else {
        const data = await res.json()
        toast.error(data.error || "Error migrating")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setMigratingId(null)
    }
  }

  const handlePreview = async (pageId: string) => {
    try {
      const res = await fetch(`/api/pages/${pageId}/preview`, { method: "POST" })
      if (res.ok) {
        const data = await res.json()
        window.open(data.url, "_blank")
      } else {
        toast.error("Error preview")
      }
    } catch {
      toast.error("Connection error")
    }
  }

  const handleDeletePage = async (page: Page) => {
    if (page.pageType === "home") {
      toast.error("Cannot delete the home page")
      return
    }
    if (!confirm(`Delete page "${page.title}"? This action is irreversible.`)) return
    try {
      const res = await fetch(`/api/pages/${page.id}`, { method: "DELETE" })
      if (res.ok) {
        toast.success("Page deleted")
        fetchPages()
      } else {
        toast.error("Error deleting")
      }
    } catch {
      toast.error("Connection error")
    }
  }

  const handleDuplicatePage = async (page: Page) => {
    setDuplicatingId(page.id)
    try {
      const res = await fetch(`/api/pages/${page.id}/duplicate`, { method: "POST" })
      if (res.ok) {
        const data = await res.json()
        toast.success(`Page duplicated: "${data.title}"`)
        fetchPages()
      } else {
        const data = await res.json().catch(() => null)
        toast.error(data?.error || "Error duplicating")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setDuplicatingId(null)
    }
  }

  const fetchPages = useCallback(async () => {
    try {
      const [pagesRes, siteRes] = await Promise.all([
        fetch(`/api/pages?siteId=${siteId}`),
        fetch(`/api/sites/${siteId}`),
      ])
      if (pagesRes.ok) {
        const data = await pagesRes.json()
        setPages(data)
      }
      if (siteRes.ok) {
        const siteData = await siteRes.json()
        setSite({
          defaultLanguage: siteData.defaultLanguage || "en",
          availableLanguages: siteData.availableLanguages || "en",
        })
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

  async function handleCreatePage(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setCreating(true)

    const formData = new FormData(e.currentTarget)
    const title = formData.get("title") as string
    const pageType = formData.get("pageType") as string
    const addToNav = formData.get("addToNav") === "on"
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")

    try {
      const res = await fetch("/api/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteId, title, slug, pageType }),
      })

      if (res.ok) {
        const createdPage = await res.json()
        toast.success("Page created successfully")

        // Add to navigation menu if checkbox was checked
        if (addToNav && createdPage.id) {
          try {
            await fetch("/api/navigation", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                siteId,
                label: title,
                targetPageId: createdPage.id,
                sortOrder: 0,
              }),
            })
          } catch {
            // Non-blocking — page was created successfully
          }
        }

        setDialogOpen(false)
        fetchPages()
      } else {
        const data = await res.json()
        toast.error(data.error || "Error creating")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setCreating(false)
    }
  }

  async function handleExport(pageId: string, pageSlug: string) {
    try {
      const res = await fetch(`/api/pages/${pageId}/export`)
      if (!res.ok) throw new Error()
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${pageSlug}-export.json`
      a.click()
      URL.revokeObjectURL(url)
      toast.success("Page exported")
    } catch {
      toast.error("Error exporting")
    }
  }

  async function handleImport(file: File) {
    setImporting(true)
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      if (data.version !== 1) throw new Error("Unsupported format")
      const res = await fetch("/api/pages/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteId, data }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || "Error")
      }
      toast.success("Page imported successfully")
      setImportDialogOpen(false)
      fetchPages()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error importing")
    } finally {
      setImporting(false)
    }
  }

  // Filter: only show default-language pages; group translations by slug
  // NOTE: All hooks must be called before any early return (React Rules of Hooks)
  const defaultLang = site?.defaultLanguage || "en"
  const availLangs = useMemo(() =>
    (site?.availableLanguages || "en").split(",").map(l => l.trim()).filter(Boolean),
    [site?.availableLanguages]
  )
  const hasMultiLang = availLangs.length > 1

  const mainPages = useMemo(() =>
    pages.filter(p => p.languageCode === defaultLang || !p.languageCode),
    [pages, defaultLang]
  )

  const translationsBySlug = useMemo(() => {
    const map = new Map<string, Page[]>()
    if (!hasMultiLang) return map
    for (const p of pages) {
      if (p.languageCode && p.languageCode !== defaultLang) {
        const group = map.get(p.slug) || []
        group.push(p)
        map.set(p.slug, group)
      }
    }
    return map
  }, [pages, defaultLang, hasMultiLang])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Pages</h2>
          <p className="text-muted-foreground">
            Manage the pages of your site
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={() => setImportDialogOpen(true)}>
            <Upload className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Import</span>
          </Button>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New page
              </Button>
            </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleCreatePage}>
              <DialogHeader>
                <DialogTitle>Create a new page</DialogTitle>
                <DialogDescription>
                  Add a page to your site.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="page-title">Page title</Label>
                  <Input
                    id="page-title"
                    name="title"
                    placeholder="Home"
                    required
                    minLength={1}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="page-type">Page type</Label>
                  <Select name="pageType" defaultValue="custom">
                    <SelectTrigger>
                      <SelectValue placeholder="Page type" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(pageTypeLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="add-to-nav"
                    name="addToNav"
                    defaultChecked
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  <Label htmlFor="add-to-nav">Add to navigation menu</Label>
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={creating}>
                  {creating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create page"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Import a page</DialogTitle>
            <DialogDescription>
              Select a JSON file exported from Kitab
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Input
              type="file"
              accept=".json"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleImport(file)
              }}
              disabled={importing}
            />
          </div>
          {importing && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Importing...
            </div>
          )}
        </DialogContent>
      </Dialog>

      {mainPages.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed rounded-lg">
          <FileText className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No pages</h3>
          <p className="text-muted-foreground mb-4">
            Create your first page to start building your site
          </p>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create a page
          </Button>
        </div>
      ) : (
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Type</TableHead>
                {hasMultiLang && <TableHead>Languages</TableHead>}
                <TableHead>Status</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="w-12">SEO</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mainPages.map((page) => (
                <TableRow key={page.id}>
                  <TableCell className="font-medium">{page.title}</TableCell>
                  <TableCell className="text-muted-foreground">
                    /{page.slug}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <Badge variant="secondary">
                        {pageTypeLabels[page.pageType] || page.pageType}
                      </Badge>
                      {["blog", "portfolio", "service"].includes(page.pageType) && !page.hasV2Document && (
                        <Badge variant="outline" className="bg-orange-500/10 text-orange-600 border-orange-500/20 text-[10px] px-1.5">
                          Legacy
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  {hasMultiLang && (
                    <TableCell>
                      {(() => {
                        const translations = translationsBySlug.get(page.slug)
                        if (!translations || translations.length === 0) return null
                        return (
                          <div className="flex items-center gap-1">
                            {translations.map((t) => (
                              <a
                                key={t.id}
                                href={`/sites/${siteId}/editor/${t.id}`}
                                className="no-underline"
                              >
                                <Badge
                                  variant="outline"
                                  className="bg-blue-500/10 text-blue-600 border-blue-500/20 text-[10px] px-1.5 cursor-pointer hover:bg-blue-500/20 transition-colors"
                                >
                                  {LANGUAGE_LABELS[t.languageCode] || t.languageCode.toUpperCase()}
                                </Badge>
                              </a>
                            ))}
                          </div>
                        )
                      })()}
                    </TableCell>
                  )}
                  <TableCell>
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
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(page.updatedAt).toLocaleDateString("en-US")}
                  </TableCell>
                  <TableCell>
                    <PageSeoDialog page={page} onSaved={fetchPages} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        size="sm"
                        className="h-7 px-2.5 text-xs gap-1.5"
                        onClick={(e) => { e.stopPropagation(); window.location.href = `/sites/${siteId}/editor/${page.id}` }}
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => e.stopPropagation()}>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handlePreview(page.id)}>
                            <Eye className="mr-2 h-4 w-4" />
                            Preview
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleTogglePublish(page)}>
                            <Globe className="mr-2 h-4 w-4" />
                            {page.isPublished ? "Unpublish" : "Publish"}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDuplicatePage(page)}>
                            <Copy className="mr-2 h-4 w-4" />
                            Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleExport(page.id, page.slug)}>
                            <Download className="mr-2 h-4 w-4" />
                            Export HTML
                          </DropdownMenuItem>
                          {["blog", "portfolio", "service"].includes(page.pageType) && !page.hasV2Document && (
                            <DropdownMenuItem onClick={() => handleMigrateV2(page)}>
                              <ArrowUpCircle className="mr-2 h-4 w-4" />
                              Migrate V2
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleDeletePage(page)}
                            className="text-red-500 focus:text-red-500"
                            disabled={page.pageType === "home"}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
