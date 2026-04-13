import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity, ActivityActions } from "@/lib/activity-log"
import { z } from "zod"

const updatePageSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().optional().nullable(),
  pageType: z.enum(["home", "service", "blog", "portfolio", "contact", "custom", "about"]).optional(),
  isPublished: z.boolean().optional(),
  sortOrder: z.number().optional(),
  languageCode: z.string().optional(),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
  focusKeyword: z.string().optional().nullable(),
  ogImage: z.string().optional().nullable(),
  canonicalUrl: z.string().optional().nullable(),
  robotsIndex: z.boolean().optional(),
  robotsFollow: z.boolean().optional(),
  structuredData: z.string().optional().nullable(),
  headCode: z.string().optional().nullable(),
  bodyCode: z.string().optional().nullable(),
})

type RouteParams = { params: Promise<{ pageId: string }> }

// GET /api/pages/[pageId]
export async function GET(req: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { pageId } = await params
  const page = await prisma.page.findFirst({
    where: {
      id: pageId,
      site: { tenantId: session.user.tenantId },
    },
    include: {
      sections: { orderBy: { sortOrder: "asc" } },
      site: { select: { id: true, name: true, slug: true } },
    },
  })

  if (!page) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 })
  }

  return NextResponse.json(page)
}

// PUT /api/pages/[pageId]
export async function PUT(req: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin", "editor"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { pageId } = await params
  const body = await req.json()
  const parsed = updatePageSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  // Verify ownership
  const existing = await prisma.page.findFirst({
    where: {
      id: pageId,
      site: { tenantId: session.user.tenantId },
    },
  })
  if (!existing) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 })
  }

  // If publishing, set publishedAt
  const data: Record<string, unknown> = { ...parsed.data }
  if (parsed.data.isPublished && !existing.isPublished) {
    data.publishedAt = new Date()
  }

  const page = await prisma.page.update({
    where: { id: pageId },
    data,
  })

  // Log activity — distinguish publish/unpublish from general update
  let action: string = ActivityActions.PAGE_UPDATED
  if (parsed.data.isPublished === true && !existing.isPublished) {
    action = ActivityActions.PAGE_PUBLISHED
  } else if (parsed.data.isPublished === false && existing.isPublished) {
    action = ActivityActions.PAGE_UNPUBLISHED
  }
  logActivity({
    tenantId: session.user.tenantId,
    userId: session.user.id,
    userName: session.user.name,
    action,
    target: "page",
    targetId: pageId,
    metadata: { title: page.title },
  })

  return NextResponse.json(page)
}

// DELETE /api/pages/[pageId]
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { pageId } = await params

  const existing = await prisma.page.findFirst({
    where: {
      id: pageId,
      site: { tenantId: session.user.tenantId },
    },
  })
  if (!existing) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 })
  }

  await prisma.page.delete({ where: { id: pageId } })

  logActivity({
    tenantId: session.user.tenantId,
    userId: session.user.id,
    userName: session.user.name,
    action: ActivityActions.PAGE_DELETED,
    target: "page",
    targetId: pageId,
    metadata: { title: existing.title },
  })

  return NextResponse.json({ success: true })
}
