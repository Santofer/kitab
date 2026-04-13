import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity, ActivityActions } from "@/lib/activity-log"
import { z } from "zod"

const createSchema = z.object({
  siteId: z.string(),
  personName: z.string().min(1).max(200),
  personRole: z.string().optional(),
  personPhoto: z.string().optional(),
  quote: z.string().min(1),
  category: z.string().optional(),
  tags: z.string().optional(),
  rating: z.number().min(1).max(5).optional(),
  isPublished: z.boolean().default(false),
})

// GET /api/testimonials?siteId=xxx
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

    const items = await prisma.testimonial.findMany({
      where: { siteId },
      orderBy: { sortOrder: "asc" },
      ...(take ? { take } : {}),
    })

    return NextResponse.json(items)
  }

  // Public access: only published
  const site = await prisma.site.findFirst({ where: { id: siteId } })
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  const items = await prisma.testimonial.findMany({
    where: { siteId, isPublished: true },
    orderBy: { sortOrder: "asc" },
    ...(take ? { take } : {}),
  })

  return NextResponse.json(items)
}

// POST /api/testimonials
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
  const parsed = createSchema.safeParse(body)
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

  const last = await prisma.testimonial.findFirst({
    where: { siteId: parsed.data.siteId },
    orderBy: { sortOrder: "desc" },
  })

  const testimonial = await prisma.testimonial.create({
    data: {
      siteId: parsed.data.siteId,
      personName: parsed.data.personName,
      personRole: parsed.data.personRole || null,
      personPhoto: parsed.data.personPhoto || null,
      quote: parsed.data.quote,
      category: parsed.data.category || null,
      tags: parsed.data.tags || null,
      rating: parsed.data.rating ?? 5,
      isPublished: parsed.data.isPublished,
      sortOrder: (last?.sortOrder ?? -1) + 1,
    },
  })

  logActivity({
    tenantId: session.user.tenantId,
    userId: session.user.id,
    userName: session.user.name,
    action: ActivityActions.TESTIMONIAL_CREATED,
    target: "testimonial",
    targetId: testimonial.id,
    metadata: { personName: testimonial.personName },
  })

  return NextResponse.json(testimonial, { status: 201 })
}
