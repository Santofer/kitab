import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

type RouteParams = { params: Promise<{ collectionId: string }> }

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  icon: z.string().optional(),
  fields: z.array(z.object({
    id: z.string(),
    name: z.string(),
    key: z.string(),
    type: z.enum(["text", "richtext", "number", "image", "date", "boolean", "select", "url", "color"]),
    required: z.boolean().default(false),
    options: z.array(z.string()).optional(),
  })).optional(),
})

// GET /api/collections/[collectionId]
export async function GET(_req: NextRequest, ctx: RouteParams) {
  const { collectionId } = await ctx.params

  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const collection = await prisma.collection.findUnique({
    where: { id: collectionId },
    include: { site: { select: { tenantId: true } }, _count: { select: { items: true } } },
  })

  if (!collection || collection.site.tenantId !== session.user.tenantId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  return NextResponse.json({
    ...collection,
    fields: JSON.parse(collection.fields),
    itemCount: collection._count.items,
  })
}

// PUT /api/collections/[collectionId]
export async function PUT(req: NextRequest, ctx: RouteParams) {
  const { collectionId } = await ctx.params

  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin", "editor"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const collection = await prisma.collection.findUnique({
    where: { id: collectionId },
    include: { site: { select: { tenantId: true } } },
  })

  if (!collection || collection.site.tenantId !== session.user.tenantId) {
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

  const { name, slug, icon, fields } = parsed.data

  // Check slug uniqueness if slug changed
  if (slug && slug !== collection.slug) {
    const existing = await prisma.collection.findFirst({
      where: { siteId: collection.siteId, slug, NOT: { id: collectionId } },
    })
    if (existing) {
      return NextResponse.json({ error: "Slug already exists" }, { status: 409 })
    }
  }

  const updated = await prisma.collection.update({
    where: { id: collectionId },
    data: {
      ...(name !== undefined && { name }),
      ...(slug !== undefined && { slug }),
      ...(icon !== undefined && { icon }),
      ...(fields !== undefined && { fields: JSON.stringify(fields) }),
    },
    include: { _count: { select: { items: true } } },
  })

  return NextResponse.json({
    ...updated,
    fields: JSON.parse(updated.fields),
    itemCount: updated._count.items,
  })
}

// DELETE /api/collections/[collectionId]
export async function DELETE(_req: NextRequest, ctx: RouteParams) {
  const { collectionId } = await ctx.params

  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const collection = await prisma.collection.findUnique({
    where: { id: collectionId },
    include: { site: { select: { tenantId: true } } },
  })

  if (!collection || collection.site.tenantId !== session.user.tenantId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  await prisma.collection.delete({ where: { id: collectionId } })

  return NextResponse.json({ success: true })
}
