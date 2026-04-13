import { headers } from "next/headers"
import { prisma } from "@/lib/prisma"
import { resolveSite } from "@/lib/tenant"
import { NextResponse } from "next/server"

export async function GET() {
  const headersList = await headers()
  const tenantHost = headersList.get("x-tenant-host")

  if (!tenantHost) {
    return new NextResponse("Not found", { status: 404 })
  }

  const hostWithoutPort = tenantHost.split(":")[0]
  const proto = hostWithoutPort.includes("localhost") ? "http" : "https"
  const baseUrl = `${proto}://${tenantHost}`

  // Resolve site using the unified resolution (handles site-level subdomains + custom domains)
  const resolved = await resolveSite(tenantHost)
  if (!resolved) {
    return new NextResponse("Not found", { status: 404 })
  }

  // Fetch all published content for this site
  const [pages, blogPosts, portfolioProjects, services] = await Promise.all([
    prisma.page.findMany({
      where: { siteId: resolved.siteId, isPublished: true, robotsIndex: true },
      select: { slug: true, updatedAt: true, pageType: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.blogPost.findMany({
      where: { siteId: resolved.siteId, isPublished: true },
      select: { slug: true, updatedAt: true },
      orderBy: { publishedAt: "desc" },
    }),
    prisma.portfolioProject.findMany({
      where: { siteId: resolved.siteId, isPublished: true },
      select: { slug: true, updatedAt: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.service.findMany({
      where: { siteId: resolved.siteId, isPublished: true },
      select: { slug: true, updatedAt: true },
      orderBy: { sortOrder: "asc" },
    }),
  ])

  const urls: { loc: string; lastmod: string; changefreq: string; priority: string }[] = []

  // Pages
  for (const page of pages) {
    const slug =
      page.slug === "index" || page.pageType === "home" ? "" : page.slug
    urls.push({
      loc: `${baseUrl}/${slug}`,
      lastmod: page.updatedAt.toISOString(),
      changefreq: "weekly",
      priority: page.pageType === "home" ? "1.0" : "0.8",
    })
  }

  // Blog posts
  for (const post of blogPosts) {
    urls.push({
      loc: `${baseUrl}/blog/${post.slug}`,
      lastmod: post.updatedAt.toISOString(),
      changefreq: "monthly",
      priority: "0.7",
    })
  }

  // Portfolio projects
  for (const project of portfolioProjects) {
    urls.push({
      loc: `${baseUrl}/portfolio/${project.slug}`,
      lastmod: project.updatedAt.toISOString(),
      changefreq: "monthly",
      priority: "0.6",
    })
  }

  // Services
  for (const service of services) {
    urls.push({
      loc: `${baseUrl}/services/${service.slug}`,
      lastmod: service.updatedAt.toISOString(),
      changefreq: "monthly",
      priority: "0.6",
    })
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  })
}

/** Escape special XML characters in URLs */
function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}
