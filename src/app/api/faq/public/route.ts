import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { checkRateLimit, getClientIP, rateLimitResponse } from "@/lib/rate-limit"

function buildOrderBy(sort: string | null) {
  switch (sort) {
    case "newest": return { createdAt: "desc" as const }
    case "oldest": return { createdAt: "asc" as const }
    case "title-asc": return { question: "asc" as const }
    case "title-desc": return { question: "desc" as const }
    case "manual":
    default: return { sortOrder: "asc" as const }
  }
}

export async function GET(request: NextRequest) {
  const ip = getClientIP(request)
  const { limited, retryAfter } = checkRateLimit("faq-public", ip, { max: 30, windowMs: 60_000 })
  if (limited) return rateLimitResponse(retryAfter)

  const { searchParams } = new URL(request.url)
  const siteId = searchParams.get("siteId")
  const limit = parseInt(searchParams.get("limit") || "20", 10)
  const category = searchParams.get("category")
  const sort = searchParams.get("sort")

  if (!siteId) {
    return NextResponse.json({ error: "siteId required" }, { status: 400 })
  }

  try {
    const where: Record<string, unknown> = { siteId, isPublished: true }
    if (category) where.category = category

    const take = Math.min(limit, 100)

    const items = await prisma.faq.findMany({
      where,
      orderBy: buildOrderBy(sort),
      take,
    })

    return NextResponse.json(items)
  } catch (error) {
    console.error("Failed to fetch public FAQ:", error)
    return NextResponse.json([])
  }
}
