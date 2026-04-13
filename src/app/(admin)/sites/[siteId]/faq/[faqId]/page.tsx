"use client"

import { useState, useEffect, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { CategorySelect, TagsInput } from "@/components/shared/taxonomy-input"
import {
  Loader2,
  Save,
  Trash2,
  ArrowLeft,
} from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"

type FaqData = {
  id: string
  question: string
  answer: string
  category: string | null
  tags: string | null
  isPublished: boolean
  sortOrder: number
}

export default function FaqEditorPage() {
  const params = useParams()
  const router = useRouter()
  const siteId = params.siteId as string
  const faqId = params.faqId as string

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [item, setItem] = useState<FaqData | null>(null)

  // Form state
  const [question, setQuestion] = useState("")
  const [answer, setAnswer] = useState("")
  const [category, setCategory] = useState("")
  const [tags, setTags] = useState("")
  const [isPublished, setIsPublished] = useState(false)
  const [sortOrder, setSortOrder] = useState(0)

  // Taxonomy suggestions
  const [categorySuggestions, setCategorySuggestions] = useState<string[]>([])
  const [tagSuggestions, setTagSuggestions] = useState<string[]>([])

  useEffect(() => {
    if (!siteId) return
    fetch(`/api/taxonomy?siteId=${siteId}&model=faq`)
      .then((r) => r.ok ? r.json() : { categories: [], tags: [] })
      .then((data) => {
        setCategorySuggestions(data.categories || [])
        setTagSuggestions(data.tags || [])
      })
      .catch(() => {})
  }, [siteId])

  const fetchItem = useCallback(async () => {
    try {
      const res = await fetch(`/api/faq/${faqId}`)
      if (res.ok) {
        const data: FaqData = await res.json()
        setItem(data)
        setQuestion(data.question)
        setAnswer(data.answer)
        setCategory(data.category || "")
        setTags(data.tags || "")
        setIsPublished(data.isPublished)
        setSortOrder(data.sortOrder)
      } else {
        toast.error("FAQ question not found")
        router.push(`/sites/${siteId}/faq`)
      }
    } catch {
      toast.error("Error de chargement")
    } finally {
      setLoading(false)
    }
  }, [faqId, router, siteId])

  useEffect(() => {
    fetchItem()
  }, [fetchItem])

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch(`/api/faq/${faqId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          answer,
          category: category || null,
          tags: tags || null,
          isPublished,
          sortOrder,
        }),
      })
      if (res.ok) {
        toast.success("FAQ savede")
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
    if (!confirm("Delete this question? This action is irreversible.")) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/faq/${faqId}`, {
        method: "DELETE",
      })
      if (res.ok) {
        toast.success("Question deletede")
        router.push(`/sites/${siteId}/faq`)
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
          <Link href={`/sites/${siteId}/faq`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Retour
            </Button>
          </Link>
          <h2 className="text-xl font-bold tracking-tight">Edit question</h2>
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
            <Label>Question</Label>
            <Input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="How does your service work?"
              className="text-lg font-medium"
            />
          </div>

          <div className="space-y-2">
            <Label>Answer</Label>
            <Textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Notre service fonctionne en..."
              rows={10}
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

          {/* Category & Tags */}
          <div className="rounded-lg border p-4 space-y-4">
            <h3 className="font-semibold text-sm">Classification</h3>
            <div className="space-y-2">
              <Label className="text-sm">Category</Label>
              <CategorySelect
                value={category}
                onChange={setCategory}
                suggestions={categorySuggestions}
                placeholder="General, Payment..."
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
