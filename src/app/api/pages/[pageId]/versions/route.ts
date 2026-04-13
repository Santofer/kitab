import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// GET /api/pages/[pageId]/versions — List all versions for a page
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ pageId: string }> }
) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { pageId } = await params

  const tenantId = (session.user as { tenantId?: string }).tenantId

  // Verify page exists and belongs to user's tenant
  const page = await prisma.page.findUnique({
    where: { id: pageId },
    include: { site: true },
  })

  if (!page) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 })
  }

  if (page.site.tenantId !== tenantId) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 403 })
  }

  const versions = await prisma.pageVersion.findMany({
    where: { pageId },
    orderBy: { versionNum: "desc" },
    select: {
      id: true,
      versionNum: true,
      createdBy: true,
      label: true,
      createdAt: true,
    },
  })

  return NextResponse.json(versions)
}
