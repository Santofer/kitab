import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

// GET /api/media/folders — List unique folder names
export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const result = await prisma.mediaFile.findMany({
    where: { tenantId: session.user.tenantId },
    select: { folder: true },
    distinct: ["folder"],
    orderBy: { folder: "asc" },
  })

  const folders = result
    .map((r) => r.folder || "general")
    .filter((f, i, arr) => arr.indexOf(f) === i)
    .sort()

  return NextResponse.json({ folders })
}

const renameSchema = z.object({
  oldName: z.string().min(1),
  newName: z.string().min(1),
})

// PUT /api/media/folders — Rename a folder (batch update all files)
export async function PUT(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json()
  const parsed = renameSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data", details: parsed.error.flatten() }, { status: 400 })
  }

  const { oldName, newName } = parsed.data

  const updated = await prisma.mediaFile.updateMany({
    where: { tenantId: session.user.tenantId, folder: oldName },
    data: { folder: newName },
  })

  return NextResponse.json({ success: true, updated: updated.count })
}

// DELETE /api/media/folders?name=xxx — Delete folder (move files to "general")
export async function DELETE(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const folderName = req.nextUrl.searchParams.get("name")
  if (!folderName) {
    return NextResponse.json({ error: "Missing folder name" }, { status: 400 })
  }

  if (folderName === "general") {
    return NextResponse.json({ error: "Cannot delete the default folder" }, { status: 400 })
  }

  const updated = await prisma.mediaFile.updateMany({
    where: { tenantId: session.user.tenantId, folder: folderName },
    data: { folder: "general" },
  })

  return NextResponse.json({ success: true, movedFiles: updated.count })
}
