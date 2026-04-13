"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { useEditorStore } from "@/stores/editor-store"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  BookOpen,
  Briefcase,
  Wrench,
  MessageSquareQuote,
  HelpCircle,
  Search,
  Loader2,
  Pencil,
  Trash2,
  Plus,
  ExternalLink,
  Database,
  MoreHorizontal,
  GripVertical,
  X,
  Users,
  ShoppingBag,
  Tag,
  FileText,
  Calendar,
  Star,
  Layers,
  Settings,
  ChevronDown,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface BuiltinConfig {
  key: string
  label: string
  icon: LucideIcon
  apiUrl: string
  itemApiSegment: string
  editUrl: (siteId: string, itemId: string) => string
  createFields: { key: string; label: string; placeholder: string; type?: "text" | "textarea"; required?: boolean }[]
  buildCreateBody: (siteId: string, values: Record<string, string>) => Record<string, unknown>
}

interface FieldDefinition {
  id: string
  name: string
  key: string
  type: "text" | "richtext" | "number" | "image" | "date" | "boolean" | "select" | "url" | "color"
  required: boolean
  options?: string[]
}

interface CustomCollectionData {
  id: string
  siteId: string
  name: string
  slug: string
  icon: string | null
  fields: FieldDefinition[]
  itemCount: number
}

interface CollectionItemData {
  id: string
  collectionId?: string
  data?: Record<string, unknown>
  slug?: string | null
  isPublished?: boolean
  sortOrder?: number
  // Built-in fields
  title?: string
  name?: string
  question?: string
  personName?: string
  status?: string
  createdAt?: string
}

/* ------------------------------------------------------------------ */
/*  Icon map for custom collections                                    */
/* ------------------------------------------------------------------ */

const ICON_OPTIONS: { value: string; label: string; icon: LucideIcon }[] = [
  { value: "database", label: "Database", icon: Database },
  { value: "users", label: "Users", icon: Users },
  { value: "shopping-bag", label: "Shopping", icon: ShoppingBag },
  { value: "tag", label: "Tag", icon: Tag },
  { value: "file-text", label: "Document", icon: FileText },
  { value: "calendar", label: "Calendar", icon: Calendar },
  { value: "star", label: "Star", icon: Star },
  { value: "layers", label: "Layers", icon: Layers },
  { value: "briefcase", label: "Briefcase", icon: Briefcase },
  { value: "settings", label: "Settings", icon: Settings },
]

function getIconComponent(iconName: string | null): LucideIcon {
  const found = ICON_OPTIONS.find((o) => o.value === iconName)
  return found?.icon || Database
}

/* ------------------------------------------------------------------ */
/*  Field type labels                                                  */
/* ------------------------------------------------------------------ */

const FIELD_TYPE_OPTIONS: { value: FieldDefinition["type"]; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "richtext", label: "Rich Text" },
  { value: "number", label: "Number" },
  { value: "image", label: "Image" },
  { value: "date", label: "Date" },
  { value: "boolean", label: "Boolean" },
  { value: "select", label: "Select" },
  { value: "url", label: "URL" },
  { value: "color", label: "Color" },
]

/* ------------------------------------------------------------------ */
/*  Built-in collection configs                                        */
/* ------------------------------------------------------------------ */

