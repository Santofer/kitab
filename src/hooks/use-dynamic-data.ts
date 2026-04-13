"use client"

import { useState, useEffect } from "react"
import { useEditorStore } from "@/stores/editor-store"
import type { DataSource } from "@/types/editor-nodes"

interface DynamicItem {
  id: string
  title: string
  description?: string
  image?: string
  category?: string
  slug?: string
  icon?: string
  date?: string
  featured?: boolean
  clientName?: string
  personRole?: string
  /** Raw data map for custom collection items */
  data?: Record<string, unknown>
}

interface UseDynamicDataResult {
  data: DynamicItem[]
  loading: boolean
  error: string | null
  isDynamic: boolean
}

const PLACEHOLDER_DATA: Record<string, DynamicItem[]> = {
  blog: [
    { id: "ph-1", title: "Blog Post Title", description: "A sample blog post excerpt...", image: "", category: "General", slug: "blog-post", date: "2026-02-24" },
    { id: "ph-2", title: "Another Article", description: "More content here...", image: "", category: "Tech", slug: "article-2", date: "2026-02-20" },
    { id: "ph-3", title: "Third Blog Post", description: "Even more content...", image: "", category: "Design", slug: "post-3", date: "2026-02-15" },
  ],
  portfolio: [
    { id: "ph-1", title: "Project Alpha", description: "A web design project", image: "", category: "Web", slug: "alpha", clientName: "Acme Corp" },
    { id: "ph-2", title: "Project Beta", description: "A branding project", image: "", category: "Branding", slug: "beta", clientName: "TechStart" },
    { id: "ph-3", title: "Project Gamma", description: "An app design project", image: "", category: "App", slug: "gamma", clientName: "DesignCo" },
  ],
  services: [
    { id: "ph-1", title: "Web Design", description: "Custom website design", icon: "palette", slug: "web-design" },
    { id: "ph-2", title: "SEO", description: "Search engine optimization", icon: "search", slug: "seo" },
    { id: "ph-3", title: "Development", description: "Full-stack development", icon: "code", slug: "dev" },
  ],
  media: [
    { id: "ph-m1", title: "image-1.jpg", image: "/placeholder.svg", slug: "" },
    { id: "ph-m2", title: "image-2.jpg", image: "/placeholder.svg", slug: "" },
    { id: "ph-m3", title: "image-3.jpg", image: "/placeholder.svg", slug: "" },
  ],
  testimonials: [
    { id: "ph-t1", title: "John Smith", description: "This service transformed our business.", image: "", category: "Client", personRole: "CEO, Acme Corp" },
    { id: "ph-t2", title: "Marie Martin", description: "Un travail exceptionnel et un suivi impeccable.", image: "", category: "Partenaire", personRole: "Directrice Marketing, TechStart" },
    { id: "ph-t3", title: "Ahmed Benali", description: "Results beyond our expectations.", image: "", category: "Client", personRole: "Founder, DesignCo" },
  ],
  faq: [
    { id: "ph-f1", title: "How does your service work?", description: "Our service works in three simple steps: sign up, configure, and launch." },
    { id: "ph-f2", title: "What are your pricing plans?", description: "We offer different plans adapted to the size of your business." },
    { id: "ph-f3", title: "Do you offer technical support?", description: "Yes, our support team is available 24/7 via chat, email, and phone." },
  ],
}

/**
 * Hook to fetch dynamic data for components.
 * In the editor, returns placeholder data with a "Dynamic" indicator.
 * On the public site, fetches real data from the API.
 * Supports both built-in models and custom collections (via collectionId).
 */
