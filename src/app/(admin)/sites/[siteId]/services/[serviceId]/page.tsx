"use client"

import { useState, useEffect, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { TipTapEditor } from "@/components/shared/tiptap-editor"
import { SeoPanel, type SeoFields } from "@/components/shared/seo-panel"
import { ImagePickerField } from "@/components/editor/shared/image-picker"
import {
  Loader2,
  Save,
  Trash2,
  ArrowLeft,
} from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { LucideIconPicker } from "@/components/shared/lucide-icon-picker"
import { CategorySelect, TagsInput } from "@/components/shared/taxonomy-input"

type ServiceData = {
  id: string
  title: string
  slug: string
  description: string
  shortDescription: string | null
  icon: string | null
  featuredImage: string | null
  category: string | null
  tags: string | null
  isPublished: boolean
  isFeatured: boolean
  sortOrder: number
  seoTitle: string | null
  seoDescription: string | null
  ogImage: string | null
}

export default function ServiceEditorPage() {
  const params = useParams()
  const router = useRouter()
  const siteId = params.siteId as string
  const serviceId = params.serviceId as string

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [service, setService] = useState<ServiceData | null>(null)

  // Form state
  const [title, setTitle] = useState("")
  const [slug, setSlug] = useState("")
  const [shortDescription, setShortDescription] = useState("")
  const [description, setDescription] = useState("")
  const [icon, setIcon] = useState("")
  const [category, setCategory] = useState("")
  const [tags, setTags] = useState("")
  const [featuredImage, setFeaturedImage] = useState("")
  const [isPublished, setIsPublished] = useState(false)
  const [isFeatured, setIsFeatured] = useState(false)
  const [sortOrder, setSortOrder] = useState(0)
  const [seoFields, setSeoFields] = useState<SeoFields>({
    seoTitle: "",
    seoDescription: "",
    focusKeyword: "",
    slug: "",
    canonicalUrl: "",
    ogImage: "",
    robotsIndex: true,
    robotsFollow: true,
  })

  const [categorySuggestions, setCategorySuggestions] = useState<string[]>([])
  const [tagSuggestions, setTagSuggestions] = useState<string[]>([])

  // Fetch taxonomy suggestions
  useEffect(() => {
    fetch(`/api/taxonomy?siteId=${siteId}&model=services`)
      .then((r) => r.ok ? r.json() : { categories: [], tags: [] })
      .then((data) => {
        setCategorySuggestions(data.categories || [])
        setTagSuggestions(data.tags || [])
      })
      .catch(() => {})
  }, [siteId])

  const fetchService = useCallback(async () => {
    try {
      const res = await fetch(`/api/services/${serviceId}`)
      if (res.ok) {
        const data: ServiceData = await res.json()
        setService(data)
        setTitle(data.title)
        setSlug(data.slug)
        setShortDescription(data.shortDescription || "")
        setDescription(data.description || "")
        setIcon(data.icon || "")
        setCategory(data.category || "")
        setTags(data.tags || "")
        setFeaturedImage(data.featuredImage || "")
        setIsPublished(data.isPublished)
        setIsFeatured(data.isFeatured || false)
        setSortOrder(data.sortOrder)
        setSeoFields((f) => ({
          ...f,
          seoTitle: data.seoTitle || "",
          seoDescription: data.seoDescription || "",
          slug: data.slug,
          ogImage: data.ogImage || data.featuredImage || "",
        }))
      } else {
        toast.error("Service not found")
        router.push(`/sites/${siteId}/services`)
      }
    } catch {
      toast.error("Loading error")
    } finally {
      setLoading(false)
    }
  }, [serviceId, router, siteId])

  useEffect(() => {
    fetchService()
  }, [fetchService])

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch(`/api/services/${serviceId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          shortDescription: shortDescription || null,
          description,
          icon: icon || null,
          category: category || null,
          tags: tags || null,
          featuredImage: featuredImage || null,
          isPublished,
          isFeatured,
          sortOrder,
          seoTitle: seoFields.seoTitle || null,
          seoDescription: seoFields.seoDescription || null,
          ogImage: seoFields.ogImage || null,
        }),
      })
      if (res.ok) {
        toast.success("Service saved")
      } else {
        const data = await res.json()
        toast.error(data.error || "Error saving")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this service ? This action is irreversible."))
      return
    setDeleting(true)
    try {
      const res = await fetch(`/api/services/${serviceId}`, {
        method: "DELETE",
      })
      if (res.ok) {
        toast.success("Service deleted")
        router.push(`/sites/${siteId}/services`)
      } else {
        toast.error("Error deleting")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!service) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/sites/${siteId}/services`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
          </Link>
          <h2 className="text-xl font-bold tracking-tight">
            Edit service
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="destructive"
            size="sm"
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Save...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        {/* Left — Content */}
        <div className="space-y-6">
          {/* Title */}
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Service title"
            className="text-2xl font-bold h-auto py-3 border-none shadow-none focus-visible:ring-0 px-0"
          />

          {/* Short Description */}
          <div className="space-y-2">
            <Label>Short description</Label>
            <Textarea
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Summary in one or two sentences"
              rows={2}
            />
          </div>

          {/* Description — TipTap */}
          <div className="space-y-2">
            <Label>Full description</Label>
            <TipTapEditor
              content={description}
              onChange={setDescription}
              placeholder="Describe the service in detail..."
            />
          </div>
        </div>

        {/* Right — Sidebar */}
        <div className="space-y-6">
          {/* Publication */}
          <div className="rounded-lg border p-4 space-y-4">
            <h3 className="font-semibold text-sm">Publication</h3>
            <div className="flex items-center justify-between">
              <Label htmlFor="published-switch" className="text-sm">
                {isPublished ? "Published" : "Draft"}
              </Label>
              <Switch
                id="published-switch"
                checked={isPublished}
                onCheckedChange={setIsPublished}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="featured-switch" className="text-sm">
                {isFeatured ? "★ Featured" : "Not featured"}
              </Label>
              <Switch
                id="featured-switch"
                checked={isFeatured}
                onCheckedChange={setIsFeatured}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">Slug</Label>
              <Input
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value)
                  setSeoFields((f) => ({ ...f, slug: e.target.value }))
                }}
                placeholder="my-service"
                className="text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">Display order</Label>
              <Input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="text-sm"
              />
            </div>
          </div>

          {/* Info */}
          <div className="rounded-lg border p-4 space-y-4">
            <h3 className="font-semibold text-sm">Information</h3>
            <div className="space-y-2">
              <Label className="text-sm">Icon</Label>
              <LucideIconPicker
                value={icon}
                onChange={setIcon}
                placeholder="Choose an icon..."
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">Category</Label>
              <CategorySelect
                value={category}
                onChange={setCategory}
                suggestions={categorySuggestions}
                placeholder="Select or create..."
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">Tags</Label>
              <TagsInput
                value={tags}
                onChange={setTags}
                suggestions={tagSuggestions}
                placeholder="Add tags..."
              />
            </div>
          </div>

          {/* Featured Image */}
          <div className="rounded-lg border p-4 space-y-4">
            <h3 className="font-semibold text-sm">Featured image</h3>
            <ImagePickerField
              value={featuredImage}
              onChange={setFeaturedImage}
              placeholder="Choose an image..."
            />
          </div>

          {/* SEO Panel */}
          <div className="rounded-lg border p-4">
            <h3 className="font-semibold text-sm mb-3">SEO</h3>
            <SeoPanel
              fields={seoFields}
              onChange={setSeoFields}
              content={description}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
