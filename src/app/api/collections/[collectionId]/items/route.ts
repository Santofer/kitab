import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

type RouteParams = { params: Promise<{ collectionId: string }> }

const createSchema = z.object({
  data: z.record(z.string(), z.unknown()),
  slug: z.string().optional(),
  isPublished: z.boolean().default(false),
})

// GET /api/collections/[collectionId]/items
export async function GET(req: NextRequest, ctx: RouteParams) {
  const { collectionId } = await ctx.params

  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const collection = await prisma.collection.findUnique({
    where: { id: collectionId },
    include: { site: { select: { tenantId: true } } },
  })

  if (!collection || collection.site.tenantId !== session.user.tenantId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const limitParam = req.nextUrl.searchParams.get("limit")
  const take = limitParam ? parseInt(limitParam, 10) : undefined

  const items = await prisma.collectionItem.findMany({
    where: { collectionId },
    orderBy: { sortOrder: "asc" },
    ...(take ? { take } : {}),
  })

  return NextResponse.json(items.map((item) => ({
    ...item,
    data: JSON.parse(item.data),
  })))
}

// POST /api/collections/[collectionId]/items
export async function POST(req: NextRequest, ctx: RouteParams) {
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
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  // Get next sort order
  const lastItem = await prisma.collectionItem.findFirst({
    where: { collectionId },
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  })
  const nextOrder = (lastItem?.sortOrder ?? -1) + 1

  const item = await prisma.collectionItem.create({
    data: {
      collectionId,
      data: JSON.stringify(parsed.data.data),
      slug: parsed.data.slug || null,
      isPublished: parsed.data.isPublished,
      sortOrder: nextOrder,
    },
  })

  return NextResponse.json({
    ...item,
    data: JSON.parse(item.data),
  }, { status: 201 })
}
