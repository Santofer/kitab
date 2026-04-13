import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity, ActivityActions } from "@/lib/activity-log"

type RouteParams = { params: Promise<{ pageId: string }> }

// POST /api/pages/[pageId]/duplicate — Duplicate a page with all its sections
export async function POST(req: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { pageId } = await params

  // Fetch the original page with sections
  const original = await prisma.page.findFirst({
    where: {
      id: pageId,
      site: { tenantId: session.user.tenantId },
    },
    include: {
      sections: { orderBy: { sortOrder: "asc" } },
    },
  })

  if (!original) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 })
  }

  // Generate unique slug
  let newSlug = `${original.slug}-copy`
  let suffix = 1
  while (true) {
    const existing = await prisma.page.findFirst({
      where: { siteId: original.siteId, slug: newSlug },
    })
    if (!existing) break
    suffix++
    newSlug = `${original.slug}-copy-${suffix}`
  }

  // Create the duplicate page
  const newPage = await prisma.page.create({
    data: {
      siteId: original.siteId,
      title: `${original.title} (copie)`,
      slug: newSlug,
      pageType: original.pageType === "home" ? "custom" : original.pageType,
      languageCode: original.languageCode,
      isPublished: false, // Always start as draft
      sortOrder: original.sortOrder + 1,
      seoTitle: original.seoTitle,
      seoDescription: original.seoDescription,
      focusKeyword: original.focusKeyword,
      ogImage: original.ogImage,
      canonicalUrl: null, // Don't copy canonical URL
      robotsIndex: original.robotsIndex,
      robotsFollow: original.robotsFollow,
      structuredData: original.structuredData,
    },
  })

  // Duplicate all sections (including v2 document)
  if (original.sections.length > 0) {
    for (const section of original.sections) {
      // For v2 documents, remap all node IDs to avoid collisions
      let content = section.content
      if (section.blockType === "__v2_document__" && content) {
        try {
          const doc = JSON.parse(content)
          content = JSON.stringify(remapNodeIds(doc))
        } catch {
          // Keep original content if parsing fails
        }
      }

      await prisma.section.create({
        data: {
          pageId: newPage.id,
          blockType: section.blockType,
          variant: section.variant,
          sortOrder: section.sortOrder,
          content,
          styles: section.styles,
          visibility: section.visibility,
        },
      })
    }
  }

  // Log activity
  try {
    logActivity({
      tenantId: session.user.tenantId,
      userId: session.user.id || "",
      action: ActivityActions.PAGE_UPDATED,
      target: "PAGE",
      targetId: newPage.id,
      metadata: { duplicatedFrom: original.title },
    })
  } catch {}

  return NextResponse.json({
    id: newPage.id,
    title: newPage.title,
    slug: newPage.slug,
    pageType: newPage.pageType,
  })
}

/**
 * Remap all node IDs in a PageDocument to avoid collisions
 * when the duplicate page is edited alongside the original.
 */
function remapNodeIds(doc: { version: number; rootNodeIds: string[]; nodes: Record<string, unknown> }) {
  const idMap: Record<string, string> = {}

  // Generate new IDs for all nodes
  for (const oldId of Object.keys(doc.nodes)) {
    idMap[oldId] = crypto.randomUUID().slice(0, 12)
  }

  // Remap nodes
  const newNodes: Record<string, unknown> = {}
  for (const [oldId, node] of Object.entries(doc.nodes)) {
    const n = node as Record<string, unknown>
    const newId = idMap[oldId]
    newNodes[newId] = {
      ...n,
      id: newId,
      parentId: n.parentId ? idMap[n.parentId as string] || n.parentId : null,
      children: Array.isArray(n.children)
        ? (n.children as string[]).map((cid) => idMap[cid] || cid)
        : [],
    }
  }

  return {
    ...doc,
    rootNodeIds: doc.rootNodeIds.map((id) => idMap[id] || id),
    nodes: newNodes,
  }
}
