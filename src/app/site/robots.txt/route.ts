import { headers } from "next/headers"
import { resolveSite } from "@/lib/tenant"
import { NextResponse } from "next/server"

export async function GET() {
  const headersList = await headers()
  const tenantHost = headersList.get("x-tenant-host")

  if (!tenantHost) {
    return new NextResponse("Not found", { status: 404 })
  }

  // Verify this is a valid tenant site
  const resolved = await resolveSite(tenantHost)
  if (!resolved) {
    return new NextResponse("Not found", { status: 404 })
  }

  const hostWithoutPort = tenantHost.split(":")[0]
  const proto = hostWithoutPort.includes("localhost") ? "http" : "https"
  const sitemapUrl = `${proto}://${tenantHost}/sitemap.xml`

  const robotsTxt = `User-agent: *
Allow: /
Disallow: /api/
Disallow: /_next/

Sitemap: ${sitemapUrl}
`

  return new NextResponse(robotsTxt, {
    headers: {
      "Content-Type": "text/plain",
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
    },
  })
}
