"use client"

import { useState, useEffect, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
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
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Plus, Loader2, HelpCircle, Eye, EyeOff } from "lucide-react"
import { toast } from "sonner"

type FaqItem = {
  id: string
  question: string
  answer: string
  category: string | null
  isPublished: boolean
  sortOrder: number
  createdAt: string
}

export default function FaqListPage() {
  const params = useParams()
  const router = useRouter()
  const siteId = params.siteId as string
  const [items, setItems] = useState<FaqItem[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newQuestion, setNewQuestion] = useState("")
  const [newAnswer, setNewAnswer] = useState("")

  const fetchItems = useCallback(async () => {
    try {
      const res = await fetch(`/api/faq?siteId=${siteId}`)
      if (res.ok) {
        const data = await res.json()
        setItems(data)
      }
    } catch (error) {
      console.error("Failed to fetch FAQ:", error)
    } finally {
      setLoading(false)
    }
  }, [siteId])

  useEffect(() => {
    fetchItems()
  }, [fetchItems])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!newQuestion.trim() || !newAnswer.trim()) return
    setCreating(true)

    try {
      const res = await fetch("/api/faq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId,
          question: newQuestion,
          answer: newAnswer,
        }),
      })

      if (res.ok) {
        const item = await res.json()
        toast.success("FAQ question created successfully")
        setDialogOpen(false)
        setNewQuestion("")
        setNewAnswer("")
        router.push(`/sites/${siteId}/faq/${item.id}`)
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

  async function togglePublish(item: FaqItem) {
    try {
      const res = await fetch(`/api/faq/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !item.isPublished }),
      })
      if (res.ok) {
        toast.success(item.isPublished ? "FAQ unpublishede" : "FAQ publishede")
        fetchItems()
      } else {
        toast.error("Error updating")
      }
    } catch {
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">FAQ</h2>
          <p className="text-muted-foreground">
            Manage frequently asked questions
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New question
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleCreate}>
              <DialogHeader>
                <DialogTitle>Add a FAQ question</DialogTitle>
                <DialogDescription>
                  Add a question and its answer.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="faq-question">Question</Label>
                  <Input
                    id="faq-question"
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                    placeholder="How does your service work?"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="faq-answer">Answer</Label>
                  <Textarea
                    id="faq-answer"
                    value={newAnswer}
                    onChange={(e) => setNewAnswer(e.target.value)}
                    placeholder="Notre service fonctionne en..."
                    rows={3}
                    required
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit" disabled={creating}>
                  {creating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Add"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed rounded-lg">
          <HelpCircle className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No FAQ questions</h3>
          <p className="text-muted-foreground mb-4">
            Add your first FAQ
          </p>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add a question
          </Button>
        </div>
      ) : (
        <div className="overflow-y-auto space-y-3" style={{ maxHeight: "calc(100vh - 14rem)" }}>
          {items.map((item) => (
            <div
              key={item.id}
              className="group rounded-lg border hover:shadow-sm transition-shadow cursor-pointer p-5"
              onClick={() => router.push(`/sites/${siteId}/faq/${item.id}`)}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <HelpCircle className="h-5 w-5 text-muted-foreground shrink-0" />
                    <h3 className="font-semibold text-sm truncate">{item.question}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2 ml-8">
                    {item.answer}
                  </p>
                  <div className="flex items-center gap-3 mt-2 ml-8">
                    {item.category && (
                      <Badge variant="secondary" className="text-xs">
                        {item.category}
                      </Badge>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {new Date(item.createdAt).toLocaleDateString("fr-FR")}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <Badge
                    variant="outline"
                    className={
                      item.isPublished
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 gap-1.5"
                        : "bg-amber-500/10 text-amber-400 border-amber-500/20 gap-1.5"
                    }
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${item.isPublished ? "bg-emerald-400" : "bg-amber-400"}`} />
                    {item.isPublished ? "Published" : "Draft"}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      togglePublish(item)
                    }}
                    title={item.isPublished ? "Unpublish" : "Publish"}
                  >
                    {item.isPublished ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
