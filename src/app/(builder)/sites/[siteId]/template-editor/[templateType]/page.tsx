import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { TemplateBuilderWrapper } from "./template-builder-wrapper"
import type { PageDocument } from "@/types/editor-nodes"
import type { GlobalStyles } from "@/types"

interface TemplateEditorPageProps {
  params: Promise<{ siteId: string; templateType: string }>
}

const LABELS: Record<string, string> = {
  blog: "Template — Blog post",
  portfolio: "Template — Portfolio project",
  service: "Template — Service page",
}

export default async function TemplateEditorPage({ params }: TemplateEditorPageProps) {
  const session = await auth()
  if (!session?.user) {
    redirect("/login")
  }

  const { siteId, templateType } = await params

  if (!["blog", "portfolio", "service"].includes(templateType)) {
    redirect(`/sites/${siteId}/settings`)
  }

  const site = await prisma.site.findFirst({
    where: { id: siteId, tenantId: session.user.tenantId! },
  })

  if (!site) {
    redirect(`/sites`)
  }

  // Load the template document directly from DB (server component has direct access)
  const fieldMap: Record<string, string> = {
    blog: "blogDetailTemplate",
    portfolio: "portfolioDetailTemplate",
    service: "serviceDetailTemplate",
  }
  const field = fieldMap[templateType] as keyof typeof site
  const templateJson = site[field] as string | null

  let document: PageDocument = { version: 2, rootNodeIds: [], nodes: {} }
  if (templateJson) {
    try {
      document = JSON.parse(templateJson) as PageDocument
    } catch { /* use empty */ }
  }

  // Parse globalStyles
  let initialGlobalStyles: GlobalStyles | undefined
  if (site.globalStyles) {
    try {
      initialGlobalStyles = JSON.parse(site.globalStyles)
    } catch { /* ignore */ }
  }

  const pageName = LABELS[templateType] || "Template"
  const saveEndpoint = `/api/sites/${siteId}/templates/${templateType}`

  return (
    <TemplateBuilderWrapper
      siteId={siteId}
      templateType={templateType}
      pageName={pageName}
      initialDocument={document}
      siteName={site.name}
      initialGlobalStyles={initialGlobalStyles}
      saveEndpoint={saveEndpoint}
    />
  )
}
