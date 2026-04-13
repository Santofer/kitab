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
import { Plus, Loader2, MessageSquareQuote, Eye, EyeOff, Star, LayoutGrid, List } from "lucide-react"
import { toast } from "sonner"

type Testimonial = {
  id: string
  personName: string
  personRole: string | null
  personPhoto: string | null
  quote: string
  category: string | null
  rating: number | null
  isPublished: boolean
  isFeatured: boolean
  createdAt: string
}

export default function TestimonialsListPage() {
  const params = useParams()
  const router = useRouter()
  const siteId = params.siteId as string
  const [items, setItems] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newName, setNewName] = useState("")
  const [newRole, setNewRole] = useState("")
  const [newQuote, setNewQuote] = useState("")
  const [view, setView] = useState<"list" | "grid">("list")
  const [cols, setCols] = useState(4)

  const fetchItems = useCallback(async () => {
    try {
      const res = await fetch(`/api/testimonials?siteId=${siteId}`)
      if (res.ok) {
        const data = await res.json()
        setItems(data)
      }
    } catch (error) {
      console.error("Failed to fetch testimonials:", error)
    } finally {
      setLoading(false)
    }
  }, [siteId])

  useEffect(() => {
    fetchItems()
  }, [fetchItems])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!newName.trim() || !newQuote.trim()) return
    setCreating(true)

    try {
      const res = await fetch("/api/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId,
          personName: newName,
          personRole: newRole || undefined,
          quote: newQuote,
        }),
      })

      if (res.ok) {
        const item = await res.json()
        toast.success("Testimonial created successfully")
        setDialogOpen(false)
        setNewName("")
        setNewRole("")
        setNewQuote("")
        router.push(`/sites/${siteId}/testimonials/${item.id}`)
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

  async function togglePublish(item: Testimonial) {
    try {
      const res = await fetch(`/api/testimonials/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !item.isPublished }),
      })
      if (res.ok) {
        toast.success(item.isPublished ? "Testimonial unpublished" : "Testimonial published")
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
          <h2 className="text-2xl font-bold tracking-tight">Testimonials</h2>
          <p className="text-muted-foreground">
            Manage your client testimonials
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setView("list")}
            className={`p-1.5 rounded-md transition-colors ${view === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
            title="Vue liste"><List className="h-4 w-4" /></button>
          <button onClick={() => setView("grid")}
            className={`p-1.5 rounded-md transition-colors ${view === "grid" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
            title="Vue grille"><LayoutGrid className="h-4 w-4" /></button>
          {view === "grid" && (
            <div className="flex items-center gap-2 ml-2">
              <input type="range" min={2} max={6} step={1} value={cols}
                onChange={(e) => setCols(Number(e.target.value))}
                className="w-16 accent-primary" />
              <span className="text-xs text-muted-foreground w-3">{cols}</span>
            </div>
          )}
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New testimonial
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleCreate}>
              <DialogHeader>
                <DialogTitle>Add a testimonial</DialogTitle>
                <DialogDescription>
                  Add a client testimonial.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="person-name">Nom de la personne</Label>
                  <Input
                    id="person-name"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="John Smith"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="person-role">Fonction (optional)</Label>
                  <Input
                    id="person-role"
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    placeholder="CEO, Acme Corp"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="quote">Testimonial</Label>
                  <Textarea
                    id="quote"
                    value={newQuote}
                    onChange={(e) => setNewQuote(e.target.value)}
                    placeholder="This service transformed our business..."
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
          <MessageSquareQuote className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No testimonials</h3>
          <p className="text-muted-foreground mb-4">
            Add your first client testimonial
          </p>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add a testimonial
          </Button>
        </div>
      ) : view === "list" ? (
          <div className="overflow-y-auto" style={{ maxHeight: "calc(100vh - 14rem)" }}>
            <table className="w-full">
              <thead className="sticky top-0 bg-background z-10">
                <tr className="border-b text-xs text-muted-foreground">
                  <th className="text-left py-3 px-4 font-medium">Personne</th>
                  <th className="text-left py-3 px-4 font-medium">Temoignage</th>
                  <th className="text-left py-3 px-4 font-medium">Note</th>
                  <th className="text-left py-3 px-4 font-medium">Statut</th>
                  <th className="text-right py-3 px-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}
                    className="border-b border-border/50 hover:bg-muted/50 transition-colors cursor-pointer"
                    onClick={() => router.push(`/sites/${siteId}/testimonials/${item.id}`)}>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {item.personPhoto ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.personPhoto} alt="" className="h-10 w-10 rounded-full object-cover" />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                            <MessageSquareQuote className="h-4 w-4 text-muted-foreground" />
                          </div>
                        )}
                        <div>
                          <span className="font-medium text-sm">{item.personName}</span>
                          {item.personRole && <p className="text-xs text-muted-foreground">{item.personRole}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-muted-foreground max-w-xs truncate">&ldquo;{item.quote}&rdquo;</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-0.5">
                        {item.rating ? Array.from({ length: item.rating }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        )) : <span className="text-muted-foreground text-sm">--</span>}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant="outline" className={item.isPublished ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 gap-1.5" : "bg-amber-500/10 text-amber-400 border-amber-500/20 gap-1.5"}>
                        <span className={`h-1.5 w-1.5 rounded-full ${item.isPublished ? "bg-emerald-400" : "bg-amber-400"}`} />
                        {item.isPublished ? "Published" : "Draft"}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); togglePublish(item) }}>
                        {item.isPublished ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-y-auto" style={{ maxHeight: "calc(100vh - 14rem)" }}>
            <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
              {items.map((item) => (
                <div
                  key={item.id}
                  className="group rounded-lg border overflow-hidden hover:shadow-md transition-shadow cursor-pointer p-5 space-y-3"
                  onClick={() => router.push(`/sites/${siteId}/testimonials/${item.id}`)}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      {item.personPhoto ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.personPhoto}
                          alt={item.personName}
                          className="h-12 w-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                          <MessageSquareQuote className="h-5 w-5 text-muted-foreground" />
                        </div>
                      )}
                      <div>
                        <h3 className="font-semibold text-sm">{item.personName}</h3>
                        {item.personRole && (
                          <p className="text-xs text-muted-foreground">{item.personRole}</p>
                        )}
                      </div>
                    </div>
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
                  </div>

                  {/* Quote */}
                  <p className="text-sm text-muted-foreground line-clamp-3">&ldquo;{item.quote}&rdquo;</p>

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1">
                      {item.rating && Array.from({ length: item.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      ))}
                      {item.category && (
                        <Badge variant="secondary" className="text-xs ml-2">
                          {item.category}
                        </Badge>
                      )}
                    </div>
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
              ))}
            </div>
          </div>
        )}
    </div>
  )
}
