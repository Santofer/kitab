"use client"

import { useState, useEffect, useCallback } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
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
import { Switch } from "@/components/ui/switch"
import { Plus, Loader2, Navigation2, Trash2, Pencil, GripVertical, ExternalLink, ChevronRight, ChevronDown, Wand2 } from "lucide-react"
import { toast } from "sonner"
import * as LucideIcons from "lucide-react"
import { LucideIconPicker } from "@/components/shared/lucide-icon-picker"

function getLucideIcon(name: string): LucideIcons.LucideIcon | null {
  if (!name) return null
  const pascalName = name
    .split("-")
    .map((part: string) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")
  return (LucideIcons as unknown as Record<string, LucideIcons.LucideIcon>)[pascalName] || null
}

type NavItem = {
  id: string
  label: string
  url: string | null
  targetPageId: string | null
  parentId: string | null
  sortOrder: number
  openInNewTab: boolean
  subtitle: string | null
  icon: string | null
  description: string | null
  isMegaMenu: boolean
  page?: { id: string; slug: string; title: string } | null
  children?: NavItem[]
}

type PageOption = {
  id: string
  title: string
  slug: string
}

export default function NavigationPage() {
  const params = useParams()
  const siteId = params.siteId as string
  const [items, setItems] = useState<NavItem[]>([])
  const [pages, setPages] = useState<PageOption[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editItem, setEditItem] = useState<NavItem | null>(null)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set())

  // Form state
  const [formLabel, setFormLabel] = useState("")
  const [formLinkType, setFormLinkType] = useState<"url" | "page">("url")
  const [formUrl, setFormUrl] = useState("")
  const [formPageId, setFormPageId] = useState("")
  const [formParentId, setFormParentId] = useState<string | null>(null)
  const [formOpenInNewTab, setFormOpenInNewTab] = useState(false)
  // Mega menu fields
  const [formSubtitle, setFormSubtitle] = useState("")
  const [formIcon, setFormIcon] = useState("")
  const [formDescription, setFormDescription] = useState("")
  const [formIsMegaMenu, setFormIsMegaMenu] = useState(false)
  const [autoGenerating, setAutoGenerating] = useState(false)
  const [autoGenDialogOpen, setAutoGenDialogOpen] = useState(false)

  const fetchItems = useCallback(async () => {
    try {
      const res = await fetch(`/api/navigation?siteId=${siteId}`)
      if (res.ok) {
        const data = await res.json()
        setItems(data)
      }
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }, [siteId])

  const fetchPages = useCallback(async () => {
    try {
      const res = await fetch(`/api/pages?siteId=${siteId}`)
      if (res.ok) {
        const data = await res.json()
        setPages(data.map((p: PageOption) => ({ id: p.id, title: p.title, slug: p.slug })))
      }
    } catch {
      // ignore
    }
  }, [siteId])

  useEffect(() => {
    fetchItems()
    fetchPages()
  }, [fetchItems, fetchPages])

  function resetForm() {
    setFormLabel("")
    setFormLinkType("url")
    setFormUrl("")
    setFormPageId("")
    setFormParentId(null)
    setFormOpenInNewTab(false)
    setFormSubtitle("")
    setFormIcon("")
    setFormDescription("")
    setFormIsMegaMenu(false)
    setEditItem(null)
  }

  function openAddDialog(parentId?: string | null) {
    resetForm()
    if (parentId) setFormParentId(parentId)
    setDialogOpen(true)
  }

  function openEditDialog(item: NavItem) {
    setEditItem(item)
    setFormLabel(item.label)
    setFormLinkType(item.targetPageId ? "page" : "url")
    setFormUrl(item.url || "")
    setFormPageId(item.targetPageId || "")
    setFormParentId(item.parentId)
    setFormOpenInNewTab(item.openInNewTab)
    setFormSubtitle(item.subtitle || "")
    setFormIcon(item.icon || "")
    setFormDescription(item.description || "")
    setFormIsMegaMenu(item.isMegaMenu || false)
    setDialogOpen(true)
  }

  async function handleSave() {
    if (!formLabel.trim()) {
      toast.error("Label is required")
      return
    }
    setSaving(true)
    try {
      const body: Record<string, unknown> = {
        label: formLabel.trim(),
        url: formLinkType === "url" ? (formUrl.trim() || null) : null,
        targetPageId: formLinkType === "page" ? (formPageId || null) : null,
        parentId: formParentId || null,
        openInNewTab: formOpenInNewTab,
        subtitle: formSubtitle.trim() || null,
        icon: formIcon.trim() || null,
        description: formDescription.trim() || null,
        isMegaMenu: formIsMegaMenu,
      }

      if (editItem) {
        // Update
        const res = await fetch(`/api/navigation/${editItem.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        })
        if (!res.ok) throw new Error()
        toast.success("Item mis a jour")
      } else {
        // Create
        const res = await fetch("/api/navigation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...body, siteId }),
        })
        if (!res.ok) throw new Error()
        toast.success("Item cree")
      }

      setDialogOpen(false)
      resetForm()
      fetchItems()
    } catch {
      toast.error("Error saving")
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this navigation item?")) return
    setDeletingId(id)
    try {
      const res = await fetch(`/api/navigation/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error()
      toast.success("Element supprime")
      fetchItems()
    } catch {
      toast.error("Error deleting")
    } finally {
      setDeletingId(null)
    }
  }

  async function handleReorder(itemId: string, newSortOrder: number) {
    try {
      await fetch(`/api/navigation/${itemId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder: newSortOrder }),
      })
      fetchItems()
    } catch {
      // silent
    }
  }

  async function handleAutoGenerate(source: "services" | "portfolio-categories") {
    setAutoGenerating(true)
    try {
      if (source === "services") {
        const res = await fetch(`/api/services?siteId=${siteId}`)
        if (!res.ok) throw new Error()
        const services = await res.json() as { id: string; title: string; slug: string; icon: string | null; shortDescription: string | null; isPublished: boolean }[]
        const published = services.filter(s => s.isPublished)
        if (published.length === 0) {
          toast.error("No published service found")
          return
        }
        // Find or create "Services" parent item
        let parentItem = items.find(i => i.label.toLowerCase() === "services")
        if (!parentItem) {
          const parentRes = await fetch("/api/navigation", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ siteId, label: "Services", url: "/services", isMegaMenu: true }),
          })
          if (!parentRes.ok) throw new Error()
          parentItem = await parentRes.json()
        }
        // Create child items for each service
        for (const service of published) {
          await fetch("/api/navigation", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              siteId,
              label: service.title,
              url: `/services/${service.slug}`,
              parentId: parentItem!.id,
              icon: service.icon || null,
              description: service.shortDescription || null,
            }),
          })
        }
        toast.success(`${published.length} services added to navigation`)
      } else if (source === "portfolio-categories") {
        const res = await fetch(`/api/taxonomy?siteId=${siteId}&model=portfolio`)
        if (!res.ok) throw new Error()
        const { categories } = await res.json() as { categories: string[] }
        if (!categories || categories.length === 0) {
          toast.error("No portfolio category found")
          return
        }
        // Find or create "Portfolio" parent item
        let parentItem = items.find(i => i.label.toLowerCase() === "portfolio")
        if (!parentItem) {
          const parentRes = await fetch("/api/navigation", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ siteId, label: "Portfolio", url: "/portfolio", isMegaMenu: true }),
          })
          if (!parentRes.ok) throw new Error()
          parentItem = await parentRes.json()
        }
        for (const cat of categories) {
          await fetch("/api/navigation", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              siteId,
              label: cat,
              url: `/portfolio/category/${encodeURIComponent(cat)}`,
              parentId: parentItem!.id,
            }),
          })
        }
        toast.success(`${categories.length} categories added to navigation`)
      }
      fetchItems()
    } catch {
      toast.error("Error generating")
    } finally {
      setAutoGenerating(false)
      setAutoGenDialogOpen(false)
    }
  }

  function toggleCollapse(id: string) {
    setCollapsedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  // Flatten items for parent selector (excluding the item being edited)
  function flattenItems(navItems: NavItem[], depth = 0): { id: string; label: string; depth: number }[] {
    const result: { id: string; label: string; depth: number }[] = []
    for (const item of navItems) {
      if (editItem && item.id === editItem.id) continue
      result.push({ id: item.id, label: item.label, depth })
      if (item.children && item.children.length > 0) {
        result.push(...flattenItems(item.children, depth + 1))
      }
    }
    return result
  }

  const flatItems = flattenItems(items)

  function renderTree(navItems: NavItem[], depth = 0) {
    return navItems.map((item, index) => {
      const hasChildren = item.children && item.children.length > 0
      const isCollapsed = collapsedIds.has(item.id)
      const href = item.url || (item.page ? `/${item.page.slug}` : (item.targetPageId ? `/__page__/${item.targetPageId}` : "#"))

      return (
        <div key={item.id}>
          <div
            className="flex items-center gap-2 py-2 px-3 hover:bg-accent/50 rounded-md group transition-colors"
            style={{ paddingLeft: `${depth * 24 + 12}px` }}
          >
            {/* Collapse toggle */}
            <button
              type="button"
              className="w-5 h-5 flex items-center justify-center text-muted-foreground hover:text-foreground"
              onClick={() => hasChildren && toggleCollapse(item.id)}
              style={{ visibility: hasChildren ? "visible" : "hidden" }}
            >
              {hasChildren && (isCollapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />)}
            </button>

            {/* Drag handle */}
            <GripVertical className="h-3.5 w-3.5 text-muted-foreground/50 cursor-grab" />

            {/* Label */}
            <span className="flex-1 text-sm font-medium truncate">
              {item.label}
              {item.subtitle && <span className="text-xs text-muted-foreground ml-1">— {item.subtitle}</span>}
            </span>

            {/* Mega menu badge */}
            {item.isMegaMenu && (
              <span className="text-[10px] font-medium bg-primary/10 text-primary px-1.5 py-0.5 rounded">
                Mega
              </span>
            )}

            {/* Icon indicator */}
            {item.icon && (() => {
              const IconComp = getLucideIcon(item.icon)
              return IconComp ? (
                <IconComp className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              ) : (
                <span className="text-[10px] text-muted-foreground">⬡ {item.icon}</span>
              )
            })()}

            {/* URL/page indicator */}
            <span className="text-xs text-muted-foreground truncate max-w-[200px]">
              {item.page ? `/${item.page.slug}` : item.url || ""}
            </span>

            {item.openInNewTab && (
              <ExternalLink className="h-3 w-3 text-muted-foreground" />
            )}

            {/* Actions */}
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {/* Move up */}
              {index > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={() => {
                    const siblingOrder = navItems[index - 1].sortOrder
                    handleReorder(item.id, siblingOrder - 1)
                  }}
                  title="Monter"
                >
                  <span className="text-xs">&#9650;</span>
                </Button>
              )}
              {/* Move down */}
              {index < navItems.length - 1 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={() => {
                    const siblingOrder = navItems[index + 1].sortOrder
                    handleReorder(item.id, siblingOrder + 1)
                  }}
                  title="Descendre"
                >
                  <span className="text-xs">&#9660;</span>
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={() => openAddDialog(item.id)}
                title="Add a child item"
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={() => openEditDialog(item)}
                title="Edit"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                onClick={() => handleDelete(item.id)}
                disabled={deletingId === item.id}
                title="Delete"
              >
                {deletingId === item.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
              </Button>
            </div>
          </div>

          {/* Children */}
          {hasChildren && !isCollapsed && renderTree(item.children!, depth + 1)}
        </div>
      )
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Navigation</h2>
          <p className="text-muted-foreground">
            Gerez le menu de navigation de votre site
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Auto-generate dialog */}
          <Dialog open={autoGenDialogOpen} onOpenChange={setAutoGenDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Wand2 className="mr-2 h-4 w-4" />
                Auto-generate
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-sm">
              <DialogHeader>
                <DialogTitle>Generate from...</DialogTitle>
                <DialogDescription>
                  Automatically create navigation sub-items from your existing data.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-2 py-2">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  disabled={autoGenerating}
                  onClick={() => handleAutoGenerate("services")}
                >
                  {autoGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                  Services (tous les services publisheds)
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  disabled={autoGenerating}
                  onClick={() => handleAutoGenerate("portfolio-categories")}
                >
                  {autoGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                  Categorys Portfolio
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm() }}>
            <DialogTrigger asChild>
              <Button onClick={() => openAddDialog()}>
                <Plus className="mr-2 h-4 w-4" />
                Add an item
              </Button>
            </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editItem ? "Edit item" : "Add an item"}</DialogTitle>
              <DialogDescription>
                {editItem ? "Modifiez les proprietes de cet element de navigation." : "Add un nouvel element au menu de navigation."}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="nav-label">Label</Label>
                <Input
                  id="nav-label"
                  value={formLabel}
                  onChange={(e) => setFormLabel(e.target.value)}
                  placeholder="Accueil"
                />
              </div>

              <div className="space-y-2">
                <Label>Type de lien</Label>
                <Select value={formLinkType} onValueChange={(v) => setFormLinkType(v as "url" | "page")}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="url">URL personnalisee</SelectItem>
                    <SelectItem value="page">Page du site</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formLinkType === "url" ? (
                <div className="space-y-2">
                  <Label htmlFor="nav-url">URL</Label>
                  <Input
                    id="nav-url"
                    value={formUrl}
                    onChange={(e) => setFormUrl(e.target.value)}
                    placeholder="https://..."
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <Label>Page</Label>
                  <Select value={formPageId} onValueChange={setFormPageId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a page" />
                    </SelectTrigger>
                    <SelectContent>
                      {pages.map((page) => (
                        <SelectItem key={page.id} value={page.id}>
                          {page.title} (/{page.slug})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label>Element parent</Label>
                <Select value={formParentId || "__none__"} onValueChange={(v) => setFormParentId(v === "__none__" ? null : v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="No (racine)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">No (racine)</SelectItem>
                    {flatItems.map((fi) => (
                      <SelectItem key={fi.id} value={fi.id}>
                        {"  ".repeat(fi.depth)}{fi.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-3">
                <Switch
                  id="nav-newtab"
                  checked={formOpenInNewTab}
                  onCheckedChange={setFormOpenInNewTab}
                />
                <Label htmlFor="nav-newtab">Ouvrir dans un nouvel onglet</Label>
              </div>

              {/* Mega Menu Fields */}
              <div className="border-t pt-4 mt-2 space-y-4">
                <h4 className="text-sm font-semibold text-muted-foreground">Mega Menu (optional)</h4>

                <div className="space-y-2">
                  <Label htmlFor="nav-subtitle">Sous-titre</Label>
                  <Input
                    id="nav-subtitle"
                    value={formSubtitle}
                    onChange={(e) => setFormSubtitle(e.target.value)}
                    placeholder="Short description..."
                  />
                </div>

                <div className="space-y-2">
                  <Label>Icone</Label>
                  <LucideIconPicker
                    value={formIcon}
                    onChange={setFormIcon}
                    placeholder="Rechercher an icone..."
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="nav-description">Description</Label>
                  <Input
                    id="nav-description"
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="Description detaillee pour mega menu..."
                  />
                </div>

                <div className="flex items-center gap-3">
                  <Switch
                    id="nav-megamenu"
                    checked={formIsMegaMenu}
                    onCheckedChange={setFormIsMegaMenu}
                  />
                  <Label htmlFor="nav-megamenu">Activer le mega menu pour les enfants</Label>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm() }}>
                Annuler
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {editItem ? "Mettre a jour" : "Add"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed rounded-lg">
          <Navigation2 className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No element de navigation</h3>
          <p className="text-muted-foreground mb-4">
            Add des elements pour construire le menu de votre site
          </p>
          <Button onClick={() => openAddDialog()}>
            <Plus className="mr-2 h-4 w-4" />
            Add an item
          </Button>
        </div>
      ) : (
        <div className="rounded-md border">
          <div className="p-2">
            {renderTree(items)}
          </div>
        </div>
      )}
    </div>
  )
}
