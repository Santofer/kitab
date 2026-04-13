"use client"

import { useState, useEffect, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { ImagePickerField } from "@/components/editor/shared/image-picker"
import { CategorySelect, TagsInput } from "@/components/shared/taxonomy-input"
import {
  Loader2,
  Save,
  Trash2,
  ArrowLeft,
  Star,
} from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"

type TestimonialData = {
  id: string
  personName: string
  personRole: string | null
  personPhoto: string | null
  quote: string
  category: string | null
  tags: string | null
  rating: number | null
  isPublished: boolean
  isFeatured: boolean
  sortOrder: number
}

export default function TestimonialEditorPage() {
  const params = useParams()
  const router = useRouter()
  const siteId = params.siteId as string
  const testimonialId = params.testimonialId as string

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [item, setItem] = useState<TestimonialData | null>(null)

  // Form state
  const [personName, setPersonName] = useState("")
  const [personRole, setPersonRole] = useState("")
  const [personPhoto, setPersonPhoto] = useState("")
  const [quote, setQuote] = useState("")
  const [category, setCategory] = useState("")
  const [tags, setTags] = useState("")
  const [rating, setRating] = useState(5)
  const [isPublished, setIsPublished] = useState(false)
  const [isFeatured, setIsFeatured] = useState(false)
  const [sortOrder, setSortOrder] = useState(0)

  // Taxonomy suggestions
  const [categorySuggestions, setCategorySuggestions] = useState<string[]>([])
  const [tagSuggestions, setTagSuggestions] = useState<string[]>([])

  useEffect(() => {
    if (!siteId) return
    fetch(`/api/taxonomy?siteId=${siteId}&model=testimonials`)
      .then((r) => r.ok ? r.json() : { categories: [], tags: [] })
      .then((data) => {
        setCategorySuggestions(data.categories || [])
        setTagSuggestions(data.tags || [])
      })
      .catch(() => {})
  }, [siteId])

  const fetchItem = useCallback(async () => {
    try {
      const res = await fetch(`/api/testimonials/${testimonialId}`)
      if (res.ok) {
        const data: TestimonialData = await res.json()
        setItem(data)
        setPersonName(data.personName)
        setPersonRole(data.personRole || "")
        setPersonPhoto(data.personPhoto || "")
        setQuote(data.quote)
        setCategory(data.category || "")
        setTags(data.tags || "")
        setRating(data.rating ?? 5)
        setIsPublished(data.isPublished)
        setIsFeatured(data.isFeatured)
        setSortOrder(data.sortOrder)
      } else {
        toast.error("Testimonial not found")
        router.push(`/sites/${siteId}/testimonials`)
      }
    } catch {
      toast.error("Error de chargement")
    } finally {
      setLoading(false)
    }
  }, [testimonialId, router, siteId])

  useEffect(() => {
    fetchItem()
  }, [fetchItem])

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch(`/api/testimonials/${testimonialId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          personName,
          personRole: personRole || null,
          personPhoto: personPhoto || null,
          quote,
          category: category || null,
          tags: tags || null,
          rating,
          isPublished,
          isFeatured,
          sortOrder,
        }),
      })
      if (res.ok) {
        toast.success("Testimonial saved")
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
    if (!confirm("Delete this testimonial ? This action is irreversible.")) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/testimonials/${testimonialId}`, {
        method: "DELETE",
      })
      if (res.ok) {
        toast.success("Testimonial deleted")
        router.push(`/sites/${siteId}/testimonials`)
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

  if (!item) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/sites/${siteId}/testimonials`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Retour
            </Button>
          </Link>
          <h2 className="text-xl font-bold tracking-tight">Edit testimonial</h2>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="destructive" size="sm" onClick={handleDelete} disabled={deleting}>
            {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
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
          <div className="space-y-2">
            <Label>Nom de la personne</Label>
            <Input
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
              placeholder="John Smith"
            />
          </div>

          <div className="space-y-2">
            <Label>Position / Role</Label>
            <Input
              value={personRole}
              onChange={(e) => setPersonRole(e.target.value)}
              placeholder="CEO, Acme Corp"
            />
          </div>

          <div className="space-y-2">
            <Label>Testimonial</Label>
            <Textarea
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              placeholder="This service transformed our business..."
              rows={6}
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
                {isFeatured ? "En vedette" : "Non mis en avant"}
              </Label>
              <Switch
                id="featured-switch"
                checked={isFeatured}
                onCheckedChange={setIsFeatured}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">Ordre d&apos;affichage</Label>
              <Input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="text-sm"
              />
            </div>
          </div>

          {/* Rating */}
          <div className="rounded-lg border p-4 space-y-4">
            <h3 className="font-semibold text-sm">Note</h3>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  onClick={() => setRating(n)}
                  className="p-0.5"
                >
                  <Star
                    className={`h-5 w-5 ${n <= rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Photo */}
          <div className="rounded-lg border p-4 space-y-4">
            <h3 className="font-semibold text-sm">Photo de profil</h3>
            <ImagePickerField
              value={personPhoto}
              onChange={setPersonPhoto}
              placeholder="Choose une photo..."
            />
          </div>

          {/* Category & Tags */}
          <div className="rounded-lg border p-4 space-y-4">
            <h3 className="font-semibold text-sm">Classification</h3>
            <div className="space-y-2">
              <Label className="text-sm">Category</Label>
              <CategorySelect
                value={category}
                onChange={setCategory}
                suggestions={categorySuggestions}
                placeholder="Client, Partenaire..."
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
          </div>
        </div>
      </div>
    </div>
  )
}
