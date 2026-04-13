import { headers } from "next/headers"
import { prisma } from "@/lib/prisma"

// ISR: revalidate published pages every 60 seconds
export const revalidate = 60
import { resolveSite as resolveSiteFromHost } from "@/lib/tenant"
import { notFound } from "next/navigation"
import { BlogListing } from "@/components/public/blog-listing"
import { BlogPostRenderer } from "@/components/public/blog-post"
import { PortfolioListing } from "@/components/public/portfolio-listing"
import { PortfolioProjectRenderer } from "@/components/public/portfolio-project"
import { ServiceListing } from "@/components/public/service-listing"
import { ServiceDetailRenderer } from "@/components/public/service-detail"
import { SiteShell } from "@/components/public/site-shell"
import { V2PageRenderer } from "@/components/public/v2-page-renderer"
import { V2ResponsiveStyles } from "@/components/public/v2-responsive-styles"
import {
  generateOrganizationSchema,
  generateArticleSchema,
  generateBreadcrumbSchema,
} from "@/lib/json-ld"
import { GlobalStylesInjector } from "@/components/public/global-styles-injector"
import { PreviewBanner } from "@/components/public/preview-banner"
import { LanguageSwitcher } from "@/components/public/language-switcher"
import { AnalyticsTracker } from "@/components/public/analytics-tracker"
import { PageCustomCode } from "@/components/public/page-custom-code"
import { CustomScripts } from "@/components/public/custom-scripts"
import { DetailTemplateRenderer } from "@/components/public/detail-template-renderer"
import type { Metadata } from "next"
import type { GlobalStyles } from "@/types"
import type { PageDocument } from "@/types/editor-nodes"

type Props = {
  params: Promise<{ slug: string[] }>
  searchParams: Promise<{ preview?: string; lang?: string }>
}

function resolveLanguage(searchParams: { lang?: string }, site: { defaultLanguage: string }): string {
  if (searchParams.lang) return searchParams.lang
  return site.defaultLanguage
}

async function resolveTenantAndSite(previewToken?: string) {
  const headersList = await headers()
  const tenantHost = headersList.get("x-tenant-host")

  // If no tenant host header (e.g. localhost admin), try resolving from preview token
  if (!tenantHost) {
    if (previewToken) {
      const result = await resolveSiteFromPreviewToken(previewToken)
      if (result) {
        return { tenant: null, site: result.site, host: "localhost:3000", previewPage: result.page }
      }
    }
    notFound()
  }

  // Use the unified site resolution (site-level domains → tenant-level fallback)
  const resolved = await resolveSiteFromHost(tenantHost)
  if (!resolved) {
    notFound()
  }

  const site = await prisma.site.findFirst({
    where: { id: resolved.siteId },
  })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { tenant: null, site, host: tenantHost, previewPage: null as any }
}

function buildSiteUrl(host: string) {
  const proto = host.includes("localhost") ? "http" : "https"
  return `${proto}://${host}`
}

async function validatePreviewToken(token: string | undefined): Promise<boolean> {
  if (!token) return false
  const record = await prisma.previewToken.findUnique({
    where: { token },
  })
  if (!record) return false
  return record.expiresAt > new Date()
}

// Resolve site + page directly from a preview token (token → page → site)
// Returns both so we can render the exact page tied to the token
async function resolveSiteFromPreviewToken(token: string) {
  const record = await prisma.previewToken.findUnique({
    where: { token },
    include: {
      page: {
        include: {
          site: true,
          sections: { orderBy: { sortOrder: "asc" } },
        },
      },
    },
  })
  if (!record || record.expiresAt <= new Date()) return null
  return { site: record.page.site, page: record.page }
}

function resolveGlobalStyles(site: { globalStyles?: string | null; designPreset?: string | null }): GlobalStyles {
  let gs: GlobalStyles = {}
  if (site.globalStyles) {
    try {
      gs = JSON.parse(site.globalStyles)
    } catch {
      gs = {}
    }
  }
  return gs
}

