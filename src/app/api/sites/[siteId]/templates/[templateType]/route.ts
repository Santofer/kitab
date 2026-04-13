import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { buildAutoPopulatedDocument } from "@/lib/auto-populate"
import type { PageDocument, EditorNode } from "@/types/editor-nodes"

type RouteParams = { params: Promise<{ siteId: string; templateType: string }> }

const VALID_TYPES = ["blog", "portfolio", "service"] as const
type TemplateType = (typeof VALID_TYPES)[number]

const FIELD_MAP: Record<TemplateType, "blogDetailTemplate" | "portfolioDetailTemplate" | "serviceDetailTemplate"> = {
  blog: "blogDetailTemplate",
  portfolio: "portfolioDetailTemplate",
  service: "serviceDetailTemplate",
}

const CONTENT_ELEMENT_MAP: Record<TemplateType, EditorNode["type"]> = {
  blog: "blog-content",
  portfolio: "portfolio-content",
  service: "service-content",
}

const LABEL_MAP: Record<TemplateType, string> = {
  blog: "Article de blog",
  portfolio: "Projet portfolio",
  service: "Service",
}

function uid(): string {
  return crypto.randomUUID().slice(0, 12)
}

/** Build a default detail template: navbar + content element + footer */
async function buildDefaultDetailTemplate(
  siteId: string,
  templateType: TemplateType
): Promise<PageDocument> {
  // Try to extract navbar/footer from the auto-populate utility
  const baseDoc = await buildAutoPopulatedDocument(
    siteId,
    LABEL_MAP[templateType],
    templateType
  )

  if (baseDoc) {
    // Replace the heading + dynamic list element with the content slot element
    // Find the content section (not navbar/footer)
    const navbarIds = new Set<string>()
    const footerIds = new Set<string>()

    for (const rootId of baseDoc.rootNodeIds) {
      const node = baseDoc.nodes[rootId]
      if (!node) continue
      // Check if this subtree has a navbar
      if (hasDescendant(rootId, baseDoc.nodes, "navbar")) {
        navbarIds.add(rootId)
      }
    }

    // Last non-navbar root is likely footer
    const nonNavbar = baseDoc.rootNodeIds.filter((id) => !navbarIds.has(id))
    if (nonNavbar.length > 1) {
      footerIds.add(nonNavbar[nonNavbar.length - 1])
    }

    // Build a new content section with the content slot element
    const sectionId = uid()
    const containerId = uid()
    const elementId = uid()

    const contentElement = CONTENT_ELEMENT_MAP[templateType]

    const newNodes: Record<string, EditorNode> = {
      [sectionId]: {
        id: sectionId,
        type: "section",
        parentId: null,
        children: [containerId],
        styles: {
          backgroundColor: "var(--background, #ffffff)",
          paddingTop: "60px",
          paddingBottom: "80px",
          paddingLeft: "24px",
          paddingRight: "24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width: "100%",
        },
        props: {},
        label: "Content",
      } as EditorNode,
      [containerId]: {
        id: containerId,
        type: "container",
        parentId: sectionId,
        children: [elementId],
        styles: {
          display: "flex",
          flexDirection: "column",
          maxWidth: "1280px",
          width: "100%",
        },
        props: {},
      } as EditorNode,
      [elementId]: {
        id: elementId,
        type: contentElement,
        parentId: containerId,
        children: [],
        styles: { width: "100%", margin: "0 auto" },
        props: {},
      } as EditorNode,
    }

    // Rebuild: keep navbar nodes, replace content section, keep footer nodes
    const navbarRootIds = baseDoc.rootNodeIds.filter((id) => navbarIds.has(id))
    const footerRootIds = baseDoc.rootNodeIds.filter((id) => footerIds.has(id))

    // Keep navbar + footer node trees from base doc
    const keepNodes: Record<string, EditorNode> = {}
    for (const id of [...navbarRootIds, ...footerRootIds]) {
      collectTree(id, baseDoc.nodes, keepNodes)
    }

    return {
      version: 2,
      rootNodeIds: [...navbarRootIds, sectionId, ...footerRootIds],
      nodes: { ...keepNodes, ...newNodes },
    }
  }

  // Fallback: just the content element
  const sectionId = uid()
  const elementId = uid()
  return {
    version: 2,
    rootNodeIds: [sectionId],
    nodes: {
      [sectionId]: {
        id: sectionId,
        type: "section",
        parentId: null,
        children: [elementId],
        styles: {
          paddingTop: "60px",
          paddingBottom: "80px",
          paddingLeft: "24px",
          paddingRight: "24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width: "100%",
        },
        props: {},
      } as EditorNode,
      [elementId]: {
        id: elementId,
        type: CONTENT_ELEMENT_MAP[templateType],
        parentId: sectionId,
        children: [],
        styles: { width: "100%", maxWidth: "768px", margin: "0 auto" },
        props: {},
      } as EditorNode,
    },
  }
}

function hasDescendant(nodeId: string, nodes: Record<string, EditorNode>, type: string): boolean {
  const node = nodes[nodeId]
  if (!node) return false
  if (node.type === type) return true
  return node.children.some((cid) => hasDescendant(cid, nodes, type))
}

function collectTree(nodeId: string, nodes: Record<string, EditorNode>, result: Record<string, EditorNode>) {
  const node = nodes[nodeId]
  if (!node) return
  result[nodeId] = node
  for (const childId of node.children) {
    collectTree(childId, nodes, result)
  }
}

// GET /api/sites/[siteId]/templates/[templateType]
// Returns the template document, creating a default if none exists
export async function GET(req: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { siteId, templateType } = await params

  if (!VALID_TYPES.includes(templateType as TemplateType)) {
    return NextResponse.json({ error: "Invalid template type" }, { status: 400 })
  }

  const site = await prisma.site.findFirst({
    where: { id: siteId, tenantId: session.user.tenantId },
  })
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  const field = FIELD_MAP[templateType as TemplateType]
  const templateJson = site[field]

  if (templateJson) {
    try {
      const doc = JSON.parse(templateJson) as PageDocument
      return NextResponse.json(doc)
    } catch {
      // Fall through to generate default
    }
  }

  // Generate default template
  const defaultDoc = await buildDefaultDetailTemplate(siteId, templateType as TemplateType)

  // Save it
  await prisma.site.update({
    where: { id: siteId },
    data: { [field]: JSON.stringify(defaultDoc) },
  })

  return NextResponse.json(defaultDoc)
}

// PUT /api/sites/[siteId]/templates/[templateType]
// Save the template document
export async function PUT(req: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { siteId, templateType } = await params

  if (!VALID_TYPES.includes(templateType as TemplateType)) {
    return NextResponse.json({ error: "Invalid template type" }, { status: 400 })
  }

  const site = await prisma.site.findFirst({
    where: { id: siteId, tenantId: session.user.tenantId },
  })
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  const body = await req.json()
  const field = FIELD_MAP[templateType as TemplateType]

  await prisma.site.update({
    where: { id: siteId },
    data: { [field]: JSON.stringify(body) },
  })

  return NextResponse.json({ success: true })
}
