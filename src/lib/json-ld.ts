type SiteData = {
  name: string
  seoTitle?: string | null
  seoDescription?: string | null
  ogImage?: string | null
  schemaType?: string | null
}

type BlogPostData = {
  title: string
  seoDescription?: string | null
  excerpt?: string | null
  author?: string | null
  featuredImage?: string | null
  publishedAt?: Date | string | null
  updatedAt?: Date | string | null
}

export function generateWebsiteSchema(site: SiteData, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.seoTitle || site.name,
    description: site.seoDescription || undefined,
    url,
  }
}

export function generateOrganizationSchema(
  site: SiteData,
  url: string
) {
  const type = site.schemaType || "Organization"
  return {
    "@context": "https://schema.org",
    "@type": type,
    name: site.name,
    description: site.seoDescription || undefined,
    url,
    ...(site.ogImage ? { logo: site.ogImage } : {}),
  }
}

export function generateArticleSchema(
  post: BlogPostData,
  site: SiteData,
  url: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.seoDescription || post.excerpt || undefined,
    image: post.featuredImage || undefined,
    author: post.author
      ? { "@type": "Person", name: post.author }
      : undefined,
    publisher: {
      "@type": "Organization",
      name: site.name,
      ...(site.ogImage ? { logo: { "@type": "ImageObject", url: site.ogImage } } : {}),
    },
    datePublished: post.publishedAt
      ? new Date(post.publishedAt).toISOString()
      : undefined,
    dateModified: post.updatedAt
      ? new Date(post.updatedAt).toISOString()
      : undefined,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
  }
}

export function generateBreadcrumbSchema(
  items: { name: string; url: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  }
}
