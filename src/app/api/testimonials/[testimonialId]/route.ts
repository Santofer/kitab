import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity, ActivityActions } from "@/lib/activity-log"
import { z } from "zod"

type Props = {
  params: Promise<{ testimonialId: string }>
}

const updateSchema = z.object({
  personName: z.string().min(1).max(200).optional(),
  personRole: z.string().nullable().optional(),
  personPhoto: z.string().nullable().optional(),
  quote: z.string().min(1).optional(),
  category: z.string().nullable().optional(),
  tags: z.string().nullable().optional(),
  rating: z.number().min(1).max(5).optional(),
  isPublished: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  sortOrder: z.number().optional(),
})

// GET /api/testimonials/[testimonialId]
export async function GET(req: NextRequest, { params }: Props) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { testimonialId } = await params

  const item = await prisma.testimonial.findFirst({
    where: {
      id: testimonialId,
      site: { tenantId: session.user.tenantId },
    },
  })

  if (!item) {
    return NextResponse.json({ error: "Testimonial not found" }, { status: 404 })
  }

  return NextResponse.json(item)
}

// PUT /api/testimonials/[testimonialId]
export async function PUT(req: NextRequest, { params }: Props) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin", "editor"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { testimonialId } = await params

  const item = await prisma.testimonial.findFirst({
    where: {
      id: testimonialId,
      site: { tenantId: session.user.tenantId },
    },
  })
  if (!item) {
    return NextResponse.json({ error: "Testimonial not found" }, { status: 404 })
  }

  const body = await req.json()
  const parsed = updateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const updated = await prisma.testimonial.update({
    where: { id: testimonialId },
    data: parsed.data,
  })

  logActivity({
    tenantId: session.user.tenantId,
    userId: session.user.id,
    userName: session.user.name,
    action: ActivityActions.TESTIMONIAL_UPDATED,
    target: "testimonial",
    targetId: testimonialId,
    metadata: { personName: updated.personName },
  })

  return NextResponse.json(updated)
}

// DELETE /api/testimonials/[testimonialId]
export async function DELETE(req: NextRequest, { params }: Props) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { testimonialId } = await params

  const item = await prisma.testimonial.findFirst({
    where: {
      id: testimonialId,
      site: { tenantId: session.user.tenantId },
    },
  })
  if (!item) {
    return NextResponse.json({ error: "Testimonial not found" }, { status: 404 })
  }

  await prisma.testimonial.delete({ where: { id: testimonialId } })

  logActivity({
    tenantId: session.user.tenantId,
    userId: session.user.id,
    userName: session.user.name,
    action: ActivityActions.TESTIMONIAL_DELETED,
    target: "testimonial",
    targetId: testimonialId,
    metadata: { personName: item.personName },
  })

  return NextResponse.json({ success: true })
}
