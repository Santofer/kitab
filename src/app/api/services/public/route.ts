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
  const { limited, retryAfter } = checkRateLimit("services-public", ip, { max: 30, windowMs: 60_000 })
  if (limited) return rateLimitResponse(retryAfter)

  const { searchParams } = new URL(request.url)
  const siteId = searchParams.get("siteId")
  const limit = parseInt(searchParams.get("limit") || "50", 10)
  const featured = searchParams.get("featured")
  const category = searchParams.get("category")
  const sort = searchParams.get("sort")
  const full = searchParams.get("full") === "true"

  if (!siteId) {
    return NextResponse.json({ error: "siteId required" }, { status: 400 })
  }

  try {
    const where: Record<string, unknown> = { siteId, isPublished: true }
    if (featured === "true") where.isFeatured = true
    if (category) where.category = category

    const isRandom = sort === "random"

    let services = await prisma.service.findMany({
      where,
      orderBy: isRandom ? undefined : buildOrderBy(sort),
      take: isRandom ? undefined : Math.min(limit, 50),
      select: {
        id: true,
        title: true,
        slug: true,
        shortDescription: true,
        icon: true,
        featuredImage: true,
        category: true,
        ...(full ? { description: true } : {}),
      },
    })

    // Random: shuffle and slice
    if (isRandom) {
      for (let i = services.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[services[i], services[j]] = [services[j], services[i]]
      }
      services = services.slice(0, Math.min(limit, 50))
    }

    return NextResponse.json({
      services: services.map((s) => ({
        id: s.id,
        title: s.title,
        slug: s.slug,
        description: full && "description" in s ? s.description : s.shortDescription,
        icon: s.icon,
        coverImage: s.featuredImage,
        category: s.category,
      })),
    })
  } catch (error) {
    console.error("Failed to fetch public services:", error)
    return NextResponse.json({ services: [] })
  }
}
