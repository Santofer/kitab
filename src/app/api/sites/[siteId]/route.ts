import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { checkCustomDomainAllowed } from "@/lib/plan-limits"

const updateSiteSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  slug: z
    .string()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  status: z.enum(["draft", "published", "maintenance"]).optional(),
  subdomain: z.string().min(3).max(63).regex(/^[a-z0-9][a-z0-9-]*[a-z0-9]$/).optional().nullable(),
  customDomain: z.string().max(253).optional().nullable(),
  defaultLanguage: z.string().optional(),
  availableLanguages: z.string().optional(),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
  seoTitlePattern: z.string().optional().nullable(),
  favicon: z.string().optional().nullable(),
  ogImage: z.string().optional().nullable(),
  designPreset: z.string().optional().nullable(),
  globalStyles: z.string().optional().nullable(),
  googleVerification: z.string().optional().nullable(),
  schemaType: z.string().optional().nullable(),
  gaId: z.string().optional().nullable(),
  metaPixelId: z.string().optional().nullable(),
  gtmId: z.string().optional().nullable(),
  customHeadScripts: z.string().optional().nullable(),
  customBodyScripts: z.string().optional().nullable(),
  notificationEmail: z.string().email().optional().nullable(),
  notificationWebhook: z.string().url().optional().nullable(),
  blogDetailTemplate: z.string().optional().nullable(),
  portfolioDetailTemplate: z.string().optional().nullable(),
  serviceDetailTemplate: z.string().optional().nullable(),
  headerDocument: z.string().optional().nullable(),
  footerDocument: z.string().optional().nullable(),
  designTokens: z.string().optional().nullable(),
})

type RouteParams = { params: Promise<{ siteId: string }> }

// GET /api/sites/[siteId]
export async function GET(req: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { siteId } = await params
  const site = await prisma.site.findFirst({
    where: { id: siteId, tenantId: session.user.tenantId },
    include: {
      pages: { orderBy: { sortOrder: "asc" } },
      _count: {
        select: {
          pages: true,
          blogPosts: true,
          portfolioProjects: true,
          formSubmissions: true,
        },
      },
    },
  })

  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  return NextResponse.json(site)
}

// PUT /api/sites/[siteId]
export async function PUT(req: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { siteId } = await params
  const body = await req.json()
  const parsed = updateSiteSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  // Verify ownership
  const existing = await prisma.site.findFirst({
    where: { id: siteId, tenantId: session.user.tenantId },
  })
  if (!existing) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  // Check custom domain plan restriction
  if (parsed.data.customDomain && parsed.data.customDomain !== existing.customDomain) {
    const domainCheck = await checkCustomDomainAllowed(session.user.tenantId)
    if (!domainCheck.allowed) {
      return NextResponse.json(
        { error: "Les domaines customs ne sont pas disponibles avec votre plan actuel." },
        { status: 403 }
      )
    }
  }

  const site = await prisma.site.update({
    where: { id: siteId },
    data: parsed.data,
  })

  return NextResponse.json(site)
}

// DELETE /api/sites/[siteId]
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { siteId } = await params

  // Verify ownership
  const existing = await prisma.site.findFirst({
    where: { id: siteId, tenantId: session.user.tenantId },
  })
  if (!existing) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  await prisma.site.delete({ where: { id: siteId } })

  return NextResponse.json({ success: true })
}
