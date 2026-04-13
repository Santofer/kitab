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
import { Plus, Loader2, Briefcase, Eye, EyeOff, LayoutGrid, List } from "lucide-react"
import { toast } from "sonner"

type Project = {
  id: string
  title: string
  slug: string
  clientName: string | null
  shortDescription: string | null
  category: string | null
  featuredImage: string | null
  isPublished: boolean
  publishedAt: string | null
  createdAt: string
}

export default function PortfolioListPage() {
  const params = useParams()
  const router = useRouter()
  const siteId = params.siteId as string
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newTitle, setNewTitle] = useState("")
  const [newClient, setNewClient] = useState("")
  const [view, setView] = useState<"list"|"grid">("list")
  const [cols, setCols] = useState(4)

  const fetchProjects = useCallback(async () => {
    try {
      const res = await fetch(`/api/portfolio?siteId=${siteId}`)
      if (res.ok) {
        const data = await res.json()
        setProjects(data)
      }
    } catch (error) {
      console.error("Failed to fetch projects:", error)
    } finally {
      setLoading(false)
    }
  }, [siteId])

  useEffect(() => {
    fetchProjects()
  }, [fetchProjects])

  function generateSlug(title: string) {
    return title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
  }

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault()
    if (!newTitle.trim()) return
    setCreating(true)

    const slug = generateSlug(newTitle)

    try {
      const res = await fetch("/api/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId,
          title: newTitle,
          slug,
          clientName: newClient || undefined,
          description: "",
        }),
      })

      if (res.ok) {
        const project = await res.json()
        toast.success("Projet created successfully")
        setDialogOpen(false)
        setNewTitle("")
        setNewClient("")
        router.push(`/sites/${siteId}/portfolio/${project.id}`)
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

  async function togglePublish(project: Project) {
    try {
      const res = await fetch(`/api/portfolio/${project.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !project.isPublished }),
      })
      if (res.ok) {
        toast.success(
          project.isPublished ? "Projet unpublished" : "Projet published"
        )
        fetchProjects()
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
          <h2 className="text-2xl font-bold tracking-tight">Portfolio</h2>
          <p className="text-muted-foreground">
            Manage your portfolio projects
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView("list")}
            className={`p-1.5 rounded-md transition-colors ${view === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
            title="Vue liste"
          >
            <List className="h-4 w-4" />
          </button>
          <button
            onClick={() => setView("grid")}
            className={`p-1.5 rounded-md transition-colors ${view === "grid" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
            title="Vue grille"
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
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
              New projet
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleCreateProject}>
              <DialogHeader>
                <DialogTitle>Create un nouveau projet</DialogTitle>
                <DialogDescription>
                  Add a project to your portfolio.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="project-title">Titre du projet</Label>
                  <Input
                    id="project-title"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Refonte site e-commerce"
                    required
                    minLength={1}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="project-client">Client (optional)</Label>
                  <Input
                    id="project-client"
                    value={newClient}
                    onChange={(e) => setNewClient(e.target.value)}
                    placeholder="Nom du client"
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
                    "Create le projet"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed rounded-lg">
          <Briefcase className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No projet</h3>
          <p className="text-muted-foreground mb-4">
            Add your first project to the portfolio
          </p>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create un projet
          </Button>
        </div>
      ) : view === "list" ? (
          <div className="overflow-y-auto" style={{ maxHeight: "calc(100vh - 14rem)" }}>
            <table className="w-full">
              <thead className="sticky top-0 bg-background z-10">
                <tr className="border-b text-xs text-muted-foreground">
                  <th className="text-left py-3 px-4 font-medium">Projet</th>
                  <th className="text-left py-3 px-4 font-medium">Client</th>
                  <th className="text-left py-3 px-4 font-medium">Category</th>
                  <th className="text-left py-3 px-4 font-medium">Statut</th>
                  <th className="text-left py-3 px-4 font-medium">Date</th>
                  <th className="text-right py-3 px-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((project) => (
                  <tr
                    key={project.id}
                    className="border-b border-border/50 hover:bg-muted/50 transition-colors cursor-pointer"
                    onClick={() => router.push(`/sites/${siteId}/portfolio/${project.id}`)}
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-16 rounded bg-muted overflow-hidden shrink-0">
                          {project.featuredImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={project.featuredImage} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center">
                              <Briefcase className="h-5 w-5 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <span className="font-medium text-sm truncate">{project.title}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">{project.clientName || "\u2014"}</td>
                    <td className="py-3 px-4">
                      {project.category ? (
                        <Badge variant="secondary" className="text-xs">{project.category}</Badge>
                      ) : <span className="text-muted-foreground text-sm">{"\u2014"}</span>}
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant="outline" className={project.isPublished ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 gap-1.5" : "bg-amber-500/10 text-amber-400 border-amber-500/20 gap-1.5"}>
                        <span className={`h-1.5 w-1.5 rounded-full ${project.isPublished ? "bg-emerald-400" : "bg-amber-400"}`} />
                        {project.isPublished ? "Published" : "Draft"}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">
                      {new Date(project.createdAt).toLocaleDateString("fr-FR")}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); togglePublish(project) }}
                        title={project.isPublished ? "Unpublish" : "Publish"}>
                        {project.isPublished ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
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
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="group rounded-lg border overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() =>
                    router.push(`/sites/${siteId}/portfolio/${project.id}`)
                  }
                >
                  {/* Image */}
                  <div className="aspect-[4/3] bg-muted relative overflow-hidden">
                    {project.featuredImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={project.featuredImage}
                        alt={project.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Briefcase className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                    <div className="absolute top-2 right-2">
                      <Badge
                        variant="outline"
                        className={
                          project.isPublished
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 gap-1.5"
                            : "bg-amber-500/10 text-amber-400 border-amber-500/20 gap-1.5"
                        }
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${project.isPublished ? "bg-emerald-400" : "bg-amber-400"}`} />
                        {project.isPublished ? "Published" : "Draft"}
                      </Badge>
                    </div>
                  </div>
                  {/* Content */}
                  <div className="p-5 space-y-3">
                    <h3 className="text-base font-semibold truncate">{project.title}</h3>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      {project.clientName && (
                        <span>{project.clientName}</span>
                      )}
                      {project.clientName && project.category && (
                        <span>·</span>
                      )}
                      {project.category && (
                        <Badge variant="secondary" className="text-xs">
                          {project.category}
                        </Badge>
                      )}
                    </div>
                    {project.shortDescription && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {project.shortDescription}
                      </p>
                    )}
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs text-muted-foreground">
                        {new Date(project.createdAt).toLocaleDateString("fr-FR")}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          togglePublish(project)
                        }}
                        title={project.isPublished ? "Unpublish" : "Publish"}
                      >
                        {project.isPublished ? (
                          <EyeOff className="h-5 w-5" />
                        ) : (
                          <Eye className="h-5 w-5" />
                        )}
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
