import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

type RouteParams = { params: Promise<{ siteId: string }> }

// POST /api/sites/[siteId]/auto-subdomain
// Auto-assigns a subdomain from the site slug if one is not already set.
export async function POST(req: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { siteId } = await params

  // Verify ownership
  const site = await prisma.site.findFirst({
    where: { id: siteId, tenantId: session.user.tenantId },
  })
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  // Already has a subdomain — return it
  if (site.subdomain) {
    return NextResponse.json({ subdomain: site.subdomain })
  }

  // Try to assign subdomain from slug
  let subdomain = site.slug
  const existing = await prisma.site.findUnique({ where: { subdomain } })
  if (existing) {
    // Slug is taken — append random suffix
    subdomain = `${site.slug}-${Math.random().toString(36).slice(2, 6)}`
  }

  const updated = await prisma.site.update({
    where: { id: siteId },
    data: { subdomain },
  })

  return NextResponse.json({ subdomain: updated.subdomain })
}
