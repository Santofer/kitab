"use client"

import { V2PageRenderer } from "./v2-page-renderer"
import { V2AnimationStyles } from "./v2-animation-styles"
import { V2ResponsiveStyles } from "./v2-responsive-styles"
import {
  DetailPageProvider,
  type BlogPostData,
  type PortfolioProjectData,
  type ServiceData,
  type DetailPageContextValue,
} from "@/lib/detail-page-context"
import type { PageDocument } from "@/types/editor-nodes"

interface DetailTemplateRendererProps {
  document: PageDocument
  siteId: string
  type: "blog" | "portfolio" | "service"
  blogPost?: BlogPostData
  portfolioProject?: PortfolioProjectData
  service?: ServiceData
}

export function DetailTemplateRenderer({
  document,
  siteId,
  type,
  blogPost,
  portfolioProject,
  service,
}: DetailTemplateRendererProps) {
  const contextValue: DetailPageContextValue = {
    type,
    blogPost,
    portfolioProject,
    service,
  }

  return (
    <DetailPageProvider value={contextValue}>
      <V2ResponsiveStyles document={document} />
      <V2PageRenderer document={document} siteId={siteId} />
    </DetailPageProvider>
  )
}