function renderCustomScripts(site: { customHeadScripts?: string | null; customBodyScripts?: string | null; gaId?: string | null; gtmId?: string | null; metaPixelId?: string | null }) {
  if (!site.customHeadScripts && !site.customBodyScripts && !site.gaId && !site.gtmId && !site.metaPixelId) return null
  return (
    <CustomScripts
      headScripts={site.customHeadScripts}
      bodyScripts={site.customBodyScripts}
      gaId={site.gaId}
      gtmId={site.gtmId}
      metaPixelId={site.metaPixelId}
    />
  )
}

// ─────────────────────────────────────────────
// generateMetadata
// ─────────────────────────────────────────────
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params
  const sp = await searchParams
  const isPreview = await validatePreviewToken(sp?.preview)
  const { site, host } = await resolveTenantAndSite(sp?.preview)
  if (!site) return {}

  const lang = resolveLanguage(sp, site)

  // Preview mode: noindex
  if (isPreview) {
    return { robots: { index: false, follow: false } }
  }

  const siteUrl = buildSiteUrl(host)
  const slugParts = slug || []
  const titlePattern = site.seoTitlePattern || "{page_title} | {site_title}"

  function applyPattern(pageTitle: string) {
    return titlePattern
      .replace("{page_title}", pageTitle)
      .replace("{site_title}", site!.seoTitle || site!.name)
  }

  const baseMeta: Metadata = {
    ...(site.favicon ? { icons: { icon: site.favicon } } : {}),
    ...(site.googleVerification
      ? { verification: { google: site.googleVerification } }
      : {}),
  }

  // Blog tag page
  if (slugParts[0] === "blog" && slugParts[1] === "tag" && slugParts.length === 3) {
    const tagName = decodeURIComponent(slugParts[2])
    const title = applyPattern(`Tag : ${tagName}`)
    return { ...baseMeta, title, description: `Articles avec le tag "${tagName}"`, openGraph: { title, url: `${siteUrl}/blog/tag/${slugParts[2]}` } }
  }

  // Blog category page
  if (slugParts[0] === "blog" && slugParts[1] === "category" && slugParts.length === 3) {
    const categoryName = decodeURIComponent(slugParts[2])
    const title = applyPattern(`Category : ${categoryName}`)
    return { ...baseMeta, title, description: `Articles dans la category "${categoryName}"`, openGraph: { title, url: `${siteUrl}/blog/category/${slugParts[2]}` } }
  }

  // Portfolio tag page
  if (slugParts[0] === "portfolio" && slugParts[1] === "tag" && slugParts.length === 3) {
    const tagName = decodeURIComponent(slugParts[2])
    const title = applyPattern(`Tag : ${tagName}`)
    return { ...baseMeta, title, description: `Projets avec le tag "${tagName}"`, openGraph: { title, url: `${siteUrl}/portfolio/tag/${slugParts[2]}` } }
  }

  // Portfolio client page
  if (slugParts[0] === "portfolio" && slugParts[1] === "client" && slugParts.length === 3) {
    const clientName = decodeURIComponent(slugParts[2])
    const title = applyPattern(`Client : ${clientName}`)
    return { ...baseMeta, title, description: `Projects completed for ${clientName}`, openGraph: { title, url: `${siteUrl}/portfolio/client/${slugParts[2]}` } }
  }

  // Portfolio category page
  if (slugParts[0] === "portfolio" && slugParts[1] === "category" && slugParts.length === 3) {
    const categoryName = decodeURIComponent(slugParts[2])
    const title = applyPattern(`Category : ${categoryName}`)
    return { ...baseMeta, title, description: `Projets dans la category "${categoryName}"`, openGraph: { title, url: `${siteUrl}/portfolio/category/${slugParts[2]}` } }
  }

  // Services tag page
  if (slugParts[0] === "services" && slugParts[1] === "tag" && slugParts.length === 3) {
    const tagName = decodeURIComponent(slugParts[2])
    const title = applyPattern(`Tag : ${tagName}`)
    return { ...baseMeta, title, description: `Services avec le tag "${tagName}"`, openGraph: { title, url: `${siteUrl}/services/tag/${slugParts[2]}` } }
  }

  // Services category page
  if (slugParts[0] === "services" && slugParts[1] === "category" && slugParts.length === 3) {
    const categoryName = decodeURIComponent(slugParts[2])
    const title = applyPattern(`Category : ${categoryName}`)
    return { ...baseMeta, title, description: `Services dans la category "${categoryName}"`, openGraph: { title, url: `${siteUrl}/services/category/${slugParts[2]}` } }
  }

  // Blog individual post
  if (slugParts[0] === "blog" && slugParts.length === 2) {
    const post = await prisma.blogPost.findFirst({
      where: { siteId: site.id, slug: slugParts[1], isPublished: true, languageCode: lang },
    })
    if (!post) return baseMeta
    const title = post.seoTitle || applyPattern(post.title)
    const description = post.seoDescription || post.excerpt || undefined
    const ogImg = post.ogImage || site.ogImage || undefined
    return {
      ...baseMeta,
      title,
      description,
      openGraph: {
        title,
        description,
        type: "article",
        url: `${siteUrl}/blog/${post.slug}`,
        ...(ogImg ? { images: [ogImg] } : {}),
      },
    }
  }

  // Portfolio individual project
  if (slugParts[0] === "portfolio" && slugParts.length === 2) {
    const project = await prisma.portfolioProject.findFirst({
      where: { siteId: site.id, slug: slugParts[1], isPublished: true },
    })
    if (!project) return baseMeta
    const title = applyPattern(project.title)
    const description = project.shortDescription || undefined
    const ogImg = project.featuredImage || site.ogImage || undefined
    return {
      ...baseMeta,
      title,
      description,
      openGraph: {
        title,
        description,
        url: `${siteUrl}/portfolio/${project.slug}`,
        ...(ogImg ? { images: [ogImg] } : {}),
      },
    }
  }

  // Service individual page
  if (slugParts[0] === "services" && slugParts.length === 2) {
    const service = await prisma.service.findFirst({
      where: { siteId: site.id, slug: slugParts[1], isPublished: true },
    })
    if (!service) return baseMeta
    const title = service.seoTitle || applyPattern(service.title)
    const description = service.seoDescription || service.shortDescription || undefined
    const ogImg = service.ogImage || service.featuredImage || site.ogImage || undefined
    return {
      ...baseMeta,
      title,
      description,
      openGraph: {
        title,
        description,
        url: `${siteUrl}/services/${service.slug}`,
        ...(ogImg ? { images: [ogImg] } : {}),
      },
    }
  }

  // Standard page
  const pageSlug = slugParts.length ? slugParts.join("/") : "index"
  let page = await prisma.page.findFirst({
    where: { siteId: site.id, slug: pageSlug, isPublished: true, languageCode: lang },
  })
  if (!page && (pageSlug === "index" || pageSlug === "")) {
    page = await prisma.page.findFirst({
      where: { siteId: site.id, pageType: "home", isPublished: true, languageCode: lang },
    })
  }
  if (!page) return baseMeta

  const title = page.seoTitle || applyPattern(page.title)
  const description = page.seoDescription || site.seoDescription || undefined
  const ogImg = page.ogImage || site.ogImage || undefined
  const canonical =
    page.canonicalUrl ||
    `${siteUrl}/${page.slug === "index" ? "" : page.slug}`

  const robots: Metadata["robots"] = {
    index: page.robotsIndex,
    follow: page.robotsFollow,
  }

  return {
    ...baseMeta,
    title,
    description,
    alternates: { canonical },
    robots,
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: site.name,
      ...(ogImg ? { images: [ogImg] } : {}),
    },
  }
}

