import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const createNavigationSchema = z.object({
  siteId: z.string(),
  label: z.string().min(1).max(200),
  url: z.string().nullable().optional(),
  targetPageId: z.string().nullable().optional(),
  parentId: z.string().nullable().optional(),
  sortOrder: z.number().default(0),
  openInNewTab: z.boolean().default(false),
  languageCode: z.string().default("en"),
  // Mega menu fields
  subtitle: z.string().nullable().optional(),
  icon: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  isMegaMenu: z.boolean().default(false),
})

// GET /api/navigation?siteId=xxx — List navigation items as a hierarchical tree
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

  // Include page relation for slug resolution
  const pageSelect = { select: { id: true, slug: true, title: true } }

  // Fetch top-level navigation items with recursively nested children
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

// POST /api/navigation — Create a new navigation item
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin", "editor"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json()
  const parsed = createNavigationSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  // Verify site belongs to tenant
  const site = await prisma.site.findFirst({
    where: { id: parsed.data.siteId, tenantId: session.user.tenantId },
  })
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  // If parentId is provided, verify it exists and belongs to the same site
  if (parsed.data.parentId) {
    const parent = await prisma.navigation.findFirst({
      where: { id: parsed.data.parentId, siteId: parsed.data.siteId },
    })
    if (!parent) {
      return NextResponse.json({ error: "Parent navigation item not found" }, { status: 404 })
    }
  }

  const item = await prisma.navigation.create({
    data: {
      siteId: parsed.data.siteId,
      label: parsed.data.label,
      url: parsed.data.url || null,
      targetPageId: parsed.data.targetPageId || null,
      parentId: parsed.data.parentId || null,
      sortOrder: parsed.data.sortOrder,
      openInNewTab: parsed.data.openInNewTab,
      languageCode: parsed.data.languageCode,
      subtitle: parsed.data.subtitle || null,
      icon: parsed.data.icon || null,
      description: parsed.data.description || null,
      isMegaMenu: parsed.data.isMegaMenu,
    },
  })

  return NextResponse.json(item, { status: 201 })
}
