import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { checkRateLimit, getClientIP, rateLimitResponse } from "@/lib/rate-limit"

function buildOrderBy(sort: string | null) {
  switch (sort) {
    case "newest": return { createdAt: "desc" as const }
    case "oldest": return { createdAt: "asc" as const }
    case "title-asc": return { title: "asc" as const }
    case "title-desc": return { title: "desc" as const }
    case "manual":
    default: return { sortOrder: "asc" as const }
  }
}

export async function GET(request: NextRequest) {
  const ip = getClientIP(request)
  const { limited, retryAfter } = checkRateLimit("portfolio-public", ip, { max: 30, windowMs: 60_000 })
  if (limited) return rateLimitResponse(retryAfter)

  const { searchParams } = new URL(request.url)
  const siteId = searchParams.get("siteId")
  const limit = parseInt(searchParams.get("limit") || "10", 10)
  const page = parseInt(searchParams.get("page") || "1", 10)
  const full = searchParams.get("full") === "true"
  const featured = searchParams.get("featured")
  const category = searchParams.get("category")
  const sort = searchParams.get("sort")

  if (!siteId) {
    return NextResponse.json({ error: "siteId required" }, { status: 400 })
  }

  try {
    const where: Record<string, unknown> = { siteId, isPublished: true }
    if (featured === "true") where.isFeatured = true
    if (category) where.category = category

    const isRandom = sort === "random"
    const take = Math.min(limit, 50)
    const skip = (page - 1) * take

    // Get total count for pagination
    const total = await prisma.portfolioProject.count({ where })

    let projects = await prisma.portfolioProject.findMany({
      where,
      orderBy: isRandom ? undefined : buildOrderBy(sort),
      take: isRandom ? undefined : take,
      skip: isRandom ? undefined : skip,
      select: {
        id: true,
        title: true,
        slug: true,
        shortDescription: true,
        featuredImage: true,
        category: true,
        ...(full ? { description: true } : {}),
      },
    })

    // Random: shuffle and slice
    if (isRandom) {
      for (let i = projects.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[projects[i], projects[j]] = [projects[j], projects[i]]
      }
      projects = projects.slice(0, take)
    }

    return NextResponse.json({
      projects: projects.map((p) => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        description: full && "description" in p ? p.description : p.shortDescription,
        coverImage: p.featuredImage,
        category: p.category,
      })),
      total,
      page,
      limit: take,
    })
  } catch (error) {
    console.error("Failed to fetch public portfolio projects:", error)
    return NextResponse.json({ projects: [] })
  }
}
