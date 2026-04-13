"use client"

import { useMemo } from "react"
import { DetailPageProvider, type DetailPageContextValue } from "@/lib/detail-page-context"

interface DynamicItem {
  id: string
  title: string
  description?: string
  image?: string
  category?: string
  slug?: string
  icon?: string
  date?: string
  clientName?: string
  personRole?: string
}

interface QueryItemProviderProps {
  item: DynamicItem
  model: string
  children: React.ReactNode
}

/**
 * Wraps a single query loop item in a DetailPageProvider so child elements
 * can resolve their variable bindings (title, featured_image, excerpt, etc.)
 * as if they were on a detail page.
 */
export function QueryItemProvider({ item, model, children }: QueryItemProviderProps) {
  const contextValue = useMemo<DetailPageContextValue | null>(() => {
    if (model === "blog") {
      return {
        type: "blog",
        blogPost: {
          id: item.id,
          title: item.title,
          slug: item.slug || "",
          content: "",
          excerpt: item.description || null,
          featuredImage: item.image || null,
          author: null,
          category: item.category || null,
          tags: null,
          publishedAt: item.date || null,
          createdAt: item.date || "",
        },
      }
    }

    if (model === "portfolio") {
      return {
        type: "portfolio",
        portfolioProject: {
          id: item.id,
          title: item.title,
          slug: item.slug || "",
          clientName: item.clientName || null,
          shortDescription: item.description || null,
          description: item.description || "",
          category: item.category || null,
          tags: null,
          servicesUsed: null,
          featuredImage: item.image || null,
          bannerImage: item.image || null,
          images: null,
          videos: null,
          results: null,
          testimonialQuote: null,
          testimonialAuthor: null,
        },
      }
    }

    if (model === "services") {
      return {
        type: "service",
        service: {
          id: item.id,
          title: item.title,
          slug: item.slug || "",
          description: item.description || "",
          shortDescription: item.description || null,
          icon: item.icon || null,
          featuredImage: item.image || null,
          category: item.category || null,
          tags: null,
        },
      }
    }

    if (model === "testimonials") {
      return {
        type: "testimonial",
        testimonial: {
          id: item.id,
          personName: item.title,
          personRole: item.personRole || null,
          personPhoto: item.image || null,
          quote: item.description || "",
          category: item.category || null,
          tags: null,
          rating: null,
        },
      }
    }

    if (model === "faq") {
      return {
        type: "faq",
        faq: {
          id: item.id,
          question: item.title,
          answer: item.description || "",
          category: item.category || null,
          tags: null,
        },
      }
    }

    if (model === "media") {
      // Map media items as portfolio projects so featured_image resolves to the media URL
      return {
        type: "portfolio",
        portfolioProject: {
          id: item.id,
          title: item.title,
          slug: "",
          clientName: null,
          shortDescription: null,
          description: "",
          category: null,
          tags: null,
          servicesUsed: null,
          featuredImage: item.image || null,
          bannerImage: item.image || null,
          images: null,
          videos: null,
          results: null,
          testimonialQuote: null,
          testimonialAuthor: null,
        },
      }
    }

    return null
  }, [item, model])

  if (!contextValue) return <>{children}</>

  return (
    <DetailPageProvider value={contextValue}>
      {children}
    </DetailPageProvider>
  )
}
