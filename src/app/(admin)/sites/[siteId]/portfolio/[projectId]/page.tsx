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
  Plus,
  X,
} from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { CategorySelect, TagsInput } from "@/components/shared/taxonomy-input"

type PortfolioProject = {
  id: string
  title: string
  slug: string
  clientName: string | null
  shortDescription: string | null
  description: string
  category: string | null
  tags: string | null
  servicesUsed: string | null
  featuredImage: string | null
  bannerImage: string | null
  images: string | null
  videos: string | null
  results: string | null
  testimonialQuote: string | null
  testimonialAuthor: string | null
  isPublished: boolean
  isFeatured: boolean
  sortOrder: number
}

type ResultItem = {
  metric: string
  value: string
  description: string
}

export default function PortfolioProjectEditorPage() {
  const params = useParams()
  const router = useRouter()
  const siteId = params.siteId as string
  const projectId = params.projectId as string

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [project, setProject] = useState<PortfolioProject | null>(null)

  // Form state
  const [title, setTitle] = useState("")
  const [slug, setSlug] = useState("")
  const [clientName, setClientName] = useState("")
  const [shortDescription, setShortDescription] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState("")
  const [tags, setTags] = useState("")
  const [servicesUsed, setServicesUsed] = useState("")
  const [featuredImage, setFeaturedImage] = useState("")
  const [bannerImage, setBannerImage] = useState("")
  const [imageUrls, setImageUrls] = useState<string[]>([])
  const [videoUrls, setVideoUrls] = useState<string[]>([])
  const [results, setResults] = useState<ResultItem[]>([])
  const [testimonialQuote, setTestimonialQuote] = useState("")
  const [testimonialAuthor, setTestimonialAuthor] = useState("")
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

  // Taxonomy suggestions
  const [categorySuggestions, setCategorySuggestions] = useState<string[]>([])
  const [tagSuggestions, setTagSuggestions] = useState<string[]>([])

  useEffect(() => {
    if (!siteId) return
    fetch(`/api/taxonomy?siteId=${siteId}&model=portfolio`)
      .then((r) => r.ok ? r.json() : { categories: [], tags: [] })
      .then((data) => {
        setCategorySuggestions(data.categories || [])
        setTagSuggestions(data.tags || [])
      })
      .catch(() => {})
  }, [siteId])

  const fetchProject = useCallback(async () => {
    try {
      const res = await fetch(`/api/portfolio/${projectId}`)
      if (res.ok) {
        const data: PortfolioProject = await res.json()
        setProject(data)
        setTitle(data.title)
        setSlug(data.slug)
        setClientName(data.clientName || "")
        setShortDescription(data.shortDescription || "")
        setDescription(data.description || "")
        setCategory(data.category || "")
        setTags(data.tags || "")
        setServicesUsed(data.servicesUsed || "")
        setFeaturedImage(data.featuredImage || "")
        setBannerImage(data.bannerImage || "")
        setTestimonialQuote(data.testimonialQuote || "")
        setTestimonialAuthor(data.testimonialAuthor || "")
        setIsPublished(data.isPublished)
        setIsFeatured(data.isFeatured || false)
        setSortOrder(data.sortOrder)
        setSeoFields((f) => ({
          ...f,
          slug: data.slug,
          ogImage: data.featuredImage || "",
        }))

        // Parse JSON strings
        try {
          setImageUrls(data.images ? JSON.parse(data.images) : [])
        } catch {
          setImageUrls([])
        }
        try {
          setVideoUrls(data.videos ? JSON.parse(data.videos) : [])
        } catch {
          setVideoUrls([])
        }
        try {
          setResults(data.results ? JSON.parse(data.results) : [])
        } catch {
          setResults([])
        }
      } else {
        toast.error("Project not found")
        router.push(`/sites/${siteId}/portfolio`)
      }
    } catch {
      toast.error("Loading error")
    } finally {
      setLoading(false)
    }
  }, [projectId, router, siteId])

  useEffect(() => {
    fetchProject()
  }, [fetchProject])

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch(`/api/portfolio/${projectId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          clientName: clientName || null,
          shortDescription: shortDescription || null,
          description,
          category: category || null,
          tags: tags || null,
          servicesUsed: servicesUsed || null,
          featuredImage: featuredImage || null,
          bannerImage: bannerImage || null,
          images: imageUrls.length > 0 ? JSON.stringify(imageUrls) : null,
          videos: videoUrls.length > 0 ? JSON.stringify(videoUrls) : null,
          results: results.length > 0 ? JSON.stringify(results) : null,
          testimonialQuote: testimonialQuote || null,
          testimonialAuthor: testimonialAuthor || null,
          isPublished,
          isFeatured,
          sortOrder,
        }),
      })
      if (res.ok) {
        toast.success("Project saved")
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
    if (!confirm("Delete this project? This action is irreversible."))
      return
    setDeleting(true)
    try {
      const res = await fetch(`/api/portfolio/${projectId}`, {
        method: "DELETE",
      })
      if (res.ok) {
        toast.success("Project deleted")
        router.push(`/sites/${siteId}/portfolio`)
      } else {
        toast.error("Error deleting")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setDeleting(false)
    }
  }

  // Image list helpers
  function addImageUrl() {
    setImageUrls([...imageUrls, ""])
  }
  function updateImageUrl(index: number, value: string) {
    const updated = [...imageUrls]
    updated[index] = value
    setImageUrls(updated)
  }
  function removeImageUrl(index: number) {
    setImageUrls(imageUrls.filter((_, i) => i !== index))
  }

  // Video list helpers
  function addVideoUrl() {
    setVideoUrls([...videoUrls, ""])
  }
  function updateVideoUrl(index: number, value: string) {
    const updated = [...videoUrls]
    updated[index] = value
    setVideoUrls(updated)
  }
  function removeVideoUrl(index: number) {
    setVideoUrls(videoUrls.filter((_, i) => i !== index))
  }

  // Results helpers
  function addResult() {
    setResults([...results, { metric: "", value: "", description: "" }])
  }
  function updateResult(
    index: number,
    field: keyof ResultItem,
    value: string
  ) {
    const updated = [...results]
    updated[index] = { ...updated[index], [field]: value }
    setResults(updated)
  }
  function removeResult(index: number) {
    setResults(results.filter((_, i) => i !== index))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!project) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/sites/${siteId}/portfolio`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
          </Link>
          <h2 className="text-xl font-bold tracking-tight">
            Edit project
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
            placeholder="Project title"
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
              placeholder="Describe the project in detail..."
            />
          </div>

          {/* Gallery */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Image gallery</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addImageUrl}
              >
                <Plus className="h-3 w-3 mr-1" />
                Add
              </Button>
            </div>
            {imageUrls.map((url, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="flex-1">
                  <ImagePickerField
                    value={url}
                    onChange={(v) => updateImageUrl(index, v)}
                    placeholder="Choose an image..."
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeImageUrl(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
            {imageUrls.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No images in the gallery
              </p>
            )}
          </div>

          {/* Videos */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Videos</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addVideoUrl}
              >
                <Plus className="h-3 w-3 mr-1" />
                Add
              </Button>
            </div>
            {videoUrls.map((url, index) => (
              <div key={index} className="flex items-center gap-2">
                <Input
                  value={url}
                  onChange={(e) => updateVideoUrl(index, e.target.value)}
                  placeholder="https://youtube.com/... or https://vimeo.com/..."
                  className="text-sm"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeVideoUrl(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
            {videoUrls.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No video added
              </p>
            )}
          </div>

          {/* Results / Metrics */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Results & Metrics</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addResult}
              >
                <Plus className="h-3 w-3 mr-1" />
                Add
              </Button>
            </div>
            {results.map((result, index) => (
              <div
                key={index}
                className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-start"
              >
                <Input
                  value={result.metric}
                  onChange={(e) =>
                    updateResult(index, "metric", e.target.value)
                  }
                  placeholder="Metric"
                  className="text-sm"
                />
                <Input
                  value={result.value}
                  onChange={(e) =>
                    updateResult(index, "value", e.target.value)
                  }
                  placeholder="Value"
                  className="text-sm"
                />
                <Input
                  value={result.description}
                  onChange={(e) =>
                    updateResult(index, "description", e.target.value)
                  }
                  placeholder="Description"
                  className="text-sm"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeResult(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
            {results.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No results added
              </p>
            )}
          </div>

          {/* Testimonial */}
          <div className="space-y-3">
            <Label>Testimonial client</Label>
            <Textarea
              value={testimonialQuote}
              onChange={(e) => setTestimonialQuote(e.target.value)}
              placeholder="Client quote..."
              rows={3}
            />
            <Input
              value={testimonialAuthor}
              onChange={(e) => setTestimonialAuthor(e.target.value)}
              placeholder="Testimonial author"
              className="text-sm"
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
                placeholder="my-project"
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

          {/* Client & Category */}
          <div className="rounded-lg border p-4 space-y-4">
            <h3 className="font-semibold text-sm">Information</h3>
            <div className="space-y-2">
              <Label className="text-sm">Client</Label>
              <Input
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Client name"
                className="text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">Category</Label>
              <CategorySelect
                value={category}
                onChange={setCategory}
                suggestions={categorySuggestions}
                placeholder="Web Design, Branding..."
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">Tags</Label>
              <TagsInput
                value={tags}
                onChange={setTags}
                suggestions={tagSuggestions}
                placeholder="Add a tag..."
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">Services used</Label>
              <Input
                value={servicesUsed}
                onChange={(e) => setServicesUsed(e.target.value)}
                placeholder="UX, UI, Dev..."
                className="text-sm"
              />
            </div>
          </div>

          {/* Featured Image */}
          <div className="rounded-lg border p-4 space-y-4">
            <h3 className="font-semibold text-sm">Featured image</h3>
            <ImagePickerField
              value={featuredImage}
              onChange={setFeaturedImage}
              placeholder="Choose une image..."
            />
          </div>

          {/* Banner Image */}
          <div className="rounded-lg border p-4 space-y-4">
            <h3 className="font-semibold text-sm">Banner image (Hero)</h3>
            <p className="text-xs text-muted-foreground">
              Background image for the project hero (different from the featured image)
            </p>
            <ImagePickerField
              value={bannerImage}
              onChange={setBannerImage}
              placeholder="Choose a banner image..."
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
