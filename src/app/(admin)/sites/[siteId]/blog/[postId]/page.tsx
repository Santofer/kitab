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
  Clock,
} from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"

type BlogPost = {
  id: string
  title: string
  slug: string
  content: string
  excerpt: string | null
  featuredImage: string | null
  author: string | null
  category: string | null
  tags: string | null
  isPublished: boolean
  isFeatured: boolean
  scheduledAt: string | null
  seoTitle: string | null
  seoDescription: string | null
  focusKeyword: string | null
  ogImage: string | null
  languageCode: string
}

export default function BlogPostEditorPage() {
  const params = useParams()
  const router = useRouter()
  const siteId = params.siteId as string
  const postId = params.postId as string

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [post, setPost] = useState<BlogPost | null>(null)

  // Form state
  const [title, setTitle] = useState("")
  const [slug, setSlug] = useState("")
  const [content, setContent] = useState("")
  const [excerpt, setExcerpt] = useState("")
  const [featuredImage, setFeaturedImage] = useState("")
  const [author, setAuthor] = useState("")
  const [category, setCategory] = useState("")
  const [tags, setTags] = useState("")
  const [isPublished, setIsPublished] = useState(false)
  const [isFeatured, setIsFeatured] = useState(false)
  const [scheduledAt, setScheduledAt] = useState("")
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

  const fetchPost = useCallback(async () => {
    try {
      const res = await fetch(`/api/blog/${postId}`)
      if (res.ok) {
        const data: BlogPost = await res.json()
        setPost(data)
        setTitle(data.title)
        setSlug(data.slug)
        setContent(data.content || "")
        setExcerpt(data.excerpt || "")
        setFeaturedImage(data.featuredImage || "")
        setAuthor(data.author || "")
        setCategory(data.category || "")
        setTags(data.tags || "")
        setIsPublished(data.isPublished)
        setIsFeatured(data.isFeatured || false)
        // Convert ISO string to datetime-local format
        setScheduledAt(
          data.scheduledAt
            ? new Date(data.scheduledAt).toISOString().slice(0, 16)
            : ""
        )
        setSeoFields({
          seoTitle: data.seoTitle || "",
          seoDescription: data.seoDescription || "",
          focusKeyword: data.focusKeyword || "",
          slug: data.slug,
          canonicalUrl: "",
          ogImage: data.ogImage || "",
          robotsIndex: true,
          robotsFollow: true,
        })
      } else {
        toast.error("Post not found")
        router.push(`/sites/${siteId}/blog`)
      }
    } catch {
      toast.error("Error de chargement")
    } finally {
      setLoading(false)
    }
  }, [postId, router, siteId])

  useEffect(() => {
    fetchPost()
  }, [fetchPost])

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch(`/api/blog/${postId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          content,
          excerpt: excerpt || null,
          featuredImage: featuredImage || null,
          author: author || null,
          category: category || null,
          tags: tags || null,
          isPublished,
          isFeatured,
          scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null,
          seoTitle: seoFields.seoTitle || null,
          seoDescription: seoFields.seoDescription || null,
          focusKeyword: seoFields.focusKeyword || null,
          ogImage: seoFields.ogImage || null,
        }),
      })
      if (res.ok) {
        toast.success("Article saved")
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
    if (!confirm("Delete this post? This action is irreversible."))
      return
    setDeleting(true)
    try {
      const res = await fetch(`/api/blog/${postId}`, {
        method: "DELETE",
      })
      if (res.ok) {
        toast.success("Article deleted")
        router.push(`/sites/${siteId}/blog`)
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

  if (!post) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/sites/${siteId}/blog`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Retour
            </Button>
          </Link>
          <h2 className="text-xl font-bold tracking-tight">
            Edit post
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
                Saver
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
            placeholder="Article title"
            className="text-2xl font-bold h-auto py-3 border-none shadow-none focus-visible:ring-0 px-0"
          />

          {/* TipTap Editor */}
          <TipTapEditor
            content={content}
            onChange={setContent}
            placeholder="Écrivez votre article ici..."
          />

          {/* Excerpt */}
          <div className="space-y-2">
            <Label>Extrait</Label>
            <Textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Short article summary (displayed in listings)"
              rows={3}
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
                {isFeatured ? "★ En vedette" : "Non mis en avant"}
              </Label>
              <Switch
                id="featured-switch"
                checked={isFeatured}
                onCheckedChange={setIsFeatured}
              />
            </div>
            {/* Scheduled publishing */}
            {!isPublished && (
              <div className="space-y-2">
                <Label className="text-sm flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  Scheduled publication
                </Label>
                <Input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="text-sm"
                  min={new Date().toISOString().slice(0, 16)}
                />
                {scheduledAt && (
                  <p className="text-xs text-muted-foreground">
                    Sera published automatiquement le{" "}
                    {new Date(scheduledAt).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                )}
              </div>
            )}
            <div className="space-y-2">
              <Label className="text-sm">Slug</Label>
              <Input
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value)
                  setSeoFields((f) => ({ ...f, slug: e.target.value }))
                }}
                placeholder="mon-article"
                className="text-sm"
              />
            </div>
          </div>

          {/* Metadata */}
          <div className="rounded-lg border p-4 space-y-4">
            <h3 className="font-semibold text-sm">Metadata</h3>
            <div className="space-y-2">
              <Label className="text-sm">Auteur</Label>
              <Input
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Nom de l'auteur"
                className="text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">Category</Label>
              <Input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Design, Marketing..."
                className="text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">Tags</Label>
              <Input
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="tag1, tag2, tag3"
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

          {/* SEO Panel */}
          <div className="rounded-lg border p-4">
            <h3 className="font-semibold text-sm mb-3">SEO</h3>
            <SeoPanel
              fields={seoFields}
              onChange={setSeoFields}
              content={content}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
