import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity, ActivityActions } from "@/lib/activity-log"
import { z } from "zod"

const createServiceSchema = z.object({
  siteId: z.string(),
  title: z.string().min(1).max(200),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/),
  description: z.string().default(""),
  shortDescription: z.string().optional(),
  icon: z.string().optional(),
  featuredImage: z.string().optional(),
  category: z.string().optional(),
  tags: z.string().optional(),
  isPublished: z.boolean().default(false),
})

// GET /api/services?siteId=xxx
// Supports both authenticated (admin — all services) and public (published only) access
export async function GET(req: NextRequest) {
  const siteId = req.nextUrl.searchParams.get("siteId")
  if (!siteId) {
    return NextResponse.json({ error: "siteId is required" }, { status: 400 })
  }

  const session = await auth()
  const isAuthenticated = !!session?.user?.tenantId

  const limitParam = req.nextUrl.searchParams.get("limit")
  const take = limitParam ? parseInt(limitParam, 10) : undefined

  if (isAuthenticated) {
    const site = await prisma.site.findFirst({
      where: { id: siteId, tenantId: session!.user!.tenantId! },
    })
    if (!site) {
      return NextResponse.json({ error: "Site not found" }, { status: 404 })
    }

    const services = await prisma.service.findMany({
      where: { siteId },
      orderBy: { sortOrder: "asc" },
      ...(take ? { take } : {}),
    })

    return NextResponse.json(services)
  }

  // Public access: return only published services
  const site = await prisma.site.findFirst({
    where: { id: siteId },
  })
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  const services = await prisma.service.findMany({
    where: { siteId, isPublished: true },
    orderBy: { sortOrder: "asc" },
    ...(take ? { take } : {}),
  })

  return NextResponse.json(services)
}

// POST /api/services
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
  const parsed = createServiceSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const site = await prisma.site.findFirst({
    where: { id: parsed.data.siteId, tenantId: session.user.tenantId },
  })
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  // Check slug uniqueness
  const existing = await prisma.service.findUnique({
    where: {
      siteId_slug: {
        siteId: parsed.data.siteId,
        slug: parsed.data.slug,
      },
    },
  })
  if (existing) {
    return NextResponse.json(
      { error: "Un service avec ce slug existe d\u00e9j\u00e0" },
      { status: 409 }
    )
  }

  // Get next sort order
  const lastService = await prisma.service.findFirst({
    where: { siteId: parsed.data.siteId },
    orderBy: { sortOrder: "desc" },
  })

  const service = await prisma.service.create({
    data: {
      siteId: parsed.data.siteId,
      title: parsed.data.title,
      slug: parsed.data.slug,
      description: parsed.data.description,
      shortDescription: parsed.data.shortDescription || null,
      icon: parsed.data.icon || null,
      featuredImage: parsed.data.featuredImage || null,
      category: parsed.data.category || null,
      tags: parsed.data.tags || null,
      isPublished: parsed.data.isPublished,
      publishedAt: parsed.data.isPublished ? new Date() : null,
      sortOrder: (lastService?.sortOrder ?? -1) + 1,
    },
  })

  logActivity({
    tenantId: session.user.tenantId,
    userId: session.user.id,
    userName: session.user.name,
    action: ActivityActions.SERVICE_CREATED,
    target: "service",
    targetId: service.id,
    metadata: { title: service.title, slug: service.slug },
  })

  return NextResponse.json(service, { status: 201 })
}
