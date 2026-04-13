import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// GET /api/pages/[pageId]/sections — List sections for a page
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pageId: string }> }
) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { pageId } = await params

  const sections = await prisma.section.findMany({
    where: { pageId },
    orderBy: { sortOrder: "asc" },
  })

  return NextResponse.json(sections)
}

// POST /api/pages/[pageId]/sections — Create a new section
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ pageId: string }> }
) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { pageId } = await params
  const body = await request.json()

  const section = await prisma.section.create({
    data: {
      pageId,
      blockType: body.blockType,
      variant: body.variant || "default",
      sortOrder: body.sortOrder || 0,
      content: JSON.stringify(body.content || {}),
      styles: JSON.stringify(body.styles || {}),
      visibility: body.visibility || "all",
    },
  })

  return NextResponse.json(section, { status: 201 })
}
