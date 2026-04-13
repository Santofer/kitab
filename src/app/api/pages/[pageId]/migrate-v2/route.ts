import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity, ActivityActions } from "@/lib/activity-log"
import { buildAutoPopulatedDocument } from "@/lib/auto-populate"

type RouteParams = { params: Promise<{ pageId: string }> }

// POST /api/pages/[pageId]/migrate-v2
// Generates a V2 document for an existing dynamic page (blog/portfolio/service)
// that was created before the auto-populate feature.
export async function POST(req: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin", "editor"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { pageId } = await params

  // Load page with sections
  const page = await prisma.page.findFirst({
    where: {
      id: pageId,
      site: { tenantId: session.user.tenantId },
    },
    include: {
      sections: { orderBy: { sortOrder: "asc" } },
    },
  })

  if (!page) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 })
  }

  // Only migrate dynamic page types
  const dynamicTypes = ["blog", "portfolio", "service"]
  if (!dynamicTypes.includes(page.pageType)) {
    return NextResponse.json(
      { error: "Only blog, portfolio, and service pages can be migrated" },
      { status: 400 }
    )
  }

  // Check if already has a V2 document
  const existingV2 = page.sections.find(
    (s) => s.blockType === "__v2_document__"
  )
  if (existingV2) {
    return NextResponse.json(
      { error: "Page already has a V2 document" },
      { status: 409 }
    )
  }

  // Build the V2 document
  const v2Doc = await buildAutoPopulatedDocument(
    page.siteId,
    page.title,
    page.pageType as "blog" | "portfolio" | "service"
  )

  if (!v2Doc) {
    return NextResponse.json(
      { error: "Failed to build V2 document" },
      { status: 500 }
    )
  }

  // Create the V2 section
  await prisma.section.create({
    data: {
      id: `v2-${page.id}`,
      pageId: page.id,
      blockType: "__v2_document__",
      variant: "v2",
      sortOrder: 0,
      content: JSON.stringify(v2Doc),
      styles: "{}",
      visibility: "all",
    },
  })

  logActivity({
    tenantId: session.user.tenantId,
    userId: session.user.id,
    userName: session.user.name,
    action: ActivityActions.PAGE_UPDATED,
    target: "page",
    targetId: pageId,
    metadata: { title: page.title, action: "migrated-to-v2" },
  })

  return NextResponse.json({ success: true, pageId })
}
