import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const createSchema = z.object({
  siteId: z.string(),
  name: z.string().min(1),
  slug: z.string().min(1),
  icon: z.string().optional(),
  fields: z.array(z.object({
    id: z.string(),
    name: z.string(),
    key: z.string(),
    type: z.enum(["text", "richtext", "number", "image", "date", "boolean", "select", "url", "color"]),
    required: z.boolean().default(false),
    options: z.array(z.string()).optional(),
  })),
})

// GET /api/collections?siteId=xxx
export async function GET(req: NextRequest) {
  const siteId = req.nextUrl.searchParams.get("siteId")
  if (!siteId) {
    return NextResponse.json({ error: "siteId is required" }, { status: 400 })
  }

  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const site = await prisma.site.findFirst({
    where: { id: siteId, tenantId: session.user.tenantId },
  })
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  const collections = await prisma.collection.findMany({
    where: { siteId },
    orderBy: { createdAt: "asc" },
    include: { _count: { select: { items: true } } },
  })

  return NextResponse.json(collections.map((c) => ({
    ...c,
    fields: JSON.parse(c.fields),
    itemCount: c._count.items,
  })))
}

// POST /api/collections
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

  const { siteId, name, slug, icon, fields } = parsed.data

  // Verify site access
  const site = await prisma.site.findFirst({
    where: { id: siteId, tenantId: session.user.tenantId },
  })
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  // Check slug uniqueness
  const existing = await prisma.collection.findFirst({
    where: { siteId, slug },
  })
  if (existing) {
    return NextResponse.json({ error: "Collection slug already exists" }, { status: 409 })
  }

  const collection = await prisma.collection.create({
    data: {
      siteId,
      name,
      slug,
      icon: icon || null,
      fields: JSON.stringify(fields),
    },
  })

  return NextResponse.json({
    ...collection,
    fields: JSON.parse(collection.fields),
    itemCount: 0,
  }, { status: 201 })
}
