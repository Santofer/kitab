"use client"

import dynamic from "next/dynamic"
import type { PageDocument } from "@/types/editor-nodes"
import type { GlobalStyles } from "@/types"

// DnD Kit generates different IDs on server vs client causing hydration mismatch.
// Loading the builder only on the client side avoids this entirely.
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
            Loading editor...
          </p>
        </div>
      </div>
    ),
  }
)

interface BuilderWrapperProps {
  pageId: string
  siteId: string
  pageName: string
  initialDocument: PageDocument
  siteName: string
  initialGlobalStyles?: GlobalStyles
  languageCode?: string
}

export function BuilderWrapper(props: BuilderWrapperProps) {
  return <PageBuilder {...props} />
}
