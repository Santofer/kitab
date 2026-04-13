"use client"

import { useState, useEffect, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { TipTapEditor } from "@/components/shared/tiptap-editor"
import { ImagePickerField } from "@/components/editor/shared/image-picker"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import {
  ArrowLeft,
  Save,
  Loader2,
  Eye,
  EyeOff,
  Trash2,
  Image as ImageIcon,
} from "lucide-react"
import { toast } from "sonner"
import { CategorySelect, TagsInput } from "@/components/shared/taxonomy-input"

type BlogPost = {
  id: string
  siteId: string
  title: string
  slug: string
  content: string
  excerpt: string | null
  featuredImage: string | null
  author: string | null
  category: string | null
  tags: string | null
  isPublished: boolean
  publishedAt: string | null
  languageCode: string
  seoTitle: string | null
  seoDescription: string | null
  focusKeyword: string | null
  ogImage: string | null
  createdAt: string
  updatedAt: string
}

export default function BlogPostEditPage() {
  const params = useParams()
  const router = useRouter()
  const siteId = params.siteId as string
  const postId = params.postId as string

  const [post, setPost] = useState<BlogPost | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // Form state
  const [title, setTitle] = useState("")
  const [slug, setSlug] = useState("")
  const [content, setContent] = useState("")
  const [excerpt, setExcerpt] = useState("")
  const [author, setAuthor] = useState("")
  const [category, setCategory] = useState("")
  const [tags, setTags] = useState("")
  const [featuredImage, setFeaturedImage] = useState("")
  const [isPublished, setIsPublished] = useState(false)
  const [languageCode, setLanguageCode] = useState("fr")
  const [seoTitle, setSeoTitle] = useState("")
  const [seoDescription, setSeoDescription] = useState("")
  const [focusKeyword, setFocusKeyword] = useState("")

  // Taxonomy suggestions
  const [categorySuggestions, setCategorySuggestions] = useState<string[]>([])
  const [tagSuggestions, setTagSuggestions] = useState<string[]>([])

  useEffect(() => {
    if (!siteId) return
    fetch(`/api/taxonomy?siteId=${siteId}&model=blog`)
      .then((r) => r.ok ? r.json() : { categories: [], tags: [] })
      .then((data) => {
        setCategorySuggestions(data.categories || [])
        setTagSuggestions(data.tags || [])
      })
      .catch(() => {})
  }, [siteId])

  const fetchPost = useCallback(async () => {
    try {
      const res = await fetch(`/api/blog/${postId}`)
      if (!res.ok) {
        toast.error("Post not found")
        router.push(`/sites/${siteId}/blog`)
        return
      }
      const data: BlogPost = await res.json()
      setPost(data)
      setTitle(data.title)
      setSlug(data.slug)
      setContent(data.content || "")
      setExcerpt(data.excerpt || "")
      setAuthor(data.author || "")
      setCategory(data.category || "")
      setTags(data.tags || "")
      setFeaturedImage(data.featuredImage || "")
      setIsPublished(data.isPublished)
      setLanguageCode(data.languageCode)
      setSeoTitle(data.seoTitle || "")
      setSeoDescription(data.seoDescription || "")
      setFocusKeyword(data.focusKeyword || "")
    } catch {
      toast.error("Error de chargement")
    } finally {
      setLoading(false)
    }
  }, [postId, router, siteId])

  useEffect(() => {
    fetchPost()
  }, [fetchPost])

  function generateSlug(text: string) {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
  }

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
          author: author || null,
          category: category || null,
          tags: tags || null,
          featuredImage: featuredImage || null,
          isPublished,
          languageCode,
          seoTitle: seoTitle || null,
          seoDescription: seoDescription || null,
          focusKeyword: focusKeyword || null,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        toast.error(data.error || "Error saving")
        return
      }

      const updated = await res.json()
      setPost(updated)
      toast.success("Article saved")
    } catch {
      toast.error("Connection error")
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this post? This action is irreversible.")) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/blog/${postId}`, { method: "DELETE" })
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

  async function handleTogglePublish() {
    const newPublished = !isPublished
    setIsPublished(newPublished)
    try {
      const res = await fetch(`/api/blog/${postId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: newPublished }),
      })
      if (res.ok) {
        toast.success(newPublished ? "Article published" : "Article unpublished")
      } else {
        setIsPublished(!newPublished)
        toast.error("Error updating")
      }
    } catch {
      setIsPublished(!newPublished)
      toast.error("Connection error")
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
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push(`/sites/${siteId}/blog`)}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">{post.title}</h2>
            <div className="flex items-center gap-2 mt-1">
              <Badge
                variant="outline"
                className={
                  isPublished
                    ? "bg-green-500/10 text-green-500 border-green-500/20"
                    : "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
                }
              >
                {isPublished ? "Published" : "Draft"}
              </Badge>
              <span className="text-xs text-muted-foreground">
                Updated on{" "}
                {new Date(post.updatedAt).toLocaleDateString("fr-FR", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleTogglePublish}
          >
            {isPublished ? (
              <>
                <EyeOff className="mr-2 h-4 w-4" />
                Unpublish
              </>
            ) : (
              <>
                <Eye className="mr-2 h-4 w-4" />
                Publier
              </>
            )}
          </Button>
          <Button size="sm" onClick={handleSave} disabled={saving}>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Title & Slug */}
          <div className="rounded-lg border bg-card p-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Titre</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  if (slug === generateSlug(post.title)) {
                    setSlug(generateSlug(e.target.value))
                  }
                }}
                placeholder="Article title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">Slug</Label>
              <Input
                id="slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="mon-article"
              />
            </div>
          </div>

          {/* Content */}
          <div className="rounded-lg border bg-card p-6 space-y-4">
            <Label>Contenu</Label>
            <TipTapEditor
              content={content}
              onChange={setContent}
              placeholder="Start writing your article..."
            />
          </div>

          {/* Excerpt */}
          <div className="rounded-lg border bg-card p-6 space-y-4">
            <Label htmlFor="excerpt">Extrait</Label>
            <Textarea
              id="excerpt"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Un summary court de l'article..."
              className="min-h-[100px]"
            />
          </div>

          {/* SEO */}
          <div className="rounded-lg border bg-card p-6 space-y-4">
            <h3 className="text-sm font-semibold">SEO</h3>
            <Separator />
            <div className="space-y-2">
              <Label htmlFor="seoTitle">Titre SEO</Label>
              <Input
                id="seoTitle"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder={title || "Titre pour les moteurs de recherche"}
              />
              <p className="text-xs text-muted-foreground">
                {(seoTitle || title).length}/60 characters
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="seoDescription">Meta Description</Label>
              <Textarea
                id="seoDescription"
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Description pour les moteurs de recherche"
                className="min-h-[80px]"
              />
              <p className="text-xs text-muted-foreground">
                {seoDescription.length}/160 characters
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="focusKeyword">Focus keyword</Label>
              <Input
                id="focusKeyword"
                value={focusKeyword}
                onChange={(e) => setFocusKeyword(e.target.value)}
                placeholder="ex: marketing digital"
              />
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Publication */}
          <div className="rounded-lg border bg-card p-6 space-y-4">
            <h3 className="text-sm font-semibold">Publication</h3>
            <Separator />
            <div className="flex items-center justify-between">
              <Label htmlFor="published">Published</Label>
              <Switch
                id="published"
                checked={isPublished}
                onCheckedChange={setIsPublished}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="language">Langue</Label>
              <Select value={languageCode} onValueChange={setLanguageCode}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fr">French</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="ar">العربية</SelectItem>
                  <SelectItem value="es">Español</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Metadata */}
          <div className="rounded-lg border bg-card p-6 space-y-4">
            <h3 className="text-sm font-semibold">Metadata</h3>
            <Separator />
            <div className="space-y-2">
              <Label htmlFor="author">Auteur</Label>
              <Input
                id="author"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Nom de l'auteur"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <CategorySelect
                value={category}
                onChange={setCategory}
                suggestions={categorySuggestions}
                placeholder="ex: Technologie"
              />
            </div>
            <div className="space-y-2">
              <Label>Tags</Label>
              <TagsInput
                value={tags}
                onChange={setTags}
                suggestions={tagSuggestions}
                placeholder="Add a tag..."
              />
            </div>
          </div>

          {/* Featured Image */}
          <div className="rounded-lg border bg-card p-6 space-y-4">
            <h3 className="text-sm font-semibold">Featured image</h3>
            <Separator />
            <ImagePickerField
              value={featuredImage}
              onChange={(url) => setFeaturedImage(url)}
              placeholder="Choose une featured image"
            />
          </div>

          {/* Danger zone */}
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 space-y-4">
            <h3 className="text-sm font-semibold text-destructive">
              Zone de danger
            </h3>
            <Separator />
            <Button
              variant="destructive"
              size="sm"
              className="w-full"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Suppression...
                </>
              ) : (
                <>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Supprimer l&apos;article
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
