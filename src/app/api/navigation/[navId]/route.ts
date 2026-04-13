import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

type Props = {
  params: Promise<{ navId: string }>
}

const updateNavigationSchema = z.object({
  label: z.string().min(1).max(200).optional(),
  url: z.string().nullable().optional(),
  targetPageId: z.string().nullable().optional(),
  parentId: z.string().nullable().optional(),
  sortOrder: z.number().optional(),
  openInNewTab: z.boolean().optional(),
  languageCode: z.string().optional(),
  // Mega menu fields
  subtitle: z.string().nullable().optional(),
  icon: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  isMegaMenu: z.boolean().optional(),
})

// PUT /api/navigation/[navId] — Update a navigation item
export async function PUT(req: NextRequest, { params }: Props) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin", "editor"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { navId } = await params

  const item = await prisma.navigation.findFirst({
    where: {
      id: navId,
      site: { tenantId: session.user.tenantId },
    },
  })
  if (!item) {
    return NextResponse.json({ error: "Navigation item not found" }, { status: 404 })
  }

  const body = await req.json()
  const parsed = updateNavigationSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  // If parentId is being updated, verify it exists and belongs to the same site
  if (parsed.data.parentId) {
    const parent = await prisma.navigation.findFirst({
      where: { id: parsed.data.parentId, siteId: item.siteId },
    })
    if (!parent) {
      return NextResponse.json({ error: "Parent navigation item not found" }, { status: 404 })
    }

    // Prevent setting self as parent
    if (parsed.data.parentId === navId) {
      return NextResponse.json({ error: "Cannot set item as its own parent" }, { status: 400 })
    }
  }

  const updated = await prisma.navigation.update({
    where: { id: navId },
    data: parsed.data,
  })

  return NextResponse.json(updated)
}

// DELETE /api/navigation/[navId] — Delete a navigation item
export async function DELETE(req: NextRequest, { params }: Props) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { navId } = await params

  const item = await prisma.navigation.findFirst({
    where: {
      id: navId,
      site: { tenantId: session.user.tenantId },
    },
  })
  if (!item) {
    return NextResponse.json({ error: "Navigation item not found" }, { status: 404 })
  }

  // Delete the item (children with parentId referencing this item
  // will need to be handled by the caller or via cascade)
  await prisma.navigation.delete({ where: { id: navId } })

  return NextResponse.json({ success: true })
}
