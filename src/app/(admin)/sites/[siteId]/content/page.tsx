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
import {
  Plus,
  Loader2,
  BookOpen,
  Briefcase,
  Wrench,
  MessageSquareQuote,
  HelpCircle,
  Eye,
  EyeOff,
  LayoutGrid,
  List,
  Star,
} from "lucide-react"
import { toast } from "sonner"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ContentTab = "blog" | "portfolio" | "services" | "testimonials" | "faq"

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

type Service = {
  id: string
  title: string
  slug: string
  shortDescription: string | null
  icon: string | null
  category: string | null
  featuredImage: string | null
  isPublished: boolean
  publishedAt: string | null
  createdAt: string
}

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

type FaqItem = {
  id: string
  question: string
  answer: string
  category: string | null
  isPublished: boolean
  sortOrder: number
  createdAt: string
}

// ---------------------------------------------------------------------------
// Tab configuration
// ---------------------------------------------------------------------------

const TABS: {
  key: ContentTab
  label: string
  icon: typeof BookOpen
  api: string
  newLabel: string
}[] = [
  { key: "blog", label: "Blog", icon: BookOpen, api: "/api/blog", newLabel: "Nouvel article" },
  { key: "portfolio", label: "Portfolio", icon: Briefcase, api: "/api/portfolio", newLabel: "New projet" },
  { key: "services", label: "Services", icon: Wrench, api: "/api/services", newLabel: "New service" },
  { key: "testimonials", label: "Testimonials", icon: MessageSquareQuote, api: "/api/testimonials", newLabel: "New testimonial" },
  { key: "faq", label: "FAQ", icon: HelpCircle, api: "/api/faq", newLabel: "New question" },
]

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function generateSlug(title: string) {
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

function StatusBadge({ published }: { published: boolean }) {
  return (
    <Badge
      variant="outline"
      className={
        published
          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 gap-1.5"
          : "bg-amber-500/10 text-amber-400 border-amber-500/20 gap-1.5"
      }
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${published ? "bg-emerald-400" : "bg-amber-400"}`}
      />
      {published ? "Published" : "Draft"}
    </Badge>
  )
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function ContentPage() {
  const params = useParams()
  const router = useRouter()
  const siteId = params.siteId as string

  // Active tab
  const [activeTab, setActiveTab] = useState<ContentTab>("blog")

  // View mode
  const [view, setView] = useState<"list" | "grid">("list")
  const [cols, setCols] = useState(4)

  // Data stores
  const [blog, setBlog] = useState<BlogPost[]>([])
  const [portfolio, setPortfolio] = useState<Project[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [faq, setFaq] = useState<FaqItem[]>([])

  // Counts for badges
  const counts: Record<ContentTab, number> = {
    blog: blog.length,
    portfolio: portfolio.length,
    services: services.length,
    testimonials: testimonials.length,
    faq: faq.length,
  }

  // Loading states
  const [loadingTabs, setLoadingTabs] = useState<Record<ContentTab, boolean>>({
    blog: true,
    portfolio: true,
    services: true,
    testimonials: true,
    faq: true,
  })

  // Dialog
  const [dialogOpen, setDialogOpen] = useState(false)
  const [creating, setCreating] = useState(false)

  // Dialog form fields
  const [newTitle, setNewTitle] = useState("")
  const [newClient, setNewClient] = useState("")
  const [newName, setNewName] = useState("")
  const [newRole, setNewRole] = useState("")
  const [newQuote, setNewQuote] = useState("")
  const [newQuestion, setNewQuestion] = useState("")
  const [newAnswer, setNewAnswer] = useState("")

  // -------------------------------------------------------------------------
  // Fetch functions
  // -------------------------------------------------------------------------

  const fetchBlog = useCallback(async () => {
    try {
      const res = await fetch(`/api/blog?siteId=${siteId}`)
      if (res.ok) setBlog(await res.json())
    } catch (e) {
      console.error("Failed to fetch blog:", e)
    } finally {
      setLoadingTabs((p) => ({ ...p, blog: false }))
    }
  }, [siteId])

  const fetchPortfolio = useCallback(async () => {
    try {
      const res = await fetch(`/api/portfolio?siteId=${siteId}`)
      if (res.ok) setPortfolio(await res.json())
    } catch (e) {
      console.error("Failed to fetch portfolio:", e)
    } finally {
      setLoadingTabs((p) => ({ ...p, portfolio: false }))
    }
  }, [siteId])

  const fetchServices = useCallback(async () => {
    try {
      const res = await fetch(`/api/services?siteId=${siteId}`)
      if (res.ok) setServices(await res.json())
    } catch (e) {
      console.error("Failed to fetch services:", e)
    } finally {
      setLoadingTabs((p) => ({ ...p, services: false }))
    }
  }, [siteId])

  const fetchTestimonials = useCallback(async () => {
    try {
      const res = await fetch(`/api/testimonials?siteId=${siteId}`)
      if (res.ok) setTestimonials(await res.json())
    } catch (e) {
      console.error("Failed to fetch testimonials:", e)
    } finally {
      setLoadingTabs((p) => ({ ...p, testimonials: false }))
    }
  }, [siteId])

  const fetchFaq = useCallback(async () => {
    try {
      const res = await fetch(`/api/faq?siteId=${siteId}`)
      if (res.ok) setFaq(await res.json())
    } catch (e) {
      console.error("Failed to fetch faq:", e)
    } finally {
      setLoadingTabs((p) => ({ ...p, faq: false }))
    }
  }, [siteId])

  // Fetch all on mount
  useEffect(() => {
    fetchBlog()
    fetchPortfolio()
    fetchServices()
    fetchTestimonials()
    fetchFaq()
  }, [fetchBlog, fetchPortfolio, fetchServices, fetchTestimonials, fetchFaq])

  // -------------------------------------------------------------------------
  // Toggle publish
  // -------------------------------------------------------------------------

  async function togglePublishBlog(post: BlogPost) {
    try {
      const res = await fetch(`/api/blog/${post.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !post.isPublished }),
      })
      if (res.ok) {
        toast.success(post.isPublished ? "Article depublie" : "Article publie")
        fetchBlog()
      } else toast.error("Error updating")
    } catch {
      toast.error("Connection error")
    }
  }

  async function togglePublishPortfolio(project: Project) {
    try {
      const res = await fetch(`/api/portfolio/${project.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !project.isPublished }),
      })
      if (res.ok) {
        toast.success(project.isPublished ? "Projet depublie" : "Projet publie")
        fetchPortfolio()
      } else toast.error("Error updating")
    } catch {
      toast.error("Connection error")
    }
  }

  async function togglePublishService(service: Service) {
    try {
      const res = await fetch(`/api/services/${service.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !service.isPublished }),
      })
      if (res.ok) {
        toast.success(service.isPublished ? "Service depublie" : "Service publie")
        fetchServices()
      } else toast.error("Error updating")
    } catch {
      toast.error("Connection error")
    }
  }

  async function togglePublishTestimonial(item: Testimonial) {
    try {
      const res = await fetch(`/api/testimonials/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !item.isPublished }),
      })
      if (res.ok) {
        toast.success(item.isPublished ? "Temoignage depublie" : "Temoignage publie")
        fetchTestimonials()
      } else toast.error("Error updating")
    } catch {
      toast.error("Connection error")
    }
  }

  async function togglePublishFaq(item: FaqItem) {
    try {
      const res = await fetch(`/api/faq/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !item.isPublished }),
      })
      if (res.ok) {
        toast.success(item.isPublished ? "FAQ unpublished" : "FAQ published")
        fetchFaq()
      } else toast.error("Error updating")
    } catch {
      toast.error("Connection error")
    }
  }

  // -------------------------------------------------------------------------
  // Create handlers
  // -------------------------------------------------------------------------

  function resetDialogFields() {
    setNewTitle("")
    setNewClient("")
    setNewName("")
    setNewRole("")
    setNewQuote("")
    setNewQuestion("")
    setNewAnswer("")
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setCreating(true)

    try {
      if (activeTab === "blog") {
        if (!newTitle.trim()) return
        const slug = generateSlug(newTitle)
        const res = await fetch("/api/blog", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ siteId, title: newTitle, slug, content: "" }),
        })
        if (res.ok) {
          const post = await res.json()
          toast.success("Article cree avec succes")
          setDialogOpen(false)
          resetDialogFields()
          fetchBlog()
          router.push(`/sites/${siteId}/blog/${post.id}/edit`)
          return
        }
        const data = await res.json()
        toast.error(data.error || "Error lors de la creation")
      } else if (activeTab === "portfolio") {
        if (!newTitle.trim()) return
        const slug = generateSlug(newTitle)
        const res = await fetch("/api/portfolio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ siteId, title: newTitle, slug, clientName: newClient || undefined, description: "" }),
        })
        if (res.ok) {
          const project = await res.json()
          toast.success("Projet cree avec succes")
          setDialogOpen(false)
          resetDialogFields()
          fetchPortfolio()
          router.push(`/sites/${siteId}/portfolio/${project.id}`)
          return
        }
        const data = await res.json()
        toast.error(data.error || "Error lors de la creation")
      } else if (activeTab === "services") {
        if (!newTitle.trim()) return
        const slug = generateSlug(newTitle)
        const res = await fetch("/api/services", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ siteId, title: newTitle, slug, description: "" }),
        })
        if (res.ok) {
          const service = await res.json()
          toast.success("Service cree avec succes")
          setDialogOpen(false)
          resetDialogFields()
          fetchServices()
          router.push(`/sites/${siteId}/services/${service.id}`)
          return
        }
        const data = await res.json()
        toast.error(data.error || "Error lors de la creation")
      } else if (activeTab === "testimonials") {
        if (!newName.trim() || !newQuote.trim()) return
        const res = await fetch("/api/testimonials", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ siteId, personName: newName, personRole: newRole || undefined, quote: newQuote }),
        })
        if (res.ok) {
          const item = await res.json()
          toast.success("Temoignage cree avec succes")
          setDialogOpen(false)
          resetDialogFields()
          fetchTestimonials()
          router.push(`/sites/${siteId}/testimonials/${item.id}`)
          return
        }
        const data = await res.json()
        toast.error(data.error || "Error lors de la creation")
      } else if (activeTab === "faq") {
        if (!newQuestion.trim() || !newAnswer.trim()) return
        const res = await fetch("/api/faq", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ siteId, question: newQuestion, answer: newAnswer }),
        })
        if (res.ok) {
          const item = await res.json()
          toast.success("Question FAQ creee avec succes")
          setDialogOpen(false)
          resetDialogFields()
          fetchFaq()
          router.push(`/sites/${siteId}/faq/${item.id}`)
          return
        }
        const data = await res.json()
        toast.error(data.error || "Error lors de la creation")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setCreating(false)
    }
  }

  // -------------------------------------------------------------------------
  // Dialog content per tab
  // -------------------------------------------------------------------------

  function renderDialogFields() {
    if (activeTab === "blog") {
      return (
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="content-title">Titre de l&apos;article</Label>
            <Input
              id="content-title"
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
      )
    }
    if (activeTab === "portfolio") {
      return (
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="content-title">Titre du projet</Label>
            <Input
              id="content-title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Refonte site e-commerce"
              required
              minLength={1}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="content-client">Client (optional)</Label>
            <Input
              id="content-client"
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
      )
    }
    if (activeTab === "services") {
      return (
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="content-title">Titre du service</Label>
            <Input
              id="content-title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Creation de sites web"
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
      )
    }
    if (activeTab === "testimonials") {
      return (
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="content-name">Nom de la personne</Label>
            <Input
              id="content-name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="John Smith"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="content-role">Fonction (optional)</Label>
            <Input
              id="content-role"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              placeholder="CEO, Acme Corp"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="content-quote">Temoignage</Label>
            <Textarea
              id="content-quote"
              value={newQuote}
              onChange={(e) => setNewQuote(e.target.value)}
              placeholder="This service transformed our business..."
              rows={3}
              required
            />
          </div>
        </div>
      )
    }
    // faq
    return (
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="content-question">Question</Label>
          <Input
            id="content-question"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="How does your service work?"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="content-answer">Reponse</Label>
          <Textarea
            id="content-answer"
            value={newAnswer}
            onChange={(e) => setNewAnswer(e.target.value)}
            placeholder="Notre service fonctionne en..."
            rows={3}
            required
          />
        </div>
      </div>
    )
  }

  function getDialogTitle() {
    switch (activeTab) {
      case "blog": return "Create a new post"
      case "portfolio": return "Create a new project"
      case "services": return "Create a new service"
      case "testimonials": return "Add a testimonial"
      case "faq": return "Add a FAQ question"
    }
  }

  function getDialogDescription() {
    switch (activeTab) {
      case "blog": return "Add un article a votre blog."
      case "portfolio": return "Add un projet a votre portfolio."
      case "services": return "Add un service a votre site."
      case "testimonials": return "Add a client testimonial."
      case "faq": return "Add une question et sa reponse."
    }
  }

  function getDialogSubmitLabel() {
    switch (activeTab) {
      case "blog": return "Create post"
      case "portfolio": return "Create project"
      case "services": return "Create service"
      case "testimonials": return "Add"
      case "faq": return "Add"
    }
  }

  // -------------------------------------------------------------------------
  // Render content per tab
  // -------------------------------------------------------------------------

  const currentTab = TABS.find((t) => t.key === activeTab)!
  const isLoading = loadingTabs[activeTab]

  function renderEmpty() {
    const Icon = currentTab.icon
    const messages: Record<ContentTab, { title: string; desc: string; btn: string }> = {
      blog: { title: "No posts", desc: "Create your first blog post", btn: "Create a post" },
      portfolio: { title: "No projects", desc: "Add your first project to the portfolio", btn: "Create a project" },
      services: { title: "No service", desc: "Add your first service", btn: "Create a service" },
      testimonials: { title: "No testimonials", desc: "Add your first client testimonial", btn: "Add a testimonial" },
      faq: { title: "No FAQ questions", desc: "Add your first FAQ question", btn: "Add a question" },
    }
    const msg = messages[activeTab]
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed rounded-lg">
        <Icon className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">{msg.title}</h3>
        <p className="text-muted-foreground mb-4">{msg.desc}</p>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          {msg.btn}
        </Button>
      </div>
    )
  }

  // -- Blog list/grid ---------------------------------------------------------

  function renderBlogList() {
    return (
      <div className="overflow-y-auto" style={{ maxHeight: "calc(100vh - 18rem)" }}>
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
            {blog.map((post) => (
              <tr
                key={post.id}
                className="border-b border-border/50 hover:bg-muted/50 transition-colors cursor-pointer"
                onClick={() => router.push(`/sites/${siteId}/blog/${post.id}/edit`)}
              >
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <BookOpen className="h-5 w-5 text-muted-foreground shrink-0" />
                    <span className="font-medium text-sm truncate">{post.title}</span>
                  </div>
                </td>
                <td className="py-3 px-4">
                  {post.category ? (
                    <Badge variant="secondary" className="text-xs">{post.category}</Badge>
                  ) : (
                    <span className="text-muted-foreground text-sm">&mdash;</span>
                  )}
                </td>
                <td className="py-3 px-4 text-sm text-muted-foreground">{post.author || "\u2014"}</td>
                <td className="py-3 px-4">
                  <StatusBadge published={post.isPublished} />
                </td>
                <td className="py-3 px-4 text-sm text-muted-foreground">
                  {new Date(post.publishedAt || post.createdAt).toLocaleDateString("fr-FR")}
                </td>
                <td className="py-3 px-4 text-right">
                  <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); togglePublishBlog(post) }}>
                    {post.isPublished ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  function renderBlogGrid() {
    return (
      <div className="overflow-y-auto" style={{ maxHeight: "calc(100vh - 18rem)" }}>
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {blog.map((post) => (
            <div
              key={post.id}
              className="group rounded-lg border overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => router.push(`/sites/${siteId}/blog/${post.id}/edit`)}
            >
              <div className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-sm truncate flex-1">{post.title}</h3>
                  <StatusBadge published={post.isPublished} />
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  {post.category && <Badge variant="secondary" className="text-xs">{post.category}</Badge>}
                  {post.author && <span>{post.author}</span>}
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-muted-foreground">
                    {new Date(post.publishedAt || post.createdAt).toLocaleDateString("fr-FR")}
                  </span>
                  <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); togglePublishBlog(post) }}
                    title={post.isPublished ? "Unpublish" : "Publish"}>
                    {post.isPublished ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // -- Portfolio list/grid ----------------------------------------------------

  function renderPortfolioList() {
    return (
      <div className="overflow-y-auto" style={{ maxHeight: "calc(100vh - 18rem)" }}>
        <table className="w-full">
          <thead className="sticky top-0 bg-background z-10">
            <tr className="border-b text-xs text-muted-foreground">
              <th className="text-left py-3 px-4 font-medium">Projet</th>
              <th className="text-left py-3 px-4 font-medium">Client</th>
              <th className="text-left py-3 px-4 font-medium">Categorie</th>
              <th className="text-left py-3 px-4 font-medium">Statut</th>
              <th className="text-left py-3 px-4 font-medium">Date</th>
              <th className="text-right py-3 px-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {portfolio.map((project) => (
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
                  ) : (
                    <span className="text-muted-foreground text-sm">&mdash;</span>
                  )}
                </td>
                <td className="py-3 px-4">
                  <StatusBadge published={project.isPublished} />
                </td>
                <td className="py-3 px-4 text-sm text-muted-foreground">
                  {new Date(project.createdAt).toLocaleDateString("fr-FR")}
                </td>
                <td className="py-3 px-4 text-right">
                  <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); togglePublishPortfolio(project) }}
                    title={project.isPublished ? "Unpublish" : "Publish"}>
                    {project.isPublished ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  function renderPortfolioGrid() {
    return (
      <div className="overflow-y-auto" style={{ maxHeight: "calc(100vh - 18rem)" }}>
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {portfolio.map((project) => (
            <div
              key={project.id}
              className="group rounded-lg border overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => router.push(`/sites/${siteId}/portfolio/${project.id}`)}
            >
              <div className="aspect-[4/3] bg-muted relative overflow-hidden">
                {project.featuredImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={project.featuredImage} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Briefcase className="h-8 w-8 text-muted-foreground" />
                  </div>
                )}
                <div className="absolute top-2 right-2">
                  <StatusBadge published={project.isPublished} />
                </div>
              </div>
              <div className="p-5 space-y-3">
                <h3 className="text-base font-semibold truncate">{project.title}</h3>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  {project.clientName && <span>{project.clientName}</span>}
                  {project.clientName && project.category && <span>·</span>}
                  {project.category && <Badge variant="secondary" className="text-xs">{project.category}</Badge>}
                </div>
                {project.shortDescription && (
                  <p className="text-sm text-muted-foreground line-clamp-2">{project.shortDescription}</p>
                )}
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-muted-foreground">
                    {new Date(project.createdAt).toLocaleDateString("fr-FR")}
                  </span>
                  <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); togglePublishPortfolio(project) }}
                    title={project.isPublished ? "Unpublish" : "Publish"}>
                    {project.isPublished ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // -- Services list/grid -----------------------------------------------------

  function renderServicesList() {
    return (
      <div className="overflow-y-auto" style={{ maxHeight: "calc(100vh - 18rem)" }}>
        <table className="w-full">
          <thead className="sticky top-0 bg-background z-10">
            <tr className="border-b text-xs text-muted-foreground">
              <th className="text-left py-3 px-4 font-medium">Service</th>
              <th className="text-left py-3 px-4 font-medium">Categorie</th>
              <th className="text-left py-3 px-4 font-medium">Statut</th>
              <th className="text-left py-3 px-4 font-medium">Date</th>
              <th className="text-right py-3 px-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {services.map((service) => (
              <tr
                key={service.id}
                className="border-b border-border/50 hover:bg-muted/50 transition-colors cursor-pointer"
                onClick={() => router.push(`/sites/${siteId}/services/${service.id}`)}
              >
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded bg-muted overflow-hidden shrink-0 flex items-center justify-center">
                      {service.featuredImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={service.featuredImage} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <Wrench className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                    <div>
                      <span className="font-medium text-sm">{service.title}</span>
                      {service.shortDescription && (
                        <p className="text-xs text-muted-foreground truncate max-w-xs">{service.shortDescription}</p>
                      )}
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4">
                  {service.category ? (
                    <Badge variant="secondary" className="text-xs">{service.category}</Badge>
                  ) : (
                    <span className="text-muted-foreground text-sm">&mdash;</span>
                  )}
                </td>
                <td className="py-3 px-4">
                  <StatusBadge published={service.isPublished} />
                </td>
                <td className="py-3 px-4 text-sm text-muted-foreground">
                  {new Date(service.createdAt).toLocaleDateString("fr-FR")}
                </td>
                <td className="py-3 px-4 text-right">
                  <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); togglePublishService(service) }}>
                    {service.isPublished ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  function renderServicesGrid() {
    return (
      <div className="overflow-y-auto" style={{ maxHeight: "calc(100vh - 18rem)" }}>
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {services.map((service) => (
            <div
              key={service.id}
              className="group rounded-lg border overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => router.push(`/sites/${siteId}/services/${service.id}`)}
            >
              <div className="aspect-[4/3] bg-muted relative overflow-hidden">
                {service.featuredImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={service.featuredImage} alt={service.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Wrench className="h-8 w-8 text-muted-foreground" />
                  </div>
                )}
                <div className="absolute top-2 right-2">
                  <StatusBadge published={service.isPublished} />
                </div>
              </div>
              <div className="p-5 space-y-3">
                <h3 className="text-base font-semibold truncate">{service.title}</h3>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  {service.category && <Badge variant="secondary" className="text-xs">{service.category}</Badge>}
                </div>
                {service.shortDescription && (
                  <p className="text-sm text-muted-foreground line-clamp-2">{service.shortDescription}</p>
                )}
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-muted-foreground">
                    {new Date(service.createdAt).toLocaleDateString("fr-FR")}
                  </span>
                  <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); togglePublishService(service) }}
                    title={service.isPublished ? "Unpublish" : "Publish"}>
                    {service.isPublished ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // -- Testimonials list/grid -------------------------------------------------

  function renderTestimonialsList() {
    return (
      <div className="overflow-y-auto" style={{ maxHeight: "calc(100vh - 18rem)" }}>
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
            {testimonials.map((item) => (
              <tr
                key={item.id}
                className="border-b border-border/50 hover:bg-muted/50 transition-colors cursor-pointer"
                onClick={() => router.push(`/sites/${siteId}/testimonials/${item.id}`)}
              >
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
                <td className="py-3 px-4 text-sm text-muted-foreground max-w-xs truncate">
                  &ldquo;{item.quote}&rdquo;
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-0.5">
                    {item.rating ? (
                      Array.from({ length: item.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      ))
                    ) : (
                      <span className="text-muted-foreground text-sm">--</span>
                    )}
                  </div>
                </td>
                <td className="py-3 px-4">
                  <StatusBadge published={item.isPublished} />
                </td>
                <td className="py-3 px-4 text-right">
                  <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); togglePublishTestimonial(item) }}>
                    {item.isPublished ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  function renderTestimonialsGrid() {
    return (
      <div className="overflow-y-auto" style={{ maxHeight: "calc(100vh - 18rem)" }}>
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {testimonials.map((item) => (
            <div
              key={item.id}
              className="group rounded-lg border overflow-hidden hover:shadow-md transition-shadow cursor-pointer p-5 space-y-3"
              onClick={() => router.push(`/sites/${siteId}/testimonials/${item.id}`)}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  {item.personPhoto ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.personPhoto} alt={item.personName} className="h-12 w-12 rounded-full object-cover" />
                  ) : (
                    <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                      <MessageSquareQuote className="h-5 w-5 text-muted-foreground" />
                    </div>
                  )}
                  <div>
                    <h3 className="font-semibold text-sm">{item.personName}</h3>
                    {item.personRole && <p className="text-xs text-muted-foreground">{item.personRole}</p>}
                  </div>
                </div>
                <StatusBadge published={item.isPublished} />
              </div>
              <p className="text-sm text-muted-foreground line-clamp-3">&ldquo;{item.quote}&rdquo;</p>
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1">
                  {item.rating && Array.from({ length: item.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                  {item.category && <Badge variant="secondary" className="text-xs ml-2">{item.category}</Badge>}
                </div>
                <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); togglePublishTestimonial(item) }}
                  title={item.isPublished ? "Unpublish" : "Publish"}>
                  {item.isPublished ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // -- FAQ list (no grid for FAQ, same card-based layout) ---------------------

  function renderFaqList() {
    return (
      <div className="overflow-y-auto space-y-3" style={{ maxHeight: "calc(100vh - 18rem)" }}>
        {faq.map((item) => (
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
                <p className="text-sm text-muted-foreground line-clamp-2 ml-8">{item.answer}</p>
                <div className="flex items-center gap-3 mt-2 ml-8">
                  {item.category && <Badge variant="secondary" className="text-xs">{item.category}</Badge>}
                  <span className="text-xs text-muted-foreground">
                    {new Date(item.createdAt).toLocaleDateString("fr-FR")}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <StatusBadge published={item.isPublished} />
                <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); togglePublishFaq(item) }}
                  title={item.isPublished ? "Unpublish" : "Publish"}>
                  {item.isPublished ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  // -------------------------------------------------------------------------
  // Render active tab content
  // -------------------------------------------------------------------------

  function renderTabContent() {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )
    }

    const isEmpty =
      (activeTab === "blog" && blog.length === 0) ||
      (activeTab === "portfolio" && portfolio.length === 0) ||
      (activeTab === "services" && services.length === 0) ||
      (activeTab === "testimonials" && testimonials.length === 0) ||
      (activeTab === "faq" && faq.length === 0)

    if (isEmpty) return renderEmpty()

    switch (activeTab) {
      case "blog":
        return view === "list" ? renderBlogList() : renderBlogGrid()
      case "portfolio":
        return view === "list" ? renderPortfolioList() : renderPortfolioGrid()
      case "services":
        return view === "list" ? renderServicesList() : renderServicesGrid()
      case "testimonials":
        return view === "list" ? renderTestimonialsList() : renderTestimonialsGrid()
      case "faq":
        return renderFaqList()
    }
  }

  // -------------------------------------------------------------------------
  // Main render
  // -------------------------------------------------------------------------

  const showViewToggle = activeTab !== "faq"

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Contenu</h2>
          <p className="text-muted-foreground">
            Gerez tout le contenu de votre site
          </p>
        </div>
        <div className="flex items-center gap-2">
          {showViewToggle && (
            <>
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
                  <input
                    type="range"
                    min={2}
                    max={6}
                    step={1}
                    value={cols}
                    onChange={(e) => setCols(Number(e.target.value))}
                    className="w-16 accent-primary"
                  />
                  <span className="text-xs text-muted-foreground w-3">{cols}</span>
                </div>
              )}
            </>
          )}
          <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetDialogFields() }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                {TABS.find((t) => t.key === activeTab)!.newLabel}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <form onSubmit={handleCreate}>
                <DialogHeader>
                  <DialogTitle>{getDialogTitle()}</DialogTitle>
                  <DialogDescription>{getDialogDescription()}</DialogDescription>
                </DialogHeader>
                {renderDialogFields()}
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Annuler
                  </Button>
                  <Button type="submit" disabled={creating}>
                    {creating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creation...
                      </>
                    ) : (
                      getDialogSubmitLabel()
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-1.5 border-b border-border/40 pb-2 overflow-x-auto scrollbar-hide">
        {TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.key
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors shrink-0 whitworkspace-nowrap ${
                isActive
                  ? "bg-foreground text-background font-medium"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
              <span
                className={`ml-1 text-xs px-1.5 py-0.5 rounded-full ${
                  isActive
                    ? "bg-background/20 text-background"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {counts[tab.key]}
              </span>
            </button>
          )
        })}
      </div>

      {/* Content */}
      {renderTabContent()}
    </div>
  )
}
