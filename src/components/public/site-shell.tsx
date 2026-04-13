import { prisma } from "@/lib/prisma"
import type { PageDocument, EditorNode } from "@/types/editor-nodes"
import { SiteShellClient } from "./site-shell-client"
import { V2ResponsiveStyles } from "./v2-responsive-styles"

interface SiteShellProps {
  siteId: string
  children: React.ReactNode
  /** Skip rendering the header/navbar (when the page already contains one) */
  skipNavbar?: boolean
  /** Skip rendering the footer (when the page already contains one) */
  skipFooter?: boolean
}

/** Recursively check if a node or any descendant has the given type */
function hasDescendantOfType(
  nodeId: string,
  nodes: Record<string, EditorNode>,
  type: string
): boolean {
  const node = nodes[nodeId]
  if (!node) return false
  if (node.type === type) return true
  return node.children.some((childId) =>
    hasDescendantOfType(childId, nodes, type)
  )
}

/** Collect a node and all its descendants into a flat map */
function collectNodeTree(
  nodeId: string,
  nodes: Record<string, EditorNode>
): Record<string, EditorNode> {
  const result: Record<string, EditorNode> = {}
  const node = nodes[nodeId]
  if (!node) return result
  result[nodeId] = node
  for (const childId of node.children) {
    Object.assign(result, collectNodeTree(childId, nodes))
  }
  return result
}

/** Parse a JSON string into a PageDocument (or null if invalid) */
function parseDoc(json: string): PageDocument | null {
  try {
    const doc = JSON.parse(json) as PageDocument
    if (doc.version !== 2) return null
    return doc
  } catch {
    return null
  }
}

/** Parse a V2 document from a page's sections */
function getV2DocFromPage(sections: { blockType: string; content: string | null }[]): PageDocument | null {
  const v2Section = sections.find((s) => s.blockType === "__v2_document__")
  if (!v2Section?.content) return null
  try {
    const doc = JSON.parse(v2Section.content) as PageDocument
    if (doc.version !== 2) return null
    return doc
  } catch {
    return null
  }
}

/**
 * SiteShell — Server component that wraps detail/listing pages with the
 * site's navbar and footer.
 *
 * Priority:
 * 0. Site-level headerDocument / footerDocument (managed from editor's section switcher)
 * 1. Dedicated pages with pageType "header" / "footer" — full templates editable separately
 * 2. Fallback: extract navbar/footer sections from the home page's V2 document
 */
