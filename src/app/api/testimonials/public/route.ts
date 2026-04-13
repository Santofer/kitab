import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { checkRateLimit, getClientIP, rateLimitResponse } from "@/lib/rate-limit"

function buildOrderBy(sort: string | null) {
  switch (sort) {
    case "newest": return { createdAt: "desc" as const }
    case "oldest": return { createdAt: "asc" as const }
    case "title-asc": return { personName: "asc" as const }
    case "title-desc": return { personName: "desc" as const }
    case "manual":
    default: return { sortOrder: "asc" as const }
  }
}

export async function GET(request: NextRequest) {
  const ip = getClientIP(request)
  const { limited, retryAfter } = checkRateLimit("testimonials-public", ip, { max: 30, windowMs: 60_000 })
  if (limited) return rateLimitResponse(retryAfter)

  const { searchParams } = new URL(request.url)
  const siteId = searchParams.get("siteId")
  const limit = parseInt(searchParams.get("limit") || "10", 10)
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

    let items = await prisma.testimonial.findMany({
      where,
      orderBy: isRandom ? undefined : buildOrderBy(sort),
      take: isRandom ? undefined : take,
    })

    if (isRandom) {
      for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[items[i], items[j]] = [items[j], items[i]]
      }
      items = items.slice(0, take)
    }

    return NextResponse.json(items)
  } catch (error) {
    console.error("Failed to fetch public testimonials:", error)
    return NextResponse.json([])
  }
}
