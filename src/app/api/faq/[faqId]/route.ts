import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity, ActivityActions } from "@/lib/activity-log"
import { z } from "zod"

type Props = {
  params: Promise<{ faqId: string }>
}

const updateSchema = z.object({
  question: z.string().min(1).optional(),
  answer: z.string().min(1).optional(),
  category: z.string().nullable().optional(),
  tags: z.string().nullable().optional(),
  isPublished: z.boolean().optional(),
  sortOrder: z.number().optional(),
})

// GET /api/faq/[faqId]
export async function GET(req: NextRequest, { params }: Props) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { faqId } = await params

  const item = await prisma.faq.findFirst({
    where: {
      id: faqId,
      site: { tenantId: session.user.tenantId },
    },
  })

  if (!item) {
    return NextResponse.json({ error: "FAQ not found" }, { status: 404 })
  }

  return NextResponse.json(item)
}

// PUT /api/faq/[faqId]
export async function PUT(req: NextRequest, { params }: Props) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin", "editor"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { faqId } = await params

  const item = await prisma.faq.findFirst({
    where: {
      id: faqId,
      site: { tenantId: session.user.tenantId },
    },
  })
  if (!item) {
    return NextResponse.json({ error: "FAQ not found" }, { status: 404 })
  }

  const body = await req.json()
  const parsed = updateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const updated = await prisma.faq.update({
    where: { id: faqId },
    data: parsed.data,
  })

  logActivity({
    tenantId: session.user.tenantId,
    userId: session.user.id,
    userName: session.user.name,
    action: ActivityActions.FAQ_UPDATED,
    target: "faq",
    targetId: faqId,
    metadata: { question: updated.question },
  })

  return NextResponse.json(updated)
}

// DELETE /api/faq/[faqId]
export async function DELETE(req: NextRequest, { params }: Props) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { faqId } = await params

  const item = await prisma.faq.findFirst({
    where: {
      id: faqId,
      site: { tenantId: session.user.tenantId },
    },
  })
  if (!item) {
    return NextResponse.json({ error: "FAQ not found" }, { status: 404 })
  }

  await prisma.faq.delete({ where: { id: faqId } })

  logActivity({
    tenantId: session.user.tenantId,
    userId: session.user.id,
    userName: session.user.name,
    action: ActivityActions.FAQ_DELETED,
    target: "faq",
    targetId: faqId,
    metadata: { question: item.question },
  })

  return NextResponse.json({ success: true })
}
