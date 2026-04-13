import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// GET /api/forms?siteId=xxx&isRead=false — List form submissions
export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const siteId = req.nextUrl.searchParams.get("siteId")
  if (!siteId) {
    return NextResponse.json({ error: "siteId is required" }, { status: 400 })
  }

  // Verify site belongs to tenant
  const site = await prisma.site.findFirst({
    where: { id: siteId, tenantId: session.user.tenantId },
  })
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  const isReadParam = req.nextUrl.searchParams.get("isRead")
  const where: Record<string, unknown> = { siteId }
  if (isReadParam === "true") where.isRead = true
  if (isReadParam === "false") where.isRead = false

  const submissions = await prisma.formSubmission.findMany({
    where,
    orderBy: { submittedAt: "desc" },
    take: 100,
  })

  return NextResponse.json(submissions)
}
