import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { checkRateLimit, getClientIP, rateLimitResponse } from "@/lib/rate-limit"

function buildOrderBy(sort: string | null) {
  switch (sort) {
    case "oldest": return { publishedAt: "asc" as const }
    case "title-asc": return { title: "asc" as const }
    case "title-desc": return { title: "desc" as const }
    case "newest":
    default: return { publishedAt: "desc" as const }
  }
}

export async function GET(request: NextRequest) {
  const ip = getClientIP(request)
  const { limited, retryAfter } = checkRateLimit("blog-public", ip, { max: 30, windowMs: 60_000 })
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
    const total = await prisma.blogPost.count({ where })

    let posts = await prisma.blogPost.findMany({
      where,
      orderBy: isRandom ? undefined : buildOrderBy(sort),
      take: isRandom ? undefined : take,
      skip: isRandom ? undefined : skip,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        featuredImage: true,
        publishedAt: true,
        category: true,
        ...(full ? { content: true } : {}),
      },
    })

    // Random: shuffle and slice
    if (isRandom) {
      for (let i = posts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[posts[i], posts[j]] = [posts[j], posts[i]]
      }
      posts = posts.slice(0, take)
    }

    return NextResponse.json({
      posts: posts.map((p) => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        excerpt: p.excerpt,
        coverImage: p.featuredImage,
        publishedAt: p.publishedAt?.toISOString(),
        category: p.category,
        ...(full && "content" in p ? { content: p.content } : {}),
      })),
      total,
      page,
      limit: take,
    })
  } catch (error) {
    console.error("Failed to fetch public blog posts:", error)
    return NextResponse.json({ posts: [] })
  }
}
