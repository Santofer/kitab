import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// PUT /api/pages/[pageId]/sections/[sectionId] — Update a section
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ pageId: string; sectionId: string }> }
) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { sectionId } = await params
  const body = await request.json()

  const section = await prisma.section.update({
    where: { id: sectionId },
    data: {
      ...(body.blockType && { blockType: body.blockType }),
      ...(body.variant !== undefined && { variant: body.variant }),
      ...(body.sortOrder !== undefined && { sortOrder: body.sortOrder }),
      ...(body.content && { content: JSON.stringify(body.content) }),
      ...(body.styles && { styles: JSON.stringify(body.styles) }),
      ...(body.visibility !== undefined && { visibility: body.visibility }),
    },
  })

  return NextResponse.json(section)
}

// DELETE /api/pages/[pageId]/sections/[sectionId] — Delete a section
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ pageId: string; sectionId: string }> }
) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { sectionId } = await params

  await prisma.section.delete({
    where: { id: sectionId },
  })

  return NextResponse.json({ success: true })
}
