import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

type RouteParams = { params: Promise<{ collectionId: string; itemId: string }> }

const updateSchema = z.object({
  data: z.record(z.string(), z.unknown()).optional(),
  slug: z.string().optional(),
  isPublished: z.boolean().optional(),
  sortOrder: z.number().optional(),
})

// GET /api/collections/[collectionId]/items/[itemId]
export async function GET(_req: NextRequest, ctx: RouteParams) {
  const { collectionId, itemId } = await ctx.params

  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const item = await prisma.collectionItem.findUnique({
    where: { id: itemId },
    include: { collection: { include: { site: { select: { tenantId: true } } } } },
  })

  if (!item || item.collectionId !== collectionId || item.collection.site.tenantId !== session.user.tenantId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  return NextResponse.json({
    ...item,
    data: JSON.parse(item.data),
  })
}

// PUT /api/collections/[collectionId]/items/[itemId]
export async function PUT(req: NextRequest, ctx: RouteParams) {
  const { collectionId, itemId } = await ctx.params

  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin", "editor"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const item = await prisma.collectionItem.findUnique({
    where: { id: itemId },
    include: { collection: { include: { site: { select: { tenantId: true } } } } },
  })

  if (!item || item.collectionId !== collectionId || item.collection.site.tenantId !== session.user.tenantId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const body = await req.json()
  const parsed = updateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const { data, slug, isPublished, sortOrder } = parsed.data

  const updated = await prisma.collectionItem.update({
    where: { id: itemId },
    data: {
      ...(data !== undefined && { data: JSON.stringify(data) }),
      ...(slug !== undefined && { slug }),
      ...(isPublished !== undefined && { isPublished }),
      ...(sortOrder !== undefined && { sortOrder }),
    },
  })

  return NextResponse.json({
    ...updated,
    data: JSON.parse(updated.data),
  })
}

// DELETE /api/collections/[collectionId]/items/[itemId]
export async function DELETE(_req: NextRequest, ctx: RouteParams) {
  const { collectionId, itemId } = await ctx.params

  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin", "editor"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const item = await prisma.collectionItem.findUnique({
    where: { id: itemId },
    include: { collection: { include: { site: { select: { tenantId: true } } } } },
  })

  if (!item || item.collectionId !== collectionId || item.collection.site.tenantId !== session.user.tenantId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  await prisma.collectionItem.delete({ where: { id: itemId } })

  return NextResponse.json({ success: true })
}