export async function SiteShell({ siteId, children, skipNavbar = false, skipFooter = false }: SiteShellProps) {
  // Fetch site-level header/footer documents
  const site = await prisma.site.findUnique({
    where: { id: siteId },
    select: { headerDocument: true, footerDocument: true },
  })

  // Priority 0: Use site-level header/footer documents (managed from editor's section switcher)
  const siteHeaderDoc = site?.headerDocument ? parseDoc(site.headerDocument) : null
  const siteFooterDoc = site?.footerDocument ? parseDoc(site.footerDocument) : null

  if (siteHeaderDoc || siteFooterDoc) {
    const shellNodes: Record<string, EditorNode> = {}
    const navbarRootIds: string[] = []
    const footerRootIds: string[] = []

    if (!skipNavbar && siteHeaderDoc && siteHeaderDoc.rootNodeIds.length > 0) {
      for (const id of siteHeaderDoc.rootNodeIds) {
        Object.assign(shellNodes, collectNodeTree(id, siteHeaderDoc.nodes))
        navbarRootIds.push(id)
      }
    }

    if (!skipFooter && siteFooterDoc && siteFooterDoc.rootNodeIds.length > 0) {
      for (const id of siteFooterDoc.rootNodeIds) {
        Object.assign(shellNodes, collectNodeTree(id, siteFooterDoc.nodes))
        footerRootIds.push(id)
      }
    }

    if (navbarRootIds.length > 0 || footerRootIds.length > 0) {
      const shellDoc: PageDocument = {
        version: 2,
        rootNodeIds: [...navbarRootIds, ...footerRootIds],
        nodes: shellNodes,
      }

      return (
        <>
          <V2ResponsiveStyles document={shellDoc} />
          <SiteShellClient
            shellDoc={shellDoc}
            navbarRootIds={navbarRootIds}
            footerRootIds={footerRootIds}
            siteId={siteId}
          >
            {children}
          </SiteShellClient>
        </>
      )
    }
  }

  // Priority 1: Try dedicated header/footer pages
  const [headerPage, footerPage] = await Promise.all([
    prisma.page.findFirst({
      where: { siteId, pageType: "header" },
      include: { sections: { orderBy: { sortOrder: "asc" } } },
    }),
    prisma.page.findFirst({
      where: { siteId, pageType: "footer" },
      include: { sections: { orderBy: { sortOrder: "asc" } } },
    }),
  ])

  const headerDoc = headerPage ? getV2DocFromPage(headerPage.sections) : null
  const footerDoc = footerPage ? getV2DocFromPage(footerPage.sections) : null

  // If we have at least one dedicated template, use them
  if (headerDoc || footerDoc) {
    const shellNodes: Record<string, EditorNode> = {}
    const navbarRootIds: string[] = []
    const footerRootIds: string[] = []

    if (!skipNavbar && headerDoc && headerDoc.rootNodeIds.length > 0) {
      for (const id of headerDoc.rootNodeIds) {
        Object.assign(shellNodes, collectNodeTree(id, headerDoc.nodes))
        navbarRootIds.push(id)
      }
    }

    if (!skipFooter && footerDoc && footerDoc.rootNodeIds.length > 0) {
      for (const id of footerDoc.rootNodeIds) {
        Object.assign(shellNodes, collectNodeTree(id, footerDoc.nodes))
        footerRootIds.push(id)
      }
    }

    if (navbarRootIds.length === 0 && footerRootIds.length === 0) {
      return <>{children}</>
    }

    const shellDoc: PageDocument = {
      version: 2,
      rootNodeIds: [...navbarRootIds, ...footerRootIds],
      nodes: shellNodes,
    }

    return (
      <>
        <V2ResponsiveStyles document={shellDoc} />
        <SiteShellClient
          shellDoc={shellDoc}
          navbarRootIds={navbarRootIds}
          footerRootIds={footerRootIds}
          siteId={siteId}
        >
          {children}
        </SiteShellClient>
      </>
    )
  }

  // ── Fallback: extract navbar/footer from home page ──
  const homePage = await prisma.page.findFirst({
    where: { siteId, pageType: "home" },
    include: { sections: { orderBy: { sortOrder: "asc" } } },
  })

  if (!homePage) return <>{children}</>

  const doc = getV2DocFromPage(homePage.sections)
  if (!doc || doc.rootNodeIds.length === 0) return <>{children}</>

  // Identify navbar root sections (root nodes containing a "navbar" type descendant)
  const navbarRootIds = skipNavbar ? [] : doc.rootNodeIds.filter((id) =>
    hasDescendantOfType(id, doc.nodes, "navbar")
  )

  // Identify footer root sections
  const nonNavbarRootIds = doc.rootNodeIds.filter(
    (id) => !navbarRootIds.includes(id)
  )
  let footerRootIds: string[] = []

  if (!skipFooter && nonNavbarRootIds.length > 0) {
    // Check for sections explicitly labeled as "footer"
    const footerCandidates = nonNavbarRootIds.filter((id) => {
      const node = doc.nodes[id]
      return node?.label?.toLowerCase().includes("footer")
    })

    if (footerCandidates.length > 0) {
      footerRootIds = footerCandidates
    } else {
      // Heuristic: last root section is the footer
      footerRootIds = [nonNavbarRootIds[nonNavbarRootIds.length - 1]]
    }
  }

  if (navbarRootIds.length === 0 && footerRootIds.length === 0) {
    return <>{children}</>
  }

  // Collect all nodes needed for the shell (navbar + footer sub-trees)
  const shellNodes: Record<string, EditorNode> = {}
  for (const id of [...navbarRootIds, ...footerRootIds]) {
    Object.assign(shellNodes, collectNodeTree(id, doc.nodes))
  }

  const shellDoc: PageDocument = {
    version: 2,
    rootNodeIds: [...navbarRootIds, ...footerRootIds],
    nodes: shellNodes,
  }

  return (
    <>
      <V2ResponsiveStyles document={shellDoc} />
      <SiteShellClient
        shellDoc={shellDoc}
        navbarRootIds={navbarRootIds}
        footerRootIds={footerRootIds}
        siteId={siteId}
      >
        {children}
      </SiteShellClient>
    </>
  )
}
