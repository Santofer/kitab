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
import { Label } from "@/components/ui/label"
import { Plus, Loader2, BookOpen, Eye, EyeOff, LayoutGrid, List } from "lucide-react"
import { toast } from "sonner"

type BlogPost = {
  id: string
  title: string
  slug: string
  category: string | null
  author: string | null
  isPublished: boolean
  publishedAt: string | null
  createdAt: string
  updatedAt: string
}

export default function BlogListPage() {
  const params = useParams()
  const router = useRouter()
  const siteId = params.siteId as string
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newTitle, setNewTitle] = useState("")
  const [view, setView] = useState<"list" | "grid">("list")
  const [cols, setCols] = useState(4)

  const fetchPosts = useCallback(async () => {
    try {
      const res = await fetch(`/api/blog?siteId=${siteId}`)
      if (res.ok) {
        const data = await res.json()
        setPosts(data)
      }
    } catch (error) {
      console.error("Failed to fetch posts:", error)
    } finally {
      setLoading(false)
    }
  }, [siteId])

  useEffect(() => {
    fetchPosts()
  }, [fetchPosts])

  function generateSlug(title: string) {
    return title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
  }

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault()
    if (!newTitle.trim()) return
    setCreating(true)

    const slug = generateSlug(newTitle)

    try {
      const res = await fetch("/api/blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId,
          title: newTitle,
          slug,
          content: "",
        }),
      })

      if (res.ok) {
        const post = await res.json()
        toast.success("Article created successfully")
        setDialogOpen(false)
        setNewTitle("")
        fetchPosts()
        router.push(`/sites/${siteId}/blog/${post.id}/edit`)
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

  async function togglePublish(post: BlogPost) {
    try {
      const res = await fetch(`/api/blog/${post.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !post.isPublished }),
      })
      if (res.ok) {
        toast.success(
          post.isPublished ? "Article unpublished" : "Article published"
        )
        fetchPosts()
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
          <h2 className="text-2xl font-bold tracking-tight">Blog</h2>
          <p className="text-muted-foreground">
            Manage the articles de votre blog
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
              Nouvel article
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleCreatePost}>
              <DialogHeader>
                <DialogTitle>Create un nouvel article</DialogTitle>
                <DialogDescription>
                  Add an article to your blog.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="post-title">Titre de l&apos;article</Label>
                  <Input
                    id="post-title"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Mon premier article"
                    required
                    minLength={1}
                  />
                </div>
                {newTitle && (
                  <p className="text-sm text-muted-foreground">
                    Slug : <code>{generateSlug(newTitle)}</code>
                  </p>
                )}
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                >
                  Annuler
                </Button>
                <Button type="submit" disabled={creating}>
                  {creating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create l'article"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed rounded-lg">
          <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No article</h3>
          <p className="text-muted-foreground mb-4">
            Create votre premier article de blog
          </p>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create un article
          </Button>
        </div>
      ) : view === "list" ? (
        <div className="overflow-y-auto" style={{ maxHeight: "calc(100vh - 14rem)" }}>
          <table className="w-full">
            <thead className="sticky top-0 bg-background z-10">
              <tr className="border-b text-xs text-muted-foreground">
                <th className="text-left py-3 px-4 font-medium">Article</th>
                <th className="text-left py-3 px-4 font-medium">Categorie</th>
                <th className="text-left py-3 px-4 font-medium">Auteur</th>
                <th className="text-left py-3 px-4 font-medium">Statut</th>
                <th className="text-left py-3 px-4 font-medium">Date</th>
                <th className="text-right py-3 px-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id}
                  className="border-b border-border/50 hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => router.push(`/sites/${siteId}/blog/${post.id}/edit`)}>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <BookOpen className="h-5 w-5 text-muted-foreground shrink-0" />
                      <span className="font-medium text-sm truncate">{post.title}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    {post.category ? <Badge variant="secondary" className="text-xs">{post.category}</Badge> : <span className="text-muted-foreground text-sm">&mdash;</span>}
                  </td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">{post.author || "\u2014"}</td>
                  <td className="py-3 px-4">
                    <Badge variant="outline" className={post.isPublished ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 gap-1.5" : "bg-amber-500/10 text-amber-400 border-amber-500/20 gap-1.5"}>
                      <span className={`h-1.5 w-1.5 rounded-full ${post.isPublished ? "bg-emerald-400" : "bg-amber-400"}`} />
                      {post.isPublished ? "Published" : "Draft"}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">
                    {new Date(post.publishedAt || post.createdAt).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); togglePublish(post) }}>
                      {post.isPublished ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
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
            {posts.map((post) => (
              <div
                key={post.id}
                className="group rounded-lg border overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => router.push(`/sites/${siteId}/blog/${post.id}/edit`)}
              >
                <div className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-sm truncate flex-1">{post.title}</h3>
                    <Badge
                      variant="outline"
                      className={
                        post.isPublished
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 gap-1.5 shrink-0"
                          : "bg-amber-500/10 text-amber-400 border-amber-500/20 gap-1.5 shrink-0"
                      }
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${post.isPublished ? "bg-emerald-400" : "bg-amber-400"}`} />
                      {post.isPublished ? "Published" : "Draft"}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    {post.category && (
                      <Badge variant="secondary" className="text-xs">{post.category}</Badge>
                    )}
                    {post.author && <span>{post.author}</span>}
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-muted-foreground">
                      {new Date(post.publishedAt || post.createdAt).toLocaleDateString("fr-FR")}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        togglePublish(post)
                      }}
                      title={post.isPublished ? "Unpublish" : "Publish"}
                    >
                      {post.isPublished ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
