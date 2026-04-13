import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

type RouteParams = { params: Promise<{ pageId: string; versionId: string }> }

// GET /api/pages/[pageId]/versions/[versionId] — Get a single version with sections data
export async function GET(_request: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { pageId, versionId } = await params
  const tenantId = (session.user as { tenantId?: string }).tenantId

  // Verify page belongs to tenant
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

  const version = await prisma.pageVersion.findUnique({
    where: { id: versionId },
  })

  if (!version || version.pageId !== pageId) {
    return NextResponse.json({ error: "Version not found" }, { status: 404 })
  }

  return NextResponse.json(version)
}

// PUT /api/pages/[pageId]/versions/[versionId] — Restore a version
export async function PUT(_request: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { pageId, versionId } = await params
  const tenantId = (session.user as { tenantId?: string }).tenantId

  // Verify page belongs to tenant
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

  // Get the version to restore
  const version = await prisma.pageVersion.findUnique({
    where: { id: versionId },
  })

  if (!version || version.pageId !== pageId) {
    return NextResponse.json({ error: "Version not found" }, { status: 404 })
  }

  // Parse sections from the snapshot
  const sections = JSON.parse(version.sections || "[]") as Array<{
    id: string
    blockType: string
    variant: string
    sortOrder: number
    content: Record<string, unknown>
    styles: Record<string, unknown>
    visibility?: { desktop: boolean; tablet: boolean; mobile: boolean }
  }>

  // Convert visibility to string format for DB
  const visibilityToString = (v?: {
    desktop: boolean
    tablet: boolean
    mobile: boolean
  }) => {
    if (!v) return "all"
    const parts: string[] = []
    if (v.desktop) parts.push("desktop")
    if (v.tablet) parts.push("tablet")
    if (v.mobile) parts.push("mobile")
    return parts.length === 3 ? "all" : parts.join(",")
  }

  // Delete all existing sections for the page
  await prisma.section.deleteMany({
    where: { pageId },
  })

  // Create new sections from the snapshot
  for (const section of sections) {
    await prisma.section.create({
      data: {
        id: section.id,
        pageId,
        blockType: section.blockType,
        variant: section.variant || "default",
        sortOrder: section.sortOrder,
        content:
          typeof section.content === "string"
            ? section.content
            : JSON.stringify(section.content),
        styles:
          typeof section.styles === "string"
            ? section.styles
            : JSON.stringify(section.styles),
        visibility: visibilityToString(section.visibility),
      },
    })
  }

  // Update page's updatedAt
  await prisma.page.update({
    where: { id: pageId },
    data: { updatedAt: new Date() },
  })

  // Create a new version entry labeled as a restoration
  const latestVersion = await prisma.pageVersion.findFirst({
    where: { pageId },
    orderBy: { versionNum: "desc" },
    select: { versionNum: true },
  })
  const nextVersionNum = (latestVersion?.versionNum ?? 0) + 1

  await prisma.pageVersion.create({
    data: {
      pageId,
      versionNum: nextVersionNum,
      sections: version.sections,
      createdBy:
        (session.user as { name?: string }).name ??
        (session.user as { id?: string }).id ??
        null,
      label: `Restauration de la version ${version.versionNum}`,
    },
  })

  return NextResponse.json({ success: true })
}