export function useDynamicData(dataSource?: DataSource): UseDynamicDataResult {
  const siteId = useEditorStore((s) => s.siteId)
  const isEditor = typeof window !== "undefined" && window.location.pathname.includes("/editor/")

  const [data, setData] = useState<DynamicItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isDynamic = dataSource?.type === "dynamic"
  const model = dataSource?.model
  const collectionId = dataSource?.collectionId
  const limit = dataSource?.limit || 6
  const sortBy = dataSource?.sortBy || "newest"
  const category = dataSource?.category
  const featuredOnly = dataSource?.featuredOnly
  const folder = dataSource?.folder

  useEffect(() => {
    if (!isDynamic || (!model && !collectionId)) {
      setData([])
      return
    }

    // In editor: show placeholder data
    if (isEditor) {
      if (collectionId) {
        // Custom collection placeholder
        const placeholders: DynamicItem[] = [
          { id: "ph-c1", title: "Custom Item 1", description: "Custom collection item", data: {} },
          { id: "ph-c2", title: "Custom Item 2", description: "Custom collection item", data: {} },
          { id: "ph-c3", title: "Custom Item 3", description: "Custom collection item", data: {} },
        ]
        setData(placeholders.slice(0, limit))
      } else if (model) {
        const placeholders = PLACEHOLDER_DATA[model] || []
        setData(placeholders.slice(0, limit))
      }
      return
    }

    // On public site: fetch real data
    if (!siteId) return

    setLoading(true)
    setError(null)

    // Custom collection fetch
    if (collectionId) {
      const params = new URLSearchParams()
      if (limit) params.set("limit", String(limit))

      fetch(`/api/collections/${collectionId}/items?${params.toString()}`)
        .then((r) => {
          if (!r.ok) throw new Error("Fetch failed")
          return r.json()
        })
        .then((items: { id: string; data: Record<string, unknown>; slug?: string; isPublished?: boolean }[]) => {
          // Filter to published only on public site
          const published = items.filter((item) => item.isPublished !== false)
          const mapped: DynamicItem[] = published.map((item) => {
            const d = item.data || {}
            // Try to find common field names
            const title = String(d.title || d.name || d.label || Object.values(d)[0] || "")
            const description = String(d.description || d.content || d.text || d.bio || "")
            const image = String(d.image || d.photo || d.featuredImage || d.thumbnail || d.avatar || "")
            return {
              id: item.id,
              title,
              description,
              image,
              slug: item.slug || "",
              data: d,
            }
          })
          setData(mapped.slice(0, limit))
        })
        .catch((err) => {
          setError(err.message)
          setData([])
        })
        .finally(() => setLoading(false))
      return
    }

    // Built-in model fetch
    const params = new URLSearchParams({ siteId })
    if (limit) params.set("limit", String(limit))
    if (category) params.set("category", category)
    if (featuredOnly) params.set("featured", "true")
    if (sortBy) params.set("sort", sortBy)

    let endpoint = ""
    if (model === "blog") endpoint = `/api/blog/public?${params.toString()}`
    else if (model === "portfolio") endpoint = `/api/portfolio/public?${params.toString()}`
    else if (model === "services") endpoint = `/api/services/public?${params.toString()}`
    else if (model === "testimonials") endpoint = `/api/testimonials/public?${params.toString()}`
    else if (model === "faq") endpoint = `/api/faq/public?${params.toString()}`
    else if (model === "media") {
      const mediaParams = new URLSearchParams({ siteId })
      if (limit) mediaParams.set("limit", String(limit))
      if (folder) mediaParams.set("folder", folder)
      endpoint = `/api/media/public?${mediaParams.toString()}`
    }

    if (!endpoint) {
      setData([])
      setLoading(false)
      return
    }

    fetch(endpoint)
      .then((r) => {
        if (!r.ok) throw new Error("Fetch failed")
        return r.json()
      })
      .then((raw) => {
        let items: DynamicItem[]
        if (model === "media") {
          // Media API returns { files: [...], total }
          const files = (raw.files || []) as Record<string, unknown>[]
          items = files.map((f) => ({
            id: f.id as string,
            title: (f.filename as string) || "",
            image: (f.url as string) || "",
            slug: "",
          }))
        } else {
          // Unwrap model-specific response keys
          let arr: Record<string, unknown>[]
          if (model === "blog") arr = raw.posts || []
          else if (model === "portfolio") arr = raw.projects || []
          else if (model === "services") arr = raw.services || (Array.isArray(raw) ? raw : [])
          else if (model === "testimonials") arr = Array.isArray(raw) ? raw : (raw.testimonials || [])
          else if (model === "faq") arr = Array.isArray(raw) ? raw : (raw.items || raw.faq || [])
          else arr = Array.isArray(raw) ? raw : []

          items = arr.map((item) => ({
            id: item.id as string,
            title: (item.title as string) || (item.name as string) || (item.personName as string) || (item.question as string) || "",
            description: (item.excerpt as string) || (item.description as string) || (item.shortDescription as string) || (item.quote as string) || (item.answer as string) || "",
            image: (item.coverImage as string) || (item.image as string) || (item.featuredImage as string) || (item.personPhoto as string) || "",
            category: (item.category as string) || "",
            slug: (item.slug as string) || "",
            icon: (item.icon as string) || "",
            date: (item.publishedAt as string) || (item.createdAt as string) || "",
            featured: !!item.isFeatured,
            clientName: (item.clientName as string) || "",
            personRole: (item.personRole as string) || "",
          }))
        }
        setData(items.slice(0, limit))
      })
      .catch((err) => {
        setError(err.message)
        setData([])
      })
      .finally(() => setLoading(false))
  }, [isDynamic, model, collectionId, limit, sortBy, category, featuredOnly, folder, siteId, isEditor])

  return { data, loading, error, isDynamic }
}
