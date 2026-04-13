"use client"

import { createContext, useContext } from "react"

// ─────────────────────────────────────────────
// Detail Page Context
// Provides current blog post / portfolio project / service data
// to content slot elements inside V2 detail templates.
// ─────────────────────────────────────────────

export interface BlogPostData {
  id: string
  title: string
  slug: string
  content: string
  excerpt: string | null
  featuredImage: string | null
  author: string | null
  category: string | null
  tags: string | null
  publishedAt: string | null
  createdAt: string
}

export interface PortfolioProjectData {
  id: string
  title: string
  slug: string
  clientName: string | null
  shortDescription: string | null
  description: string
  category: string | null
  tags: string | null
  servicesUsed: string | null
  featuredImage: string | null
  bannerImage: string | null
  images: string | null
  videos: string | null
  results: string | null
  testimonialQuote: string | null
  testimonialAuthor: string | null
}

export interface ServiceData {
  id: string
  title: string
  slug: string
  description: string
  shortDescription: string | null
  icon: string | null
  featuredImage: string | null
  category: string | null
  tags: string | null
}

export interface TestimonialData {
  id: string
  personName: string
  personRole: string | null
  personPhoto: string | null
  quote: string
  category: string | null
  tags: string | null
  rating: number | null
}

export interface FaqData {
  id: string
  question: string
  answer: string
  category: string | null
  tags: string | null
}

export interface DetailPageContextValue {
  type: "blog" | "portfolio" | "service" | "testimonial" | "faq"
  blogPost?: BlogPostData
  portfolioProject?: PortfolioProjectData
  service?: ServiceData
  testimonial?: TestimonialData
  faq?: FaqData
}

const DetailPageContext = createContext<DetailPageContextValue | null>(null)

export function DetailPageProvider({
  value,
  children,
}: {
  value: DetailPageContextValue
  children: React.ReactNode
}) {
  return (
    <DetailPageContext.Provider value={value}>
      {children}
    </DetailPageContext.Provider>
  )
}

export function useDetailPage() {
  return useContext(DetailPageContext)
}