const BUILTIN_COLLECTIONS: BuiltinConfig[] = [
  {
    key: "blog",
    label: "Blog",
    icon: BookOpen,
    apiUrl: "/api/blog",
    itemApiSegment: "blog",
    editUrl: (siteId, id) => `/sites/${siteId}/blog/${id}/edit`,
    createFields: [
      { key: "title", label: "Title", placeholder: "Article title", required: true },
    ],
    buildCreateBody: (siteId, values) => ({
      siteId,
      title: values.title,
      slug: values.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      content: "",
    }),
  },
  {
    key: "portfolio",
    label: "Portfolio",
    icon: Briefcase,
    apiUrl: "/api/portfolio",
    itemApiSegment: "portfolio",
    editUrl: (siteId, id) => `/sites/${siteId}/portfolio/${id}`,
    createFields: [
      { key: "title", label: "Title", placeholder: "Nom du projet", required: true },
    ],
    buildCreateBody: (siteId, values) => ({
      siteId,
      title: values.title,
      slug: values.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    }),
  },
  {
    key: "services",
    label: "Services",
    icon: Wrench,
    apiUrl: "/api/services",
    itemApiSegment: "services",
    editUrl: (siteId, id) => `/sites/${siteId}/services/${id}`,
    createFields: [
      { key: "title", label: "Title", placeholder: "Nom du service", required: true },
    ],
    buildCreateBody: (siteId, values) => ({
      siteId,
      title: values.title,
      slug: values.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    }),
  },
  {
    key: "testimonials",
    label: "Temoignages",
    icon: MessageSquareQuote,
    apiUrl: "/api/testimonials",
    itemApiSegment: "testimonials",
    editUrl: (siteId, id) => `/sites/${siteId}/testimonials/${id}`,
    createFields: [
      { key: "personName", label: "Nom", placeholder: "Nom de la personne", required: true },
      { key: "quote", label: "Citation", placeholder: "La citation...", type: "textarea", required: true },
    ],
    buildCreateBody: (siteId, values) => ({
      siteId,
      personName: values.personName,
      quote: values.quote,
    }),
  },
  {
    key: "faq",
    label: "FAQ",
    icon: HelpCircle,
    apiUrl: "/api/faq",
    itemApiSegment: "faq",
    editUrl: (siteId, id) => `/sites/${siteId}/faq/${id}`,
    createFields: [
      { key: "question", label: "Question", placeholder: "La question...", required: true },
      { key: "answer", label: "Reponse", placeholder: "La reponse...", type: "textarea", required: true },
    ],
    buildCreateBody: (siteId, values) => ({
      siteId,
      question: values.question,
      answer: values.answer,
    }),
  },
]

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function CMSPanel() {
  const { siteId } = useEditorStore()
  const [activeKey, setActiveKey] = useState<string>("blog")
  const [items, setItems] = useState<CollectionItemData[]>([])
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  // Custom collections
  const [customCollections, setCustomCollections] = useState<CustomCollectionData[]>([])
  const [loadingCollections, setLoadingCollections] = useState(false)

  // Create item dialog
  const [createOpen, setCreateOpen] = useState(false)
  const [createValues, setCreateValues] = useState<Record<string, string>>({})
  const [creating, setCreating] = useState(false)

  // Delete item dialog
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteItem, setDeleteItem] = useState<CollectionItemData | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Create collection dialog
  const [collectionDialogOpen, setCollectionDialogOpen] = useState(false)
  const [collectionName, setCollectionName] = useState("")
  const [collectionIcon, setCollectionIcon] = useState("database")
  const [collectionFields, setCollectionFields] = useState<FieldDefinition[]>([])
  const [savingCollection, setSavingCollection] = useState(false)
  const [editingCollectionId, setEditingCollectionId] = useState<string | null>(null)

  // Delete collection dialog
  const [deleteCollectionOpen, setDeleteCollectionOpen] = useState(false)
  const [deleteCollectionTarget, setDeleteCollectionTarget] = useState<CustomCollectionData | null>(null)
  const [deletingCollection, setDeletingCollection] = useState(false)

  // Edit item dialog (for custom collections)
  const [editOpen, setEditOpen] = useState(false)
  const [editValues, setEditValues] = useState<Record<string, string>>({})
  const [editItemId, setEditItemId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  /* ---- Determine active collection type ---- */

  const isCustomActive = activeKey.startsWith("custom:")
  const activeBuiltin = !isCustomActive ? BUILTIN_COLLECTIONS.find((c) => c.key === activeKey) : null
  const activeCustom = isCustomActive ? customCollections.find((c) => `custom:${c.id}` === activeKey) : null

  const activeLabel = activeBuiltin?.label || activeCustom?.name || ""
  const activeCount = counts[activeKey]

  /* ---- Fetch custom collections ---- */

  const fetchCustomCollections = useCallback(async () => {
    if (!siteId) return
    setLoadingCollections(true)
    try {
      const res = await fetch(`/api/collections?siteId=${siteId}`)
      if (res.ok) {
        const data = await res.json()
        setCustomCollections(data)
        // Update counts
        const newCounts: Record<string, number> = {}
        for (const col of data) {
          newCounts[`custom:${col.id}`] = col.itemCount
        }
        setCounts((prev) => ({ ...prev, ...newCounts }))
      }
    } catch {
      // ignore
    } finally {
      setLoadingCollections(false)
    }
  }, [siteId])

  useEffect(() => {
    fetchCustomCollections()
  }, [fetchCustomCollections])

  /* ---- Fetch built-in counts ---- */

  const fetchBuiltinCounts = useCallback(() => {
    if (!siteId) return
    BUILTIN_COLLECTIONS.forEach(async (col) => {
      try {
        const res = await fetch(`${col.apiUrl}?siteId=${siteId}&limit=0`)
        if (res.ok) {
          const data = await res.json()
          const list = Array.isArray(data)
            ? data
            : data.posts || data.projects || data.services || data.testimonials || data.faqs || []
          setCounts((prev) => ({ ...prev, [col.key]: Array.isArray(list) ? list.length : 0 }))
        }
      } catch {
        // ignore
      }
    })
  }, [siteId])

  useEffect(() => {
    fetchBuiltinCounts()
  }, [fetchBuiltinCounts])

  /* ---- Fetch items for active collection ---- */

  const fetchItems = useCallback(async () => {
    if (!siteId) return
    setLoading(true)

    try {
      if (activeBuiltin) {
        const res = await fetch(`${activeBuiltin.apiUrl}?siteId=${siteId}`)
        const data = await res.json()
        const list = Array.isArray(data)
          ? data
          : data.posts || data.projects || data.services || data.testimonials || data.faqs || []
        setItems(list)
      } else if (activeCustom) {
        const res = await fetch(`/api/collections/${activeCustom.id}/items`)
        if (res.ok) {
          const data = await res.json()
          setItems(data)
        } else {
          setItems([])
        }
      }
    } catch {
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [siteId, activeBuiltin, activeCustom])

  useEffect(() => {
    fetchItems()
  }, [fetchItems])

  /* ---- Helpers ---- */

  const getItemTitle = useCallback((item: CollectionItemData): string => {
    // For custom collections, find the first text-like field
    if (item.data && activeCustom) {
      const fields = activeCustom.fields
      // Try to find a "name" or "title" field first
      const titleField = fields.find((f) => f.key === "title" || f.key === "name" || f.type === "text")
      if (titleField && item.data[titleField.key]) {
        return String(item.data[titleField.key])
      }
      // Otherwise use first field value
      if (fields.length > 0 && item.data[fields[0].key]) {
        return String(item.data[fields[0].key])
      }
    }
    return item.title || item.name || item.question || item.personName || "Sans titre"
  }, [activeCustom])

  /* ---- Create item ---- */

  const handleOpenCreate = () => {
    setCreateValues({})
    setCreateOpen(true)
  }

  const handleCreate = async () => {
    if (!siteId) return
    setCreating(true)

    try {
      if (activeBuiltin) {
        // Validate required fields
        for (const field of activeBuiltin.createFields) {
          if (field.required && !createValues[field.key]?.trim()) {
            toast.error(`Le champ "${field.label}" est requis`)
            setCreating(false)
            return
          }
        }
        const body = activeBuiltin.buildCreateBody(siteId, createValues)
        const res = await fetch(activeBuiltin.apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        })
        if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          throw new Error(data.error || "Error lors de la creation")
        }
      } else if (activeCustom) {
        // Validate required fields
        for (const field of activeCustom.fields) {
          if (field.required && !createValues[field.key]?.trim()) {
            toast.error(`Le champ "${field.name}" est requis`)
            setCreating(false)
            return
          }
        }
        // Build data object
        const data: Record<string, unknown> = {}
        for (const field of activeCustom.fields) {
          const val = createValues[field.key] || ""
          if (field.type === "number") data[field.key] = val ? Number(val) : null
          else if (field.type === "boolean") data[field.key] = val === "true"
          else data[field.key] = val
        }
        // Auto-generate slug from first text field
        const titleField = activeCustom.fields.find((f) => f.key === "title" || f.key === "name" || f.type === "text")
        const slugBase = titleField ? String(data[titleField.key] || "") : ""
        const slug = slugBase.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

        const res = await fetch(`/api/collections/${activeCustom.id}/items`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data, slug: slug || undefined, isPublished: false }),
        })
        if (!res.ok) {
          const respData = await res.json().catch(() => ({}))
          throw new Error(respData.error || "Error lors de la creation")
        }
      }

      toast.success("Element cree avec succes")
      setCreateOpen(false)
      setCreateValues({})
      fetchItems()
      if (activeBuiltin) fetchBuiltinCounts()
      else fetchCustomCollections()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error lors de la creation")
    } finally {
      setCreating(false)
    }
  }

  /* ---- Edit item (custom collections only) ---- */

  const handleOpenEdit = (item: CollectionItemData) => {
    if (!activeCustom) {
      // For built-in: open in new tab
      if (activeBuiltin && siteId) {
        const url = activeBuiltin.editUrl(siteId, item.id)
        window.open(url, "_blank")
      }
      return
    }
    // For custom: open inline edit dialog
    const vals: Record<string, string> = {}
    for (const field of activeCustom.fields) {
      const v = item.data?.[field.key]
      vals[field.key] = v != null ? String(v) : ""
    }
    setEditValues(vals)
    setEditItemId(item.id)
    setEditOpen(true)
  }

  const handleSaveEdit = async () => {
    if (!activeCustom || !editItemId) return
    setSaving(true)
    try {
      const data: Record<string, unknown> = {}
      for (const field of activeCustom.fields) {
        const val = editValues[field.key] || ""
        if (field.type === "number") data[field.key] = val ? Number(val) : null
        else if (field.type === "boolean") data[field.key] = val === "true"
        else data[field.key] = val
      }
      const res = await fetch(`/api/collections/${activeCustom.id}/items/${editItemId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data }),
      })
      if (!res.ok) {
        const respData = await res.json().catch(() => ({}))
        throw new Error(respData.error || "Error")
      }
      toast.success("Element mis a jour")
      setEditOpen(false)
      setEditItemId(null)
      fetchItems()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error")
    } finally {
      setSaving(false)
    }
  }

  /* ---- Delete item ---- */

  const handleOpenDelete = (item: CollectionItemData) => {
    setDeleteItem(item)
    setDeleteOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteItem) return
    setDeleting(true)
    try {
      let url: string
      if (activeBuiltin) {
        url = `${activeBuiltin.apiUrl}/${deleteItem.id}`
      } else if (activeCustom) {
        url = `/api/collections/${activeCustom.id}/items/${deleteItem.id}`
      } else {
        return
      }
      const res = await fetch(url, { method: "DELETE" })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || "Error deleting")
      }
      toast.success("Element supprime")
      setDeleteOpen(false)
      setDeleteItem(null)
      fetchItems()
      if (activeBuiltin) fetchBuiltinCounts()
      else fetchCustomCollections()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error deleting")
    } finally {
      setDeleting(false)
    }
  }

  /* ---- Create / Edit Collection ---- */

  const handleOpenNewCollection = () => {
    setEditingCollectionId(null)
    setCollectionName("")
    setCollectionIcon("database")
    setCollectionFields([
      { id: crypto.randomUUID().slice(0, 12), name: "Title", key: "title", type: "text", required: true },
    ])
    setCollectionDialogOpen(true)
  }

  const handleOpenEditCollection = (col: CustomCollectionData) => {
    setEditingCollectionId(col.id)
    setCollectionName(col.name)
    setCollectionIcon(col.icon || "database")
    setCollectionFields([...col.fields])
    setCollectionDialogOpen(true)
  }

  const handleAddField = () => {
    setCollectionFields((prev) => [
      ...prev,
      {
        id: crypto.randomUUID().slice(0, 12),
        name: "",
        key: "",
        type: "text",
        required: false,
      },
    ])
  }

  const handleRemoveField = (fieldId: string) => {
    setCollectionFields((prev) => prev.filter((f) => f.id !== fieldId))
  }

  const handleUpdateField = (fieldId: string, updates: Partial<FieldDefinition>) => {
    setCollectionFields((prev) =>
      prev.map((f) => {
        if (f.id !== fieldId) return f
        const updated = { ...f, ...updates }
        // Auto-generate key from name
        if (updates.name !== undefined) {
          updated.key = updates.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "_")
            .replace(/^_|_$/g, "")
        }
        return updated
      })
    )
  }

  const handleSaveCollection = async () => {
    if (!siteId) return
    if (!collectionName.trim()) {
      toast.error("Name is required")
      return
    }
    if (collectionFields.length === 0) {
      toast.error("Add at least one field")
      return
    }
    // Validate fields
    for (const f of collectionFields) {
      if (!f.name.trim()) {
        toast.error("Tous les champs doivent avoir un nom")
        return
      }
    }

    setSavingCollection(true)
    try {
      const slug = collectionName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")

      if (editingCollectionId) {
        // Update existing
        const res = await fetch(`/api/collections/${editingCollectionId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: collectionName,
            slug,
            icon: collectionIcon,
            fields: collectionFields,
          }),
        })
        if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          throw new Error(data.error || "Error")
        }
        toast.success("Collection updated")
      } else {
        // Create new
        const res = await fetch("/api/collections", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            siteId,
            name: collectionName,
            slug,
            icon: collectionIcon,
            fields: collectionFields,
          }),
        })
        if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          throw new Error(data.error || "Error")
        }
        toast.success("Collection creee")
      }

      setCollectionDialogOpen(false)
      fetchCustomCollections()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error")
    } finally {
      setSavingCollection(false)
    }
  }

  /* ---- Delete Collection ---- */

  const handleOpenDeleteCollection = (col: CustomCollectionData) => {
    setDeleteCollectionTarget(col)
    setDeleteCollectionOpen(true)
  }

  const handleDeleteCollection = async () => {
    if (!deleteCollectionTarget) return
    setDeletingCollection(true)
    try {
      const res = await fetch(`/api/collections/${deleteCollectionTarget.id}`, { method: "DELETE" })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || "Error")
      }
      toast.success("Collection supprimee")
      setDeleteCollectionOpen(false)
      setDeleteCollectionTarget(null)
      // Switch to blog if we were on the deleted collection
      if (activeKey === `custom:${deleteCollectionTarget.id}`) {
        setActiveKey("blog")
      }
      fetchCustomCollections()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error")
    } finally {
      setDeletingCollection(false)
    }
  }

  /* ---- Toggle publish (custom items) ---- */

  const handleTogglePublish = async (item: CollectionItemData) => {
    if (!activeCustom) return
    try {
      const res = await fetch(`/api/collections/${activeCustom.id}/items/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !item.isPublished }),
      })
      if (!res.ok) throw new Error("Error")
      fetchItems()
    } catch {
      toast.error("Error updating")
    }
  }

  /* ---- Filtered items ---- */

  const filteredItems = searchQuery
    ? items.filter((item) =>
        getItemTitle(item).toLowerCase().includes(searchQuery.toLowerCase())
      )
    : items

  /* ---- Dynamic create fields for custom collections ---- */

  const createFieldsForActive = useMemo(() => {
    if (activeBuiltin) return activeBuiltin.createFields
    if (activeCustom) {
      return activeCustom.fields.map((f) => ({
        key: f.key,
        label: f.name,
        placeholder: f.name,
        type: (f.type === "richtext" || f.type === "text" ? (f.type === "richtext" ? "textarea" : "text") : "text") as "text" | "textarea",
        required: f.required,
        fieldDef: f,
      }))
    }
    return []
  }, [activeBuiltin, activeCustom])

  /* ---- Render ---- */

  return (
    <div className="flex h-full flex-col">
      {/* Panel header */}
      <div className="border-b border-border/30 px-4 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Collections</h3>
            <p className="text-xs text-muted-foreground mt-1">Gerer le contenu du site</p>
          </div>
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        <div className="w-full">
          {/* Built-in collections nav */}
          <div className="p-3 space-y-0.5">
            {BUILTIN_COLLECTIONS.map((col) => {
              const Icon = col.icon
              const isActive = activeKey === col.key
              return (
                <button
                  key={col.key}
                  onClick={() => {
                    setActiveKey(col.key)
                    setSearchQuery("")
                  }}
                  className={cn(
                    "flex items-center gap-2.5 w-full px-3 py-2.5 rounded-lg text-sm transition-colors",
                    isActive
                      ? "bg-foreground text-background font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1 text-left">{col.label}</span>
                  {counts[col.key] !== undefined && (
                    <Badge
                      variant="secondary"
                      className={cn(
                        "text-[10px] h-5 min-w-[20px] justify-center",
                        isActive && "bg-background/20 text-background"
                      )}
                    >
                      {counts[col.key]}
                    </Badge>
                  )}
                </button>
              )
            })}
          </div>

          {/* Custom collections divider + header */}
          <div className="px-3">
            <div className="border-t border-border/30" />
            <div className="flex items-center justify-between pt-3 pb-1">
              <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                Custom
              </span>
              <Button
                variant="ghost"
                size="xs"
                onClick={handleOpenNewCollection}
                className="h-5 gap-0.5 text-[10px] text-muted-foreground hover:text-foreground px-1.5"
              >
                <Plus className="h-3 w-3" />
              </Button>
            </div>
          </div>

          {/* Custom collections nav */}
          <div className="px-3 space-y-0.5">
            {loadingCollections && customCollections.length === 0 && (
              <div className="flex items-center justify-center py-3">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
              </div>
            )}
            {customCollections.map((col) => {
              const key = `custom:${col.id}`
              const Icon = getIconComponent(col.icon)
              const isActive = activeKey === key
              return (
                <div key={col.id} className="group/col relative">
                  <button
                    onClick={() => {
                      setActiveKey(key)
                      setSearchQuery("")
                    }}
                    className={cn(
                      "flex items-center gap-2.5 w-full px-3 py-2.5 rounded-lg text-sm transition-colors",
                      isActive
                        ? "bg-foreground text-background font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="flex-1 text-left truncate">{col.name}</span>
                    {counts[key] !== undefined && (
                      <Badge
                        variant="secondary"
                        className={cn(
                          "text-[10px] h-5 min-w-[20px] justify-center",
                          isActive && "bg-background/20 text-background"
                        )}
                      >
                        {counts[key]}
                      </Badge>
                    )}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <span
                          onClick={(e) => e.stopPropagation()}
                          className={cn(
                            "p-0.5 rounded opacity-0 group-hover/col:opacity-100 transition-opacity hover:bg-accent/50",
                            isActive && "hover:bg-background/20"
                          )}
                        >
                          <MoreHorizontal className="h-3.5 w-3.5" />
                        </span>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-36">
                        <DropdownMenuItem onClick={() => handleOpenEditCollection(col)}>
                          <Pencil className="h-3.5 w-3.5 mr-2" />
                          Modifier
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleOpenDeleteCollection(col)}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5 mr-2" />
                          Supprimer
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </button>
                </div>
              )
            })}
            {!loadingCollections && customCollections.length === 0 && (
              <button
                onClick={handleOpenNewCollection}
                className="flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-xs text-muted-foreground/60 hover:text-muted-foreground hover:bg-accent/30 transition-colors border border-dashed border-border/50"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>New collection</span>
              </button>
            )}
          </div>

          {/* Items divider */}
          <div className="border-t border-border/30 mx-3 mt-3" />

          {/* Collection header with count + "New" button */}
          <div className="flex items-center justify-between px-3 pt-3 pb-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-foreground">
                {activeLabel}
              </span>
              {activeCount !== undefined && (
                <span className="text-[10px] text-muted-foreground">
                  ({activeCount})
                </span>
              )}
            </div>
            <Button
              variant="ghost"
              size="xs"
              onClick={handleOpenCreate}
              className="h-6 gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <Plus className="h-3 w-3" />
              Nouveau
            </Button>
          </div>

          {/* Search + items list */}
          <div className="px-3 pb-3">
            <div className="relative mb-3">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="h-8 pl-8 text-xs"
              />
            </div>

            <ScrollArea className="h-[calc(100vh-620px)]">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-xs text-muted-foreground">No element</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleOpenCreate}
                    className="mt-2 text-xs text-muted-foreground hover:text-foreground"
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Create an item
                  </Button>
                </div>
              ) : (
                <div className="space-y-0.5">
                  {filteredItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-accent/50 transition-colors group"
                    >
                      {/* Published status dot */}
                      {(item.isPublished || item.status === "published") ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/30 shrink-0" />
                      )}

                      {/* Item title */}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate">{getItemTitle(item)}</p>
                        {/* Show subtitle for custom items */}
                        {isCustomActive && activeCustom && activeCustom.fields.length > 1 && item.data && (
                          <p className="text-[10px] text-muted-foreground truncate mt-0.5">
                            {(() => {
                              const secondField = activeCustom.fields[1]
                              const val = item.data[secondField.key]
                              return val ? String(val).slice(0, 50) : ""
                            })()}
                          </p>
                        )}
                      </div>

                      {/* Hover action buttons */}
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleOpenEdit(item)
                          }}
                          className="p-1 rounded hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                          title="Edit"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        {isCustomActive && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleTogglePublish(item)
                            }}
                            className="p-1 rounded hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                            title={item.isPublished ? "Unpublish" : "Publish"}
                          >
                            {item.isPublished ? (
                              <span className="h-3 w-3 flex items-center justify-center text-[8px] font-bold text-emerald-500">P</span>
                            ) : (
                              <span className="h-3 w-3 flex items-center justify-center text-[8px] font-bold text-muted-foreground/40">D</span>
                            )}
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleOpenDelete(item)
                          }}
                          className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                        {activeBuiltin && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleOpenEdit(item)
                            }}
                            className="p-1 rounded hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                            title="Ouvrir dans l'admin"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>
        </div>
      </div>

      {/* ================================================================ */}
      {/*  CREATE ITEM DIALOG                                              */}
      {/* ================================================================ */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">
              New {activeLabel.toLowerCase()}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Remplissez les champs ci-dessous pour creer un nouvel element.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2 max-h-[60vh] overflow-y-auto">
            {activeBuiltin && activeBuiltin.createFields.map((field) => (
              <div key={field.key} className="space-y-1.5">
                <Label htmlFor={`create-${field.key}`} className="text-xs">
                  {field.label}
                  {field.required && <span className="text-destructive ml-0.5">*</span>}
                </Label>
                {field.type === "textarea" ? (
                  <Textarea
                    id={`create-${field.key}`}
                    value={createValues[field.key] || ""}
                    onChange={(e) =>
                      setCreateValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    placeholder={field.placeholder}
                    className="text-sm min-h-[80px]"
                  />
                ) : (
                  <Input
                    id={`create-${field.key}`}
                    value={createValues[field.key] || ""}
                    onChange={(e) =>
                      setCreateValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    placeholder={field.placeholder}
                    className="h-9 text-sm"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        handleCreate()
                      }
                    }}
                  />
                )}
              </div>
            ))}
            {activeCustom && activeCustom.fields.map((field) => (
              <DynamicFieldInput
                key={field.id}
                field={field}
                value={createValues[field.key] || ""}
                onChange={(val) =>
                  setCreateValues((prev) => ({ ...prev, [field.key]: val }))
                }
              />
            ))}
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setCreateOpen(false)} disabled={creating}>
              Annuler
            </Button>
            <Button size="sm" onClick={handleCreate} disabled={creating}>
              {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Creer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ================================================================ */}
      {/*  EDIT ITEM DIALOG (custom collections)                           */}
      {/* ================================================================ */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">
              Modifier l&apos;element
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-3 py-2 max-h-[60vh] overflow-y-auto">
            {activeCustom && activeCustom.fields.map((field) => (
              <DynamicFieldInput
                key={field.id}
                field={field}
                value={editValues[field.key] || ""}
                onChange={(val) =>
                  setEditValues((prev) => ({ ...prev, [field.key]: val }))
                }
              />
            ))}
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setEditOpen(false)} disabled={saving}>
              Annuler
            </Button>
            <Button size="sm" onClick={handleSaveEdit} disabled={saving}>
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ================================================================ */}
      {/*  DELETE ITEM DIALOG                                              */}
      {/* ================================================================ */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-base">Confirmer la suppression</DialogTitle>
            <DialogDescription className="text-xs">
              Etes-vous sur de vouloir supprimer{" "}
              <span className="font-medium text-foreground">
                {deleteItem ? getItemTitle(deleteItem) : ""}
              </span>
              {" "}? This action is irreversible.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setDeleteOpen(false)
                setDeleteItem(null)
              }}
              disabled={deleting}
            >
              Annuler
            </Button>
            <Button variant="destructive" size="sm" onClick={handleDelete} disabled={deleting}>
              {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ================================================================ */}
      {/*  CREATE/EDIT COLLECTION DIALOG                                   */}
      {/* ================================================================ */}
      <Dialog open={collectionDialogOpen} onOpenChange={setCollectionDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-base">
              {editingCollectionId ? "Modifier la collection" : "New collection"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {editingCollectionId
                ? "Modifiez le nom, l'icone et les champs de la collection."
                : "Define the name, icon, and fields of your collection."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto">
            {/* Name + Icon row */}
            <div className="flex gap-3">
              <div className="flex-1 space-y-1.5">
                <Label className="text-xs">Nom<span className="text-destructive ml-0.5">*</span></Label>
                <Input
                  value={collectionName}
                  onChange={(e) => setCollectionName(e.target.value)}
                  placeholder="Ex: Employees, Products..."
                  className="h-9 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Icone</Label>
                <Select value={collectionIcon} onValueChange={setCollectionIcon}>
                  <SelectTrigger className="h-9 w-[120px] text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ICON_OPTIONS.map((opt) => {
                      const IconComp = opt.icon
                      return (
                        <SelectItem key={opt.value} value={opt.value}>
                          <div className="flex items-center gap-2">
                            <IconComp className="h-3.5 w-3.5" />
                            <span className="text-xs">{opt.label}</span>
                          </div>
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Fields builder */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium">Champs</Label>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={handleAddField}
                  className="h-6 gap-1 text-[11px] text-muted-foreground hover:text-foreground"
                >
                  <Plus className="h-3 w-3" />
                  Ajouter
                </Button>
              </div>

              <div className="space-y-2">
                {collectionFields.map((field, idx) => (
                  <div
                    key={field.id}
                    className="flex items-start gap-2 p-2.5 rounded-lg border border-border/50 bg-accent/20"
                  >
                    <div className="pt-1.5 text-muted-foreground/40">
                      <GripVertical className="h-3.5 w-3.5" />
                    </div>
                    <div className="flex-1 space-y-2 min-w-0">
                      <div className="flex gap-2">
                        <Input
                          value={field.name}
                          onChange={(e) => handleUpdateField(field.id, { name: e.target.value })}
                          placeholder="Field name"
                          className="h-7 text-xs flex-1"
                        />
                        <Select
                          value={field.type}
                          onValueChange={(v) =>
                            handleUpdateField(field.id, { type: v as FieldDefinition["type"] })
                          }
                        >
                          <SelectTrigger className="h-7 w-[100px] text-[11px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {FIELD_TYPE_OPTIONS.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value}>
                                <span className="text-xs">{opt.label}</span>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={field.required}
                            onCheckedChange={(checked) =>
                              handleUpdateField(field.id, { required: checked })
                            }
                            className="h-4 w-7 [&>span]:h-3 [&>span]:w-3"
                          />
                          <span className="text-[10px] text-muted-foreground">Requis</span>
                        </div>
                        <span className="text-[10px] text-muted-foreground/50 font-mono">
                          {field.key || "..."}
                        </span>
                      </div>
                      {field.type === "select" && (
                        <Input
                          value={(field.options || []).join(", ")}
                          onChange={(e) =>
                            handleUpdateField(field.id, {
                              options: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                            })
                          }
                          placeholder="Options (separees par des virgules)"
                          className="h-7 text-[11px]"
                        />
                      )}
                    </div>
                    <button
                      onClick={() => handleRemoveField(field.id)}
                      className="p-1 rounded hover:bg-destructive/10 text-muted-foreground/40 hover:text-destructive transition-colors mt-0.5"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                {collectionFields.length === 0 && (
                  <div className="text-center py-4 text-xs text-muted-foreground/60">
                    No champ defini. Cliquez sur &quot;Ajouter&quot; pour commencer.
                  </div>
                )}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCollectionDialogOpen(false)}
              disabled={savingCollection}
            >
              Annuler
            </Button>
            <Button size="sm" onClick={handleSaveCollection} disabled={savingCollection}>
              {savingCollection && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {editingCollectionId ? "Save" : "Creer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ================================================================ */}
      {/*  DELETE COLLECTION DIALOG                                        */}
      {/* ================================================================ */}
      <Dialog open={deleteCollectionOpen} onOpenChange={setDeleteCollectionOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-base">Supprimer la collection</DialogTitle>
            <DialogDescription className="text-xs">
              Etes-vous sur de vouloir supprimer la collection{" "}
              <span className="font-medium text-foreground">
                {deleteCollectionTarget?.name}
              </span>
              {" "}et tous ses elements ? This action is irreversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setDeleteCollectionOpen(false)
                setDeleteCollectionTarget(null)
              }}
              disabled={deletingCollection}
            >
              Annuler
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDeleteCollection}
              disabled={deletingCollection}
            >
              {deletingCollection && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

/* ================================================================== */
/*  Dynamic field input (renders based on FieldDefinition type)        */
/* ================================================================== */

function DynamicFieldInput({
  field,
  value,
  onChange,
}: {
  field: FieldDefinition
  value: string
  onChange: (val: string) => void
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">
        {field.name}
        {field.required && <span className="text-destructive ml-0.5">*</span>}
      </Label>

      {field.type === "text" && (
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.name}
          className="h-9 text-sm"
        />
      )}

      {field.type === "richtext" && (
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.name}
          className="text-sm min-h-[80px]"
        />
      )}

      {field.type === "number" && (
        <Input
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="0"
          className="h-9 text-sm"
        />
      )}

      {field.type === "url" && (
        <Input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://..."
          className="h-9 text-sm"
        />
      )}

      {field.type === "image" && (
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="URL de l'image"
          className="h-9 text-sm"
        />
      )}

      {field.type === "date" && (
        <Input
          type="date"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 text-sm"
        />
      )}

      {field.type === "color" && (
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={value || "#000000"}
            onChange={(e) => onChange(e.target.value)}
            className="h-9 w-9 rounded border border-border cursor-pointer"
          />
          <Input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="#000000"
            className="h-9 text-sm flex-1"
          />
        </div>
      )}

      {field.type === "boolean" && (
        <div className="flex items-center gap-2 pt-1">
          <Switch
            checked={value === "true"}
            onCheckedChange={(checked) => onChange(checked ? "true" : "false")}
          />
          <span className="text-xs text-muted-foreground">{value === "true" ? "Oui" : "Non"}</span>
        </div>
      )}

      {field.type === "select" && (
        <Select value={value} onValueChange={onChange}>
          <SelectTrigger className="h-9 text-sm">
            <SelectValue placeholder="Choose..." />
          </SelectTrigger>
          <SelectContent>
            {(field.options || []).map((opt) => (
              <SelectItem key={opt} value={opt}>
                {opt}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  )
}
