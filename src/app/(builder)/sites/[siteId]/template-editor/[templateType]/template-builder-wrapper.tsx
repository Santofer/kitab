"use client"

import { useEffect, useRef } from "react"
import dynamic from "next/dynamic"
import type { PageDocument } from "@/types/editor-nodes"
import type { GlobalStyles } from "@/types"
import { setSaveEndpoint } from "@/lib/save-endpoint"

const PageBuilder = dynamic(
  () =>
    import("@/components/editor/page-builder").then((mod) => mod.PageBuilder),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">
            Chargement de l&apos;editor de template...
          </p>
        </div>
      </div>
    ),
  }
)

interface TemplateBuilderWrapperProps {
  siteId: string
  templateType: string
  pageName: string
  initialDocument: PageDocument
  siteName: string
  initialGlobalStyles?: GlobalStyles
  saveEndpoint: string
}

export function TemplateBuilderWrapper({
  siteId,
  templateType,
  pageName,
  initialDocument,
  siteName,
  initialGlobalStyles,
  saveEndpoint: endpoint,
}: TemplateBuilderWrapperProps) {
  // Set the custom save endpoint synchronously BEFORE any child component mounts
  // This prevents auto-save from firing with the wrong endpoint
  const endpointSet = useRef(false)
  if (!endpointSet.current) {
    setSaveEndpoint(endpoint)
    endpointSet.current = true
  }

  // Clean up on unmount
  useEffect(() => {
    return () => {
      setSaveEndpoint(null)
    }
  }, [endpoint])

  return (
    <PageBuilder
      pageId={`template-${templateType}`}
      siteId={siteId}
      pageName={pageName}
      initialDocument={initialDocument}
      siteName={siteName}
      initialGlobalStyles={initialGlobalStyles}
    />
  )
}
