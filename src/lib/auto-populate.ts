// ─────────────────────────────────────────────
// Shared auto-populate utility
// Builds a V2 document for dynamic page types (blog, portfolio, service)
// by extracting navbar/footer from the home page and inserting the
// appropriate dynamic element in between.
// ─────────────────────────────────────────────

import { prisma } from "@/lib/prisma"
import type { PageDocument, EditorNode } from "@/types/editor-nodes"

function uid(): string {
  return crypto.randomUUID().slice(0, 12)
}

function mkNode(
  id: string,
  type: EditorNode["type"],
  parentId: string | null,
  children: string[],
  styles: Record<string, string | number | undefined>,
  props: Record<string, unknown> = {},
  label?: string
): EditorNode {
  return { id, type, parentId, children, styles, props, label } as EditorNode
}

/** Recursively check if a node or descendant has a given type */
function hasDescendantOfType(
  nodeId: string,
  nodes: Record<string, EditorNode>,
  type: string
): boolean {
  const node = nodes[nodeId]
  if (!node) return false
  if (node.type === type) return true
  return node.children.some((cid) => hasDescendantOfType(cid, nodes, type))
}

/** Collect a node and all descendants into a flat map */
function collectNodeTree(
  nodeId: string,
  nodes: Record<string, EditorNode>,
  newParentId?: string | null
): Record<string, EditorNode> {
  const result: Record<string, EditorNode> = {}
  const node = nodes[nodeId]
  if (!node) return result
  result[nodeId] = {
    ...node,
    parentId: newParentId !== undefined ? newParentId : node.parentId,
  }
  for (const childId of node.children) {
    Object.assign(result, collectNodeTree(childId, nodes))
  }
  return result
}

const ELEMENT_TYPE_MAP: Record<string, EditorNode["type"]> = {
  blog: "blog-list",
  portfolio: "portfolio-grid",
  service: "services-list",
}

export async function buildAutoPopulatedDocument(
  siteId: string,
  title: string,
  pageType: "blog" | "portfolio" | "service"
): Promise<PageDocument | null> {
  // Load home page to extract navbar/footer
  const homePage = await prisma.page.findFirst({
    where: { siteId, pageType: "home" },
    include: { sections: { orderBy: { sortOrder: "asc" } } },
  })

  let navbarRootIds: string[] = []
  let footerRootIds: string[] = []
  let shellNodes: Record<string, EditorNode> = {}

  if (homePage) {
    const v2Section = homePage.sections.find(
      (s) => s.blockType === "__v2_document__"
    )
    if (v2Section?.content) {
      try {
        const homeDoc = JSON.parse(v2Section.content) as PageDocument
        if (homeDoc.version === 2 && homeDoc.rootNodeIds.length > 0) {
          // Find navbar root sections
          navbarRootIds = homeDoc.rootNodeIds.filter((id) =>
            hasDescendantOfType(id, homeDoc.nodes, "navbar")
          )

          // Find footer root sections
          const nonNavbar = homeDoc.rootNodeIds.filter(
            (id) => !navbarRootIds.includes(id)
          )
          if (nonNavbar.length > 0) {
            const footerCandidates = nonNavbar.filter((id) => {
              const node = homeDoc.nodes[id]
              return node?.label?.toLowerCase().includes("footer")
            })
            footerRootIds =
              footerCandidates.length > 0
                ? footerCandidates
                : [nonNavbar[nonNavbar.length - 1]]
          }

          // Collect navbar + footer node sub-trees
          for (const id of [...navbarRootIds, ...footerRootIds]) {
            Object.assign(
              shellNodes,
              collectNodeTree(id, homeDoc.nodes, null)
            )
          }
        }
      } catch {
        // Skip shell extraction if JSON is invalid
      }
    }
  }

  // Build the heading + dynamic element section
  const sectionId = uid()
  const containerId = uid()
  const headingId = uid()
  const elementId = uid()

  const elementType = ELEMENT_TYPE_MAP[pageType]

  const contentNodes: Record<string, EditorNode> = {
    [sectionId]: mkNode(sectionId, "section", null, [containerId], {
      backgroundColor: "var(--background, #ffffff)",
      paddingTop: "80px",
      paddingBottom: "80px",
      paddingLeft: "24px",
      paddingRight: "24px",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      width: "100%",
    }, {}, title),

    [containerId]: mkNode(containerId, "container", sectionId, [headingId, elementId], {
      display: "flex",
      flexDirection: "column",
      maxWidth: "1280px",
      width: "100%",
      gap: "40px",
    }),

    [headingId]: mkNode(headingId, "heading", containerId, [], {
      fontSize: "36px",
      fontWeight: "700",
      fontFamily: "var(--gs-font-heading, 'Inter', sans-serif)",
      color: "var(--foreground, #0a0a0a)",
      textAlign: "center",
    }, { text: title, tag: "h1" }),

    [elementId]: mkNode(elementId, elementType, containerId, [], {
      width: "100%",
    }, {}),
  }

  // Assemble root node IDs: navbar → content → footer
  const rootNodeIds = [
    ...navbarRootIds,
    sectionId,
    ...footerRootIds,
  ]

  const allNodes = { ...shellNodes, ...contentNodes }

  return {
    version: 2,
    rootNodeIds,
    nodes: allNodes,
  }
}
