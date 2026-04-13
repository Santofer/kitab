import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { checkPageLimit } from "@/lib/plan-limits"
import { logActivity, ActivityActions } from "@/lib/activity-log"
import { buildAutoPopulatedDocument } from "@/lib/auto-populate"

const createPageSchema = z.object({
  siteId: z.string(),
  title: z.string().min(1).max(200),
  slug: z
    .string()
    .min(1)
    .max(200)
    .regex(/^[a-z0-9_-]+$/),
  pageType: z
    .enum(["home", "service", "blog", "portfolio", "contact", "custom", "about", "header", "footer"])
    .default("custom"),
  languageCode: z.string().default("en"),
})

// GET /api/pages?siteId=xxx — List all pages for a site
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

  const filterPageType = req.nextUrl.searchParams.get("pageType")
  const pages = await prisma.page.findMany({
    where: { siteId, ...(filterPageType ? { pageType: filterPageType } : {}) },
    include: {
      _count: { select: { sections: true } },
      sections: { select: { blockType: true }, take: 10 },
    },
    orderBy: { sortOrder: "asc" },
  })

  // Add `hasV2Document` flag to each page for the admin UI
  const pagesWithV2 = pages.map(({ sections, ...page }) => ({
    ...page,
    hasV2Document: sections.some((s) => s.blockType === "__v2_document__"),
  }))

  return NextResponse.json(pagesWithV2)
}

// POST /api/pages — Create a new page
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
  const parsed = createPageSchema.safeParse(body)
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

  // Check plan limit
  const pageCheck = await checkPageLimit(parsed.data.siteId, session.user.tenantId)
  if (!pageCheck.allowed) {
    return NextResponse.json(
      { error: `Plan ${pageCheck.plan} limited to ${pageCheck.limit} page(s) per site. You have ${pageCheck.current}.` },
      { status: 403 }
    )
  }

  // Check slug uniqueness
  const existing = await prisma.page.findUnique({
    where: {
      siteId_slug_languageCode: {
        siteId: parsed.data.siteId,
        slug: parsed.data.slug,
        languageCode: parsed.data.languageCode,
      },
    },
  })
  if (existing) {
    return NextResponse.json(
      { error: "A page with this slug already exists" },
      { status: 409 }
    )
  }

  // Get next sort order
  const lastPage = await prisma.page.findFirst({
    where: { siteId: parsed.data.siteId },
    orderBy: { sortOrder: "desc" },
  })

  const page = await prisma.page.create({
    data: {
      siteId: parsed.data.siteId,
      title: parsed.data.title,
      slug: parsed.data.slug,
      pageType: parsed.data.pageType,
      languageCode: parsed.data.languageCode,
      sortOrder: (lastPage?.sortOrder ?? -1) + 1,
    },
  })

  // Auto-populate V2 document for blog/portfolio/service pages
  const dynamicPageTypes = ["blog", "portfolio", "service"] as const
  if (dynamicPageTypes.includes(parsed.data.pageType as typeof dynamicPageTypes[number])) {
    try {
      const v2Doc = await buildAutoPopulatedDocument(
        parsed.data.siteId,
        parsed.data.title,
        parsed.data.pageType as "blog" | "portfolio" | "service"
      )
      if (v2Doc) {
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
      }
    } catch {
      // Non-fatal: page is still created, just without pre-populated content
    }
  }

  logActivity({
    tenantId: session.user.tenantId,
    userId: session.user.id,
    userName: session.user.name,
    action: ActivityActions.PAGE_CREATED,
    target: "page",
    targetId: page.id,
    metadata: { title: page.title, slug: page.slug, pageType: page.pageType },
  })

  return NextResponse.json(page, { status: 201 })
}

// Auto-populate logic has been extracted to @/lib/auto-populate
