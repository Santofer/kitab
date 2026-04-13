export interface PageExportV1 {
  version: 1
  exportedAt: string
  page: {
    title: string
    slug: string
    pageType: string
    seoTitle?: string | null
    seoDescription?: string | null
    focusKeyword?: string | null
    ogImage?: string | null
    canonicalUrl?: string | null
    robotsIndex?: boolean
    robotsFollow?: boolean
  }
  sections: Array<{
    blockType: string
    variant: string | null
    sortOrder: number
    content: string // JSON string
    styles: string // JSON string
    visibility: string
  }>
}
