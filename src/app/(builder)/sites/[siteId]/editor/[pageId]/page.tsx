import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { BuilderWrapper } from "@/components/editor/builder-wrapper"
import type { PageDocument } from "@/types/editor-nodes"
import { createPageDocument } from "@/types/editor-nodes"
import type { GlobalStyles } from "@/types"

interface BuilderPageProps {
  params: Promise<{ siteId: string; pageId: string }>
}

export default async function BuilderPage({ params }: BuilderPageProps) {
  const session = await auth()
  if (!session?.user) {
    redirect("/login")
  }

  const { siteId, pageId } = await params

  const page = await prisma.page.findUnique({
    where: { id: pageId },
    include: {
      sections: {
        orderBy: { sortOrder: "asc" },
      },
      site: true,
    },
  })

  if (!page || page.siteId !== siteId) {
    redirect(`/sites/${siteId}/pages`)
  }

  // Try to load v2 document format
  let document: PageDocument

  const v2Section = page.sections.find((s) => s.blockType === "__v2_document__")
  if (v2Section) {
    // v2 format: parse the full document from the single section's content
    try {
      document = JSON.parse(v2Section.content || "{}") as PageDocument
      if (document.version !== 2) {
        document = createPageDocument()
      }
    } catch {
      document = createPageDocument()
    }
  } else {
    // No v2 content — start with empty document
    document = createPageDocument()
  }

  // Parse globalStyles from the site record (server-side, synchronous)
  let initialGlobalStyles: GlobalStyles | undefined
  if (page.site.globalStyles) {
    try {
      initialGlobalStyles = typeof page.site.globalStyles === "string"
        ? JSON.parse(page.site.globalStyles)
        : page.site.globalStyles
    } catch {
      // ignore parse errors
    }
  }

  return (
    <BuilderWrapper
      pageId={pageId}
      siteId={siteId}
      pageName={page.title}
      initialDocument={document}
      siteName={page.site.name}
      initialGlobalStyles={initialGlobalStyles}
      languageCode={page.languageCode}
    />
  )
}
