import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity, ActivityActions } from "@/lib/activity-log"
import type { PageDocument } from "@/types/editor-nodes"

// PUT /api/pages/[pageId]/save — Save page document (v2: node tree) or legacy sections
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ pageId: string }> }
) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { pageId } = await params
  const body = await request.json()

  // Verify page exists and belongs to user's tenant
  const page = await prisma.page.findUnique({
    where: { id: pageId },
    include: { site: true },
  })

  if (!page) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 })
  }

  const tenantId = (session.user as { tenantId?: string }).tenantId
  if (page.site.tenantId !== tenantId) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 403 })
  }

  // v2: PageDocument format
  if (body.document && body.document.version === 2) {
    const document = body.document as PageDocument
    const contentJson = JSON.stringify(document)

    // Save as JSON content on the page
    // We store the v2 content in the page's content field
    // For backward compatibility, we'll also clear old sections
    try {
      await prisma.$transaction(async (tx) => {
        // Delete old v1 sections if any
        await tx.section.deleteMany({ where: { pageId } })

        // Save the v2 document as a single "v2-document" section
        // This is a compatibility shim — the content column stores the full document
        await tx.section.create({
          data: {
            id: `v2-${pageId}`,
            pageId,
            blockType: "__v2_document__",
            variant: "v2",
            sortOrder: 0,
            content: contentJson,
            styles: "{}",
            visibility: "all",
          },
        })

        // Update page's updatedAt
        await tx.page.update({
          where: { id: pageId },
          data: { updatedAt: new Date() },
        })
      })
    } catch (err) {
      console.error("Save transaction failed:", err)
      return NextResponse.json(
        { error: "Error de base de donnees. Reessayez." },
        { status: 503 }
      )
    }

    // Version snapshot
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
        sections: contentJson,
        createdBy: (session.user as { name?: string }).name ?? (session.user as { id?: string }).id ?? null,
      },
    })

    // Keep only latest 50 versions
    const totalVersions = await prisma.pageVersion.count({ where: { pageId } })
    if (totalVersions > 50) {
      const oldest = await prisma.pageVersion.findMany({
        where: { pageId },
        orderBy: { versionNum: "asc" },
        take: totalVersions - 50,
        select: { id: true },
      })
      await prisma.pageVersion.deleteMany({
        where: { id: { in: oldest.map((v) => v.id) } },
      })
    }

    logActivity({
      tenantId: tenantId!,
      userId: (session.user as { id?: string }).id,
      userName: (session.user as { name?: string }).name,
      action: ActivityActions.PAGE_UPDATED,
      target: "page",
      targetId: pageId,
      metadata: { title: page.title, format: "v2" },
    })

    return NextResponse.json({
      success: true,
      savedAt: new Date().toISOString(),
      format: "v2",
    })
  }

  // Legacy v1: sections array format
  const { sections } = body as {
    sections: Array<{
      id: string
      blockType: string
      variant: string
      sortOrder: number
      content: Record<string, unknown>
      styles: Record<string, unknown>
      visibility: { desktop: boolean; tablet: boolean; mobile: boolean }
      isNew?: boolean
    }>
  }

  if (!Array.isArray(sections)) {
    return NextResponse.json(
      { error: "Invalid request: expected document or sections" },
      { status: 400 }
    )
  }

  const visibilityToString = (v: {
    desktop: boolean
    tablet: boolean
    mobile: boolean
  }) => {
    const parts: string[] = []
    if (v.desktop) parts.push("desktop")
    if (v.tablet) parts.push("tablet")
    if (v.mobile) parts.push("mobile")
    return parts.length === 3 ? "all" : parts.join(",")
  }

  const existingSections = await prisma.section.findMany({
    where: { pageId },
    select: { id: true },
  })
  const existingIds = new Set(existingSections.map((s) => s.id))
  const incomingIds = new Set(sections.map((s) => s.id))
  const toDelete = [...existingIds].filter((id) => !incomingIds.has(id))

  if (toDelete.length > 0) {
    await prisma.section.deleteMany({
      where: { id: { in: toDelete } },
    })
  }

  for (const section of sections) {
    const data = {
      blockType: section.blockType,
      variant: section.variant || "default",
      sortOrder: section.sortOrder,
      content: JSON.stringify(section.content),
      styles: JSON.stringify(section.styles),
      visibility: visibilityToString(
        section.visibility || { desktop: true, tablet: true, mobile: true }
      ),
    }

    try {
      await prisma.section.upsert({
        where: { id: section.id },
        create: { id: section.id, pageId, ...data },
        update: data,
      })
    } catch (err) {
      console.error(`Failed to upsert section ${section.id}:`, err)
    }
  }

  await prisma.page.update({
    where: { id: pageId },
    data: { updatedAt: new Date() },
  })

  return NextResponse.json({
    success: true,
    savedAt: new Date().toISOString(),
    format: "v1",
    sectionCount: sections.length,
  })
}
