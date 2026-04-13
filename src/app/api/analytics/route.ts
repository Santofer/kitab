import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = req.nextUrl
  const siteId = searchParams.get("siteId")
  const period = searchParams.get("period") || "7d"

  if (!siteId) {
    return NextResponse.json({ error: "siteId is required" }, { status: 400 })
  }

  // Verify site belongs to tenant
  const site = await prisma.site.findFirst({
    where: {
      id: siteId,
      tenantId: session.user.tenantId,
    },
  })

  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  // Calculate date range
  const now = new Date()
  let days = 7
  if (period === "30d") days = 30
  else if (period === "90d") days = 90

  const startDate = new Date(now)
  startDate.setDate(startDate.getDate() - days)
  startDate.setHours(0, 0, 0, 0)

  const todayStart = new Date(now)
  todayStart.setHours(0, 0, 0, 0)

  // Total views in period
  const totalViews = await prisma.pageView.count({
    where: {
      siteId,
      viewedAt: { gte: startDate },
    },
  })

  // Today's views
  const todayViews = await prisma.pageView.count({
    where: {
      siteId,
      viewedAt: { gte: todayStart },
    },
  })

  // Views by day (raw query for SQLite date grouping)
  const viewsByDayRaw = await prisma.$queryRaw`
    SELECT date(viewedAt) as date, COUNT(*) as views
    FROM PageView
    WHERE siteId = ${siteId} AND viewedAt >= ${startDate.toISOString()}
    GROUP BY date(viewedAt)
    ORDER BY date ASC
  ` as Array<{ date: string; views: bigint }>

  const viewsByDay = viewsByDayRaw.map((row) => ({
    date: row.date,
    views: Number(row.views),
  }))

  // Top 10 pages
  const topPagesRaw = await prisma.$queryRaw`
    SELECT pageSlug as slug, COUNT(*) as views
    FROM PageView
    WHERE siteId = ${siteId} AND viewedAt >= ${startDate.toISOString()}
    GROUP BY pageSlug
    ORDER BY views DESC
    LIMIT 10
  ` as Array<{ slug: string; views: bigint }>

  const topPages = topPagesRaw.map((row) => ({
    slug: row.slug,
    views: Number(row.views),
  }))

  // Top 10 referrers
  const topReferrersRaw = await prisma.$queryRaw`
    SELECT referrer, COUNT(*) as views
    FROM PageView
    WHERE siteId = ${siteId} AND viewedAt >= ${startDate.toISOString()} AND referrer IS NOT NULL AND referrer != ''
    GROUP BY referrer
    ORDER BY views DESC
    LIMIT 10
  ` as Array<{ referrer: string; views: bigint }>

  const topReferrers = topReferrersRaw.map((row) => ({
    referrer: row.referrer,
    views: Number(row.views),
  }))

  // Device breakdown
  const deviceRaw = await prisma.$queryRaw`
    SELECT device, COUNT(*) as count
    FROM PageView
    WHERE siteId = ${siteId} AND viewedAt >= ${startDate.toISOString()}
    GROUP BY device
  ` as Array<{ device: string | null; count: bigint }>

  const deviceBreakdown = { desktop: 0, tablet: 0, mobile: 0 }
  for (const row of deviceRaw) {
    const key = row.device as keyof typeof deviceBreakdown
    if (key in deviceBreakdown) {
      deviceBreakdown[key] = Number(row.count)
    } else {
      deviceBreakdown.desktop += Number(row.count)
    }
  }

  return NextResponse.json({
    totalViews,
    todayViews,
    viewsByDay,
    topPages,
    topReferrers,
    deviceBreakdown,
  })
}
