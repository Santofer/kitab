import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { deleteFile } from "@/lib/media"
import { z } from "zod"

const updateMediaSchema = z.object({
  altText: z.string().optional().nullable(),
  folder: z.string().optional().nullable(),
  tags: z.string().optional().nullable(),
  filename: z.string().min(1).optional(),
})

type RouteParams = { params: Promise<{ mediaId: string }> }

// GET /api/media/[mediaId]
export async function GET(req: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { mediaId } = await params
  const media = await prisma.mediaFile.findFirst({
    where: { id: mediaId, tenantId: session.user.tenantId },
  })

  if (!media) {
    return NextResponse.json({ error: "File not found" }, { status: 404 })
  }

  return NextResponse.json(media)
}

// PUT /api/media/[mediaId]
export async function PUT(req: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { mediaId } = await params
  const body = await req.json()
  const parsed = updateMediaSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const existing = await prisma.mediaFile.findFirst({
    where: { id: mediaId, tenantId: session.user.tenantId },
  })
  if (!existing) {
    return NextResponse.json({ error: "File not found" }, { status: 404 })
  }

  const media = await prisma.mediaFile.update({
    where: { id: mediaId },
    data: parsed.data,
  })

  return NextResponse.json(media)
}

// DELETE /api/media/[mediaId]
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { mediaId } = await params
  const existing = await prisma.mediaFile.findFirst({
    where: { id: mediaId, tenantId: session.user.tenantId },
  })
  if (!existing) {
    return NextResponse.json({ error: "File not found" }, { status: 404 })
  }

  // Delete physical file
  await deleteFile(session.user.tenantId, existing.filename)

  // Delete database record
  await prisma.mediaFile.delete({ where: { id: mediaId } })

  return NextResponse.json({ success: true })
}
