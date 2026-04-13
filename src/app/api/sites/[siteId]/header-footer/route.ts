import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import type { PageDocument } from "@/types/editor-nodes"

type RouteParams = { params: Promise<{ siteId: string }> }

// GET /api/sites/[siteId]/header-footer
// Returns the header and footer documents for a site
export async function GET(req: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { siteId } = await params

  const site = await prisma.site.findFirst({
    where: { id: siteId, tenantId: session.user.tenantId },
    select: { headerDocument: true, footerDocument: true },
  })

  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  let headerDocument: PageDocument | null = null
  let footerDocument: PageDocument | null = null

  if (site.headerDocument) {
    try {
      headerDocument = JSON.parse(site.headerDocument) as PageDocument
    } catch { /* ignore */ }
  }

  if (site.footerDocument) {
    try {
      footerDocument = JSON.parse(site.footerDocument) as PageDocument
    } catch { /* ignore */ }
  }

  return NextResponse.json({ headerDocument, footerDocument })
}

// PUT /api/sites/[siteId]/header-footer?type=header|footer
// Save header or footer document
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
  const type = req.nextUrl.searchParams.get("type")

  if (type !== "header" && type !== "footer") {
    return NextResponse.json(
      { error: "Invalid type: expected 'header' or 'footer'" },
      { status: 400 }
    )
  }

  const site = await prisma.site.findFirst({
    where: { id: siteId, tenantId: session.user.tenantId },
  })
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  const body = await req.json()
  const field = type === "header" ? "headerDocument" : "footerDocument"

  await prisma.site.update({
    where: { id: siteId },
    data: { [field]: JSON.stringify(body) },
  })

  return NextResponse.json({ success: true })
}
