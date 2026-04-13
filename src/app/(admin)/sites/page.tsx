"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Plus, Globe, FileText, Loader2, MoreHorizontal, Settings, Trash2, Pencil } from "lucide-react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

type Site = {
  id: string
  name: string
  slug: string
  status: string
  updatedAt: string
  _count: { pages: number; blogPosts: number }
}

export default function SitesPage() {
  const router = useRouter()
  const [sites, setSites] = useState<Site[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deletingSiteId, setDeletingSiteId] = useState<string | null>(null)

  const fetchSites = useCallback(async () => {
    try {
      const res = await fetch("/api/sites")
      if (res.ok) {
        const data = await res.json()
        setSites(data)
      }
    } catch (error) {
      console.error("Failed to fetch sites:", error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSites()
  }, [fetchSites])

  async function handleCreateSite(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setCreating(true)

    const formData = new FormData(e.currentTarget)
    const name = formData.get("name") as string
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")

    try {
      const res = await fetch("/api/sites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug }),
      })

      if (res.ok) {
        toast.success("Site created successfully")
        setDialogOpen(false)
        fetchSites()
      } else {
        const data = await res.json()
        toast.error(data.error || "Error creating site")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setCreating(false)
    }
  }

  async function handleDeleteSite(siteId: string, siteName: string) {
    if (!confirm(`Delete site "${siteName}"? This action is irreversible and will delete all pages, posts, and associated data.`))
      return
    setDeletingSiteId(siteId)
    try {
      const res = await fetch(`/api/sites/${siteId}`, { method: "DELETE" })
      if (res.ok) {
        toast.success("Site deleted")
        fetchSites()
      } else {
        const data = await res.json()
        toast.error(data.error || "Error deleting site")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setDeletingSiteId(null)
    }
  }

  const statusColors: Record<string, string> = {
    draft: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    published: "bg-green-500/10 text-green-500 border-green-500/20",
    maintenance: "bg-orange-500/10 text-orange-500 border-orange-500/20",
  }

  const statusLabels: Record<string, string> = {
    draft: "Draft",
    published: "Published",
    maintenance: "Maintenance",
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sites</h1>
          <p className="text-muted-foreground">
            Manage your websites and landing pages
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New site
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleCreateSite}>
              <DialogHeader>
                <DialogTitle>Create a new site</DialogTitle>
                <DialogDescription>
                  Give your site a name to start building it.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="site-name">Site name</Label>
                  <Input
                    id="site-name"
                    name="name"
                    placeholder="My Awesome Site"
                    required
                    minLength={2}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={creating}>
                  {creating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create site"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {sites.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center">
          <Globe className="h-12 w-12 text-muted-foreground mb-4" />
          <CardTitle className="mb-2">No sites created</CardTitle>
          <CardDescription className="mb-4">
            Create your first website to get started
          </CardDescription>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create my first site
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sites.map((site) => (
            <Card key={site.id} className="hover:bg-accent/50 transition-colors cursor-pointer h-full relative group">
              <Link href={`/sites/${site.id}/pages`} className="absolute inset-0 z-0" />
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{site.name}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={statusColors[site.status] || ""}
                    >
                      {statusLabels[site.status] || site.status}
                    </Badge>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 relative z-10 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => e.preventDefault()}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => router.push(`/sites/${site.id}/pages`)}>
                          <Pencil className="h-3.5 w-3.5 mr-2" />
                          Pages
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => router.push(`/sites/${site.id}/settings`)}>
                          <Settings className="h-3.5 w-3.5 mr-2" />
                          Settings
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => handleDeleteSite(site.id, site.name)}
                          disabled={deletingSiteId === site.id}
                          className="text-red-500 focus:text-red-500"
                        >
                          {deletingSiteId === site.id ? (
                            <Loader2 className="h-3.5 w-3.5 mr-2 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5 mr-2" />
                          )}
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                <CardDescription>/{site.slug}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <FileText className="h-3.5 w-3.5" />
                    {site._count.pages} pages
                  </div>
                  <div className="text-xs">
                    Updated{" "}
                    {new Date(site.updatedAt).toLocaleDateString("en-US")}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
