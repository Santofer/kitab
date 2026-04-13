import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity, ActivityActions } from "@/lib/activity-log"
import { z } from "zod"

type Props = {
  params: Promise<{ serviceId: string }>
}

const updateServiceSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().optional(),
  shortDescription: z.string().nullable().optional(),
  icon: z.string().nullable().optional(),
  featuredImage: z.string().nullable().optional(),
  category: z.string().nullable().optional(),
  tags: z.string().nullable().optional(),
  isPublished: z.boolean().optional(),
  sortOrder: z.number().optional(),
  seoTitle: z.string().nullable().optional(),
  seoDescription: z.string().nullable().optional(),
  ogImage: z.string().nullable().optional(),
})

// GET /api/services/[serviceId]
export async function GET(req: NextRequest, { params }: Props) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { serviceId } = await params

  const service = await prisma.service.findFirst({
    where: {
      id: serviceId,
      site: { tenantId: session.user.tenantId },
    },
  })

  if (!service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 })
  }

  return NextResponse.json(service)
}

// PUT /api/services/[serviceId]
export async function PUT(req: NextRequest, { params }: Props) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin", "editor"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { serviceId } = await params

  const service = await prisma.service.findFirst({
    where: {
      id: serviceId,
      site: { tenantId: session.user.tenantId },
    },
  })
  if (!service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 })
  }

  const body = await req.json()
  const parsed = updateServiceSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const data: Record<string, unknown> = { ...parsed.data }
  if (parsed.data.isPublished === true && !service.isPublished) {
    data.publishedAt = new Date()
  }

  const updated = await prisma.service.update({
    where: { id: serviceId },
    data,
  })

  logActivity({
    tenantId: session.user.tenantId,
    userId: session.user.id,
    userName: session.user.name,
    action: ActivityActions.SERVICE_UPDATED,
    target: "service",
    targetId: serviceId,
    metadata: { title: updated.title },
  })

  return NextResponse.json(updated)
}

// DELETE /api/services/[serviceId]
export async function DELETE(req: NextRequest, { params }: Props) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { serviceId } = await params

  const service = await prisma.service.findFirst({
    where: {
      id: serviceId,
      site: { tenantId: session.user.tenantId },
    },
  })
  if (!service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 })
  }

  await prisma.service.delete({ where: { id: serviceId } })

  logActivity({
    tenantId: session.user.tenantId,
    userId: session.user.id,
    userName: session.user.name,
    action: ActivityActions.SERVICE_DELETED,
    target: "service",
    targetId: serviceId,
    metadata: { title: service.title },
  })

  return NextResponse.json({ success: true })
}
