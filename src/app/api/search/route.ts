import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// GET /api/search?q=xxx&siteId=xxx&scope=admin|public
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim()
  const scope = req.nextUrl.searchParams.get("scope") || "public"
  const siteId = req.nextUrl.searchParams.get("siteId")

  if (!q || q.length < 2) {
    return NextResponse.json({ pages: [], services: [], blog: [], portfolio: [], testimonials: [], faq: [], navigation: [] })
  }

  // Admin search requires authentication
  if (scope === "admin") {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Non autorise" }, { status: 401 })
    }

    if (!siteId) {
      return NextResponse.json({ pages: [], services: [], blog: [], portfolio: [], testimonials: [], faq: [], navigation: [] })
    }

    try {
      const [pages, services, blog, portfolio, testimonials, faq, navigation] = await Promise.all([
        prisma.page.findMany({
          where: {
            siteId,
            OR: [
              { title: { contains: q } },
              { slug: { contains: q } },
            ],
          },
          select: { id: true, title: true, slug: true, pageType: true, isPublished: true },
          take: 5,
          orderBy: { updatedAt: "desc" },
        }),
        prisma.service.findMany({
          where: {
            siteId,
            OR: [
              { title: { contains: q } },
              { slug: { contains: q } },
            ],
          },
          select: { id: true, title: true, slug: true, isPublished: true },
          take: 5,
          orderBy: { updatedAt: "desc" },
        }),
        prisma.blogPost.findMany({
          where: {
            siteId,
            OR: [
              { title: { contains: q } },
              { slug: { contains: q } },
            ],
          },
          select: { id: true, title: true, slug: true, isPublished: true },
          take: 5,
          orderBy: { updatedAt: "desc" },
        }),
        prisma.portfolioProject.findMany({
          where: {
            siteId,
            OR: [
              { title: { contains: q } },
              { slug: { contains: q } },
            ],
          },
          select: { id: true, title: true, slug: true, isPublished: true },
          take: 5,
          orderBy: { updatedAt: "desc" },
        }),
        prisma.testimonial.findMany({
          where: {
            siteId,
            OR: [
              { personName: { contains: q } },
              { personRole: { contains: q } },
              { quote: { contains: q } },
            ],
          },
          select: { id: true, personName: true, personRole: true, isPublished: true },
          take: 5,
          orderBy: { updatedAt: "desc" },
        }),
        prisma.faq.findMany({
          where: {
            siteId,
            OR: [
              { question: { contains: q } },
              { answer: { contains: q } },
            ],
          },
          select: { id: true, question: true, category: true, isPublished: true },
          take: 5,
          orderBy: { sortOrder: "asc" },
        }),
        prisma.navigation.findMany({
          where: {
            siteId,
            label: { contains: q },
          },
          select: { id: true, label: true, url: true },
          take: 5,
          orderBy: { sortOrder: "asc" },
        }),
      ])

      return NextResponse.json({ pages, services, blog, portfolio, testimonials, faq, navigation })
    } catch (err) {
      console.error("Admin search error:", err)
      return NextResponse.json({ pages: [], services: [], blog: [], portfolio: [], testimonials: [], faq: [], navigation: [] })
    }
  }

  // ---- Public search (original behavior) ----
  interface SearchResult {
    title: string
    slug: string
    type: "page" | "blog" | "portfolio" | "service"
    excerpt?: string
  }

  const results: SearchResult[] = []

  let resolvedSiteId: string | null = siteId || null

  if (!resolvedSiteId) {
    const referer = req.headers.get("referer") || ""
    const refUrl = referer ? new URL(referer) : null
    const pathParts = refUrl?.pathname.split("/").filter(Boolean) || []

    if (pathParts[0] === "sites" && pathParts[1]) {
      resolvedSiteId = pathParts[1]
    }
  }

  if (!resolvedSiteId) {
    const firstSite = await prisma.site.findFirst({ select: { id: true } })
    resolvedSiteId = firstSite?.id || null
  }

  if (!resolvedSiteId) {
    return NextResponse.json({ results: [] })
  }

  const publicScope = req.nextUrl.searchParams.get("scope") || "all"

  if (publicScope === "all" || publicScope === "pages") {
    const pages = await prisma.page.findMany({
      where: {
        siteId: resolvedSiteId,
        isPublished: true,
        title: { contains: q },
      },
      select: { title: true, slug: true },
      take: 10,
    })

    for (const page of pages) {
      results.push({ title: page.title, slug: page.slug, type: "page" })
    }
  }

  if (publicScope === "all" || publicScope === "blog") {
    const posts = await prisma.blogPost.findMany({
      where: {
        siteId: resolvedSiteId,
        isPublished: true,
        OR: [
          { title: { contains: q } },
          { excerpt: { contains: q } },
        ],
      },
      select: { title: true, slug: true, excerpt: true },
      take: 10,
    })

    for (const post of posts) {
      results.push({ title: post.title, slug: post.slug, type: "blog", excerpt: post.excerpt || undefined })
    }
  }

  if (publicScope === "all" || publicScope === "portfolio") {
    const projects = await prisma.portfolioProject.findMany({
      where: {
        siteId: resolvedSiteId,
        isPublished: true,
        OR: [
          { title: { contains: q } },
          { shortDescription: { contains: q } },
          { clientName: { contains: q } },
        ],
      },
      select: { title: true, slug: true, shortDescription: true, clientName: true },
      take: 10,
    })

    for (const project of projects) {
      results.push({
        title: project.title,
        slug: project.slug,
        type: "portfolio",
        excerpt: project.shortDescription || project.clientName || undefined,
      })
    }
  }

  if (publicScope === "all" || publicScope === "services") {
    const services = await prisma.service.findMany({
      where: {
        siteId: resolvedSiteId,
        isPublished: true,
        OR: [
          { title: { contains: q } },
          { shortDescription: { contains: q } },
        ],
      },
      select: { title: true, slug: true, shortDescription: true },
      take: 10,
    })

    for (const service of services) {
      results.push({
        title: service.title,
        slug: service.slug,
        type: "service",
        excerpt: service.shortDescription || undefined,
      })
    }
  }

  return NextResponse.json({ results })
}