// ─────────────────────────────────────────────
// JSON-LD component
// ─────────────────────────────────────────────
function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

// ─────────────────────────────────────────────
// Page component
// ─────────────────────────────────────────────
export default async function PublishedSitePage({ params, searchParams }: Props) {
  const { slug } = await params
  const sp = await searchParams
  const isPreview = await validatePreviewToken(sp?.preview)
  const { site, host, previewPage } = await resolveTenantAndSite(sp?.preview)

  if (!site) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">
            Site en construction
          </h1>
          <p className="text-gray-600 mt-2">
            This site will be available soon.
          </p>
        </div>
      </div>
    )
  }

  const lang = resolveLanguage(sp, site)
  const availableLanguages = site.availableLanguages
    ? site.availableLanguages.split(",").map((l: string) => l.trim()).filter(Boolean)
    : [site.defaultLanguage]

  const siteUrl = buildSiteUrl(host)
  const globalStyles = resolveGlobalStyles(site)
  const pageSlug = slug?.length ? slug.join("/") : "index"
  const slugParts = slug || []
  // Build the publish filter: skip isPublished check in preview mode
  const publishFilter = isPreview ? {} : { isPublished: true as const }

  // ─────────────────────────────────────────────
  // Tag / Category / Client listing pages
  // ─────────────────────────────────────────────

  // /blog/tag/{tag}
  if (slugParts[0] === "blog" && slugParts[1] === "tag" && slugParts.length === 3) {
    const tagName = decodeURIComponent(slugParts[2])
    const posts = await prisma.blogPost.findMany({
      where: { siteId: site.id, isPublished: true, tags: { contains: tagName }, languageCode: lang },
      orderBy: { publishedAt: "desc" },
    })
    return (
      <div className="min-h-screen">
        <GlobalStylesInjector globalStyles={globalStyles} />
        <SiteShell siteId={site.id}>
          <BlogListing posts={posts} basePath="/blog" title={`Tag : ${tagName}`} />
        </SiteShell>
        <AnalyticsTracker siteId={site.id} pageSlug={`blog/tag/${slugParts[2]}`} />
      </div>
    )
  }

  // /blog/category/{category}
  if (slugParts[0] === "blog" && slugParts[1] === "category" && slugParts.length === 3) {
    const categoryName = decodeURIComponent(slugParts[2])
    const posts = await prisma.blogPost.findMany({
      where: { siteId: site.id, isPublished: true, category: categoryName, languageCode: lang },
      orderBy: { publishedAt: "desc" },
    })
    return (
      <div className="min-h-screen">
        <GlobalStylesInjector globalStyles={globalStyles} />
        <SiteShell siteId={site.id}>
          <BlogListing posts={posts} basePath="/blog" title={`Category : ${categoryName}`} />
        </SiteShell>
        <AnalyticsTracker siteId={site.id} pageSlug={`blog/category/${slugParts[2]}`} />
      </div>
    )
  }

  // /portfolio/tag/{tag}
  if (slugParts[0] === "portfolio" && slugParts[1] === "tag" && slugParts.length === 3) {
    const tagName = decodeURIComponent(slugParts[2])
    const projects = await prisma.portfolioProject.findMany({
      where: { siteId: site.id, isPublished: true, tags: { contains: tagName } },
      orderBy: { sortOrder: "asc" },
    })
    return (
      <div className="min-h-screen">
        <GlobalStylesInjector globalStyles={globalStyles} />
        <SiteShell siteId={site.id}>
          <PortfolioListing projects={projects} basePath="/portfolio" title={`Tag : ${tagName}`} />
        </SiteShell>
        <AnalyticsTracker siteId={site.id} pageSlug={`portfolio/tag/${slugParts[2]}`} />
      </div>
    )
  }

  // /portfolio/client/{client}
  if (slugParts[0] === "portfolio" && slugParts[1] === "client" && slugParts.length === 3) {
    const clientName = decodeURIComponent(slugParts[2])
    const projects = await prisma.portfolioProject.findMany({
      where: { siteId: site.id, isPublished: true, clientName: clientName },
      orderBy: { sortOrder: "asc" },
    })
    return (
      <div className="min-h-screen">
        <GlobalStylesInjector globalStyles={globalStyles} />
        <SiteShell siteId={site.id}>
          <PortfolioListing projects={projects} basePath="/portfolio" title={`Client : ${clientName}`} />
        </SiteShell>
        <AnalyticsTracker siteId={site.id} pageSlug={`portfolio/client/${slugParts[2]}`} />
      </div>
    )
  }

  // /portfolio/category/{category}
  if (slugParts[0] === "portfolio" && slugParts[1] === "category" && slugParts.length === 3) {
    const categoryName = decodeURIComponent(slugParts[2])
    const projects = await prisma.portfolioProject.findMany({
      where: { siteId: site.id, isPublished: true, category: categoryName },
      orderBy: { sortOrder: "asc" },
    })
    return (
      <div className="min-h-screen">
        <GlobalStylesInjector globalStyles={globalStyles} />
        <SiteShell siteId={site.id}>
          <PortfolioListing projects={projects} basePath="/portfolio" title={`Category : ${categoryName}`} />
        </SiteShell>
        <AnalyticsTracker siteId={site.id} pageSlug={`portfolio/category/${slugParts[2]}`} />
      </div>
    )
  }

  // /services/tag/{tag}
  if (slugParts[0] === "services" && slugParts[1] === "tag" && slugParts.length === 3) {
    const tagName = decodeURIComponent(slugParts[2])
    const services = await prisma.service.findMany({
      where: { siteId: site.id, isPublished: true, tags: { contains: tagName } },
      orderBy: { sortOrder: "asc" },
    })
    return (
      <div className="min-h-screen">
        <GlobalStylesInjector globalStyles={globalStyles} />
        <SiteShell siteId={site.id}>
          <ServiceListing services={services} basePath="/services" title={`Tag : ${tagName}`} />
        </SiteShell>
        <AnalyticsTracker siteId={site.id} pageSlug={`services/tag/${slugParts[2]}`} />
      </div>
    )
  }

  // /services/category/{category}
  if (slugParts[0] === "services" && slugParts[1] === "category" && slugParts.length === 3) {
    const categoryName = decodeURIComponent(slugParts[2])
    const services = await prisma.service.findMany({
      where: { siteId: site.id, isPublished: true, category: categoryName },
      orderBy: { sortOrder: "asc" },
    })
    return (
      <div className="min-h-screen">
        <GlobalStylesInjector globalStyles={globalStyles} />
        <SiteShell siteId={site.id}>
          <ServiceListing services={services} basePath="/services" title={`Category : ${categoryName}`} />
        </SiteShell>
        <AnalyticsTracker siteId={site.id} pageSlug={`services/category/${slugParts[2]}`} />
      </div>
    )
  }

  // ─────────────────────────────────────────────
  // Blog individual post: /blog/{post-slug}
  // ─────────────────────────────────────────────
  if (slugParts[0] === "blog" && slugParts.length === 2) {
    const postSlug = slugParts[1]
    let post = await prisma.blogPost.findFirst({
      where: {
        siteId: site.id,
        slug: postSlug,
        ...publishFilter,
        languageCode: lang,
      },
    })
    // Fallback: if not found with specific language, try without language filter
    if (!post) {
      post = await prisma.blogPost.findFirst({
        where: {
          siteId: site.id,
          slug: postSlug,
          ...publishFilter,
        },
      })
    }
    if (!post) {
      notFound()
    }

    const articleSchema = generateArticleSchema(
      post,
      site,
      `${siteUrl}/blog/${post.slug}`
    )
    const breadcrumb = generateBreadcrumbSchema([
      { name: "Accueil", url: siteUrl },
      { name: "Blog", url: `${siteUrl}/blog` },
      { name: post.title, url: `${siteUrl}/blog/${post.slug}` },
    ])

    // Check for custom blog detail template
    if (site.blogDetailTemplate) {
      try {
        const templateDoc = JSON.parse(site.blogDetailTemplate) as PageDocument
        if (templateDoc.version === 2 && templateDoc.rootNodeIds.length > 0) {
          const templateHasNavbar = Object.values(templateDoc.nodes).some(n => n.type === "navbar")
          return (
            <div className="min-h-screen">
              <GlobalStylesInjector globalStyles={globalStyles} />
              <JsonLd data={articleSchema} />
              <JsonLd data={breadcrumb} />
              <SiteShell siteId={site.id} skipNavbar={templateHasNavbar}>
                <DetailTemplateRenderer
                  document={templateDoc}
                  siteId={site.id}
                  type="blog"
                  blogPost={{
                    ...post,
                    publishedAt: post.publishedAt?.toISOString() ?? null,
                    createdAt: post.createdAt.toISOString(),
                  }}
                />
              </SiteShell>
              <AnalyticsTracker siteId={site.id} pageSlug={`blog/${postSlug}`} />
              <LanguageSwitcher availableLanguages={availableLanguages} currentLanguage={lang} />
            </div>
          )
        }
      } catch { /* fall through to default */ }
    }

    return (
      <div className="min-h-screen">
        <GlobalStylesInjector globalStyles={globalStyles} />
        <JsonLd data={articleSchema} />
        <JsonLd data={breadcrumb} />
        <SiteShell siteId={site.id}>
          <BlogPostRenderer post={post} basePath="/blog" />
        </SiteShell>
        <AnalyticsTracker siteId={site.id} pageSlug={`blog/${postSlug}`} />
        <LanguageSwitcher availableLanguages={availableLanguages} currentLanguage={lang} />
      </div>
    )
  }

  // ─────────────────────────────────────────────
  // Portfolio individual project: /portfolio/{project-slug}
  // ─────────────────────────────────────────────
  if (slugParts[0] === "portfolio" && slugParts.length === 2) {
    const projectSlug = slugParts[1]
    const project = await prisma.portfolioProject.findFirst({
      where: {
        siteId: site.id,
        slug: projectSlug,
        ...publishFilter,
      },
    })
    if (!project) {
      notFound()
    }

    const breadcrumb = generateBreadcrumbSchema([
      { name: "Accueil", url: siteUrl },
      { name: "Portfolio", url: `${siteUrl}/portfolio` },
      { name: project.title, url: `${siteUrl}/portfolio/${project.slug}` },
    ])

    // Check for custom portfolio detail template
    if (site.portfolioDetailTemplate) {
      try {
        const templateDoc = JSON.parse(site.portfolioDetailTemplate) as PageDocument
        if (templateDoc.version === 2 && templateDoc.rootNodeIds.length > 0) {
          const templateHasNavbar = Object.values(templateDoc.nodes).some(n => n.type === "navbar")
          return (
            <div className="min-h-screen">
              <GlobalStylesInjector globalStyles={globalStyles} />
              <JsonLd data={breadcrumb} />
              <SiteShell siteId={site.id} skipNavbar={templateHasNavbar}>
                <DetailTemplateRenderer
                  document={templateDoc}
                  siteId={site.id}
                  type="portfolio"
                  portfolioProject={project}
                />
              </SiteShell>
              <AnalyticsTracker siteId={site.id} pageSlug={`portfolio/${projectSlug}`} />
              <LanguageSwitcher availableLanguages={availableLanguages} currentLanguage={lang} />
            </div>
          )
        }
      } catch { /* fall through to default */ }
    }

    return (
      <div className="min-h-screen">
        <GlobalStylesInjector globalStyles={globalStyles} />
        <JsonLd data={breadcrumb} />
        <SiteShell siteId={site.id}>
          <PortfolioProjectRenderer project={project} basePath="/portfolio" />
        </SiteShell>
        <AnalyticsTracker siteId={site.id} pageSlug={`portfolio/${projectSlug}`} />
        <LanguageSwitcher availableLanguages={availableLanguages} currentLanguage={lang} />
      </div>
    )
  }

  // ─────────────────────────────────────────────
  // Service individual page: /services/{service-slug}
  // ─────────────────────────────────────────────
  if (slugParts[0] === "services" && slugParts.length === 2) {
    const serviceSlug = slugParts[1]
    const service = await prisma.service.findFirst({
      where: {
        siteId: site.id,
        slug: serviceSlug,
        ...publishFilter,
      },
    })
    if (!service) {
      notFound()
    }

    const breadcrumb = generateBreadcrumbSchema([
      { name: "Accueil", url: siteUrl },
      { name: "Services", url: `${siteUrl}/services` },
      { name: service.title, url: `${siteUrl}/services/${service.slug}` },
    ])

    // Check for custom service detail template
    if (site.serviceDetailTemplate) {
      try {
        const templateDoc = JSON.parse(site.serviceDetailTemplate) as PageDocument
        if (templateDoc.version === 2 && templateDoc.rootNodeIds.length > 0) {
          const templateHasNavbar = Object.values(templateDoc.nodes).some(n => n.type === "navbar")
          return (
            <div className="min-h-screen">
              <GlobalStylesInjector globalStyles={globalStyles} />
              <JsonLd data={breadcrumb} />
              <SiteShell siteId={site.id} skipNavbar={templateHasNavbar}>
                <DetailTemplateRenderer
                  document={templateDoc}
                  siteId={site.id}
                  type="service"
                  service={service}
                />
              </SiteShell>
              <AnalyticsTracker siteId={site.id} pageSlug={`services/${serviceSlug}`} />
              <LanguageSwitcher availableLanguages={availableLanguages} currentLanguage={lang} />
            </div>
          )
        }
      } catch { /* fall through to default */ }
    }

    return (
      <div className="min-h-screen">
        <GlobalStylesInjector globalStyles={globalStyles} />
        <JsonLd data={breadcrumb} />
        <SiteShell siteId={site.id}>
          <ServiceDetailRenderer service={service} basePath="/services" />
        </SiteShell>
        <AnalyticsTracker siteId={site.id} pageSlug={`services/${serviceSlug}`} />
        <LanguageSwitcher availableLanguages={availableLanguages} currentLanguage={lang} />
      </div>
    )
  }

  // ─────────────────────────────────────────────
  // Standard page lookup
  // ─────────────────────────────────────────────

  // If we have the exact page from the preview token, use it directly
  // This avoids slug/language mismatch issues in preview mode
  let page = previewPage ?? await prisma.page.findFirst({
    where: {
      siteId: site.id,
      slug: pageSlug,
      languageCode: lang,
      ...publishFilter,
    },
    include: {
      sections: {
        orderBy: { sortOrder: "asc" },
      },
    },
  })

  if (!page && (pageSlug === "index" || pageSlug === "")) {
    page = await prisma.page.findFirst({
      where: {
        siteId: site.id,
        pageType: "home",
        languageCode: lang,
        ...publishFilter,
      },
      include: {
        sections: {
          orderBy: { sortOrder: "asc" },
        },
      },
    })
  }

  if (!page) {
    // Try to find a custom 404 page
    const custom404 = await prisma.page.findFirst({
      where: {
        siteId: site.id,
        pageType: "404",
        languageCode: lang,
      },
      include: {
        sections: {
          orderBy: { sortOrder: "asc" },
        },
      },
    })

    if (custom404) {
      const v2Doc404 = custom404.sections.find((s) => s.blockType === "__v2_document__")
      if (v2Doc404) {
        let doc404: PageDocument
        try {
          doc404 = JSON.parse(v2Doc404.content || "{}") as PageDocument
        } catch {
          doc404 = { version: 2, rootNodeIds: [], nodes: {} }
        }
        const gs = site.globalStyles ? JSON.parse(site.globalStyles) : {}
        return (
          <>
            <GlobalStylesInjector globalStyles={gs as GlobalStyles} />
            <V2ResponsiveStyles document={doc404} />
            <V2PageRenderer document={doc404} siteId={site.id} />
          </>
        )
      }
    }

    notFound()
  }

  const orgSchema = generateOrganizationSchema(site, siteUrl)

  // ─────────────────────────────────────────────
  // v2 Page Document rendering
  // ─────────────────────────────────────────────
  const v2Section = page.sections.find((s: { blockType: string }) => s.blockType === "__v2_document__")
  if (v2Section) {
    let v2Document: PageDocument
    try {
      v2Document = JSON.parse(v2Section.content || "{}") as PageDocument
    } catch {
      v2Document = { version: 2, rootNodeIds: [], nodes: {} }
    }

    if (v2Document.version === 2 && v2Document.rootNodeIds.length > 0) {
      const layoutMode = globalStyles.layout?.mode || "fullscreen"
      const canvasMaxWidth = globalStyles.layout?.canvasMaxWidth || "1280px"
      const canvasBg = globalStyles.layout?.canvasBackground || "#f5f5f5"

      const pageContent = (
        <>
          <V2ResponsiveStyles document={v2Document} />
          <V2PageRenderer document={v2Document} siteId={site.id} />
        </>
      )

      // Wrap with SiteShell for header/footer — unless this IS a header/footer page
      const needsShell = page.pageType !== "header" && page.pageType !== "footer"
      // Skip navbar from SiteShell if page already has a navbar element
      const pageHasNavbar = Object.values(v2Document.nodes).some(n => n.type === "navbar")
      // Skip footer from SiteShell if page already has a footer-like section
      const pageHasFooter = v2Document.rootNodeIds.some(id => {
        const node = v2Document.nodes[id]
        return node?.label?.toLowerCase().includes("footer")
      })

      const mainContent = layoutMode === "canvas" ? (
        <div
          style={{
            maxWidth: canvasMaxWidth,
            margin: "0 auto",
            backgroundColor: "var(--gs-background, #ffffff)",
            boxShadow: "0 0 40px rgba(0,0,0,0.08)",
            minHeight: "100vh",
          }}
        >
          {pageContent}
        </div>
      ) : (
        pageContent
      )

      return (
        <div
          className="min-h-screen"
          style={layoutMode === "canvas" ? { backgroundColor: canvasBg } : undefined}
        >
          {isPreview && <PreviewBanner />}
          <GlobalStylesInjector globalStyles={globalStyles} />
          <JsonLd data={orgSchema} />
          {needsShell ? (
            <SiteShell siteId={site.id} skipNavbar={pageHasNavbar} skipFooter={pageHasFooter}>{mainContent}</SiteShell>
          ) : (
            mainContent
          )}
          {renderCustomScripts(site)}
          <PageCustomCode headCode={page.headCode} bodyCode={page.bodyCode} />
          <AnalyticsTracker siteId={site.id} pageSlug={pageSlug} />
          <LanguageSwitcher availableLanguages={availableLanguages} currentLanguage={lang} />
        </div>
      )
    }
  }

  // ─────────────────────────────────────────────
  // Blog listing page (pageType === "blog")
  // ─────────────────────────────────────────────
  if (page.pageType === "blog") {
    const posts = await prisma.blogPost.findMany({
      where: {
        siteId: site.id,
        isPublished: true,
        languageCode: lang,
      },
      orderBy: { publishedAt: "desc" },
    })

    return (
      <div className="min-h-screen">
        <GlobalStylesInjector globalStyles={globalStyles} />
        <JsonLd data={orgSchema} />
        <SiteShell siteId={site.id}>
          <BlogListing posts={posts} basePath={`/${page.slug}`} />
        </SiteShell>
        {renderCustomScripts(site)}
        <AnalyticsTracker siteId={site.id} pageSlug={pageSlug} />
        <LanguageSwitcher availableLanguages={availableLanguages} currentLanguage={lang} />
      </div>
    )
  }

  // ─────────────────────────────────────────────
  // Portfolio listing page (pageType === "portfolio")
  // ─────────────────────────────────────────────
  if (page.pageType === "portfolio") {
    const projects = await prisma.portfolioProject.findMany({
      where: {
        siteId: site.id,
        isPublished: true,
      },
      orderBy: { sortOrder: "asc" },
    })

    return (
      <div className="min-h-screen">
        <GlobalStylesInjector globalStyles={globalStyles} />
        <JsonLd data={orgSchema} />
        <SiteShell siteId={site.id}>
          <PortfolioListing projects={projects} basePath={`/${page.slug}`} />
        </SiteShell>
        {renderCustomScripts(site)}
        <AnalyticsTracker siteId={site.id} pageSlug={pageSlug} />
        <LanguageSwitcher availableLanguages={availableLanguages} currentLanguage={lang} />
      </div>
    )
  }

  // ─────────────────────────────────────────────
  // Service listing page (pageType === "service")
  // ─────────────────────────────────────────────
  if (page.pageType === "service") {
    const services = await prisma.service.findMany({
      where: {
        siteId: site.id,
        isPublished: true,
      },
      orderBy: { sortOrder: "asc" },
    })

    return (
      <div className="min-h-screen">
        <GlobalStylesInjector globalStyles={globalStyles} />
        <JsonLd data={orgSchema} />
        <SiteShell siteId={site.id}>
          <ServiceListing services={services} basePath={`/${page.slug}`} />
        </SiteShell>
        {renderCustomScripts(site)}
        <AnalyticsTracker siteId={site.id} pageSlug={pageSlug} />
        <LanguageSwitcher availableLanguages={availableLanguages} currentLanguage={lang} />
      </div>
    )
  }

  // ─────────────────────────────────────────────
  // Standard page rendering (fallback for non-v2 pages)
  // ─────────────────────────────────────────────
  return (
    <div className="min-h-screen">
      {isPreview && <PreviewBanner />}
      <GlobalStylesInjector globalStyles={globalStyles} />
      <JsonLd data={orgSchema} />
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-gray-500">
          This page has no content yet.
        </p>
      </div>
      {renderCustomScripts(site)}
      <AnalyticsTracker siteId={site.id} pageSlug={pageSlug} />
      <LanguageSwitcher availableLanguages={availableLanguages} currentLanguage={lang} />
    </div>
  )
}
