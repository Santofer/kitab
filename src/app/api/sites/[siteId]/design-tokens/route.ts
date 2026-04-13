import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

type RouteParams = { params: Promise<{ siteId: string }> }

// GET /api/sites/[siteId]/design-tokens
export async function GET(req: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { siteId } = await params
  const site = await prisma.site.findFirst({
    where: { id: siteId, tenantId: session.user.tenantId },
    select: { designTokens: true },
  })

  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  let tokens: unknown[] = []
  if (site.designTokens) {
    try {
      tokens = JSON.parse(site.designTokens)
    } catch {
      /* ignore malformed JSON */
    }
  }

  return NextResponse.json({ tokens })
}

// PUT /api/sites/[siteId]/design-tokens
export async function PUT(req: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin", "editor"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { siteId } = await params
  const site = await prisma.site.findFirst({
    where: { id: siteId, tenantId: session.user.tenantId },
  })
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  const body = await req.json()
  const tokens = body.tokens || body // accept { tokens: [...] } or just [...]

  await prisma.site.update({
    where: { id: siteId },
    data: { designTokens: JSON.stringify(Array.isArray(tokens) ? tokens : []) },
  })

  return NextResponse.json({ success: true })
}
