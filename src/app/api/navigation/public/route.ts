import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit"

// GET /api/navigation/public?siteId=xxx — Public navigation tree (no auth)
export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown"
  const { limited, retryAfter } = checkRateLimit("nav-public", ip, { max: 60, windowMs: 60_000 })
  if (limited) return rateLimitResponse(retryAfter)

  const siteId = req.nextUrl.searchParams.get("siteId")
  if (!siteId) {
    return NextResponse.json({ error: "siteId is required" }, { status: 400 })
  }

  // Verify site exists
  const site = await prisma.site.findFirst({
    where: { id: siteId },
    select: { id: true },
  })
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  const pageSelect = { select: { id: true, slug: true, title: true } }

  const items = await prisma.navigation.findMany({
    where: { siteId, parentId: null },
    orderBy: { sortOrder: "asc" },
    include: {
      page: pageSelect,
      children: {
        orderBy: { sortOrder: "asc" },
        include: {
          page: pageSelect,
          children: {
            orderBy: { sortOrder: "asc" },
            include: {
              page: pageSelect,
              children: {
                orderBy: { sortOrder: "asc" },
                include: { page: pageSelect },
              },
            },
          },
        },
      },
    },
  })

  return NextResponse.json(items)
}
