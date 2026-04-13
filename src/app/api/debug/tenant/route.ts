import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

const BASE_DOMAIN = process.env.BASE_DOMAIN || "localhost"
const SITE_BASE_DOMAIN = process.env.SITE_BASE_DOMAIN || BASE_DOMAIN

// GET /api/debug/tenant?host=xxx
// Diagnostic endpoint to trace tenant resolution logic step-by-step
export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const host = req.nextUrl.searchParams.get("host")
  if (!host) {
    return NextResponse.json(
      { error: "?host= parameter is required (e.g. ?host=mysite.example.com)" },
      { status: 400 }
    )
  }

  const steps: Record<string, unknown>[] = []
  const hostWithoutPort = host.split(":")[0]
  steps.push({ step: "input", host, hostWithoutPort })

  // --- Reproduce middleware logic ---
  const adminHost = (process.env.ADMIN_HOSTNAME || "localhost:3000").split(":")[0]
  const isPrivateIP = /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(hostWithoutPort)
  const isSiteSubdomain =
    (hostWithoutPort.endsWith(`.${adminHost}`) && hostWithoutPort !== adminHost) ||
    (BASE_DOMAIN !== "localhost" && hostWithoutPort.endsWith(`.${BASE_DOMAIN}`) && hostWithoutPort !== BASE_DOMAIN) ||
    (SITE_BASE_DOMAIN !== BASE_DOMAIN && hostWithoutPort.endsWith(`.${SITE_BASE_DOMAIN}`) && hostWithoutPort !== SITE_BASE_DOMAIN)
  const isAdmin =
    !isSiteSubdomain && (
      hostWithoutPort === "localhost" ||
      hostWithoutPort === "127.0.0.1" ||
      isPrivateIP ||
      hostWithoutPort === adminHost
    )

  steps.push({
    step: "middleware_check",
    adminHost,
    ADMIN_HOSTNAME_env: process.env.ADMIN_HOSTNAME || "(not set)",
    BASE_DOMAIN,
    SITE_BASE_DOMAIN,
    isPrivateIP,
    isSiteSubdomain,
    isAdmin,
    note: isAdmin
      ? "This host would be treated as ADMIN (no rewrite to /site/...)"
      : isSiteSubdomain
        ? "This host would be treated as SITE subdomain (rewrite to /site/...)"
        : "This host would be treated as CUSTOM DOMAIN (rewrite to /site/...)",
  })

  if (isAdmin) {
    steps.push({
      step: "result",
      resolved: false,
      reason: "Host resolves as admin, not a site. Middleware won't rewrite.",
    })
    return NextResponse.json({ diagnostic: steps })
  }

  // --- Reproduce site resolver logic ---
  let subdomain: string | null = null

  const allDomains = [BASE_DOMAIN, SITE_BASE_DOMAIN].filter((d) => d !== "localhost")
  for (const domain of allDomains) {
    if (hostWithoutPort.endsWith(`.${domain}`)) {
      subdomain = hostWithoutPort.replace(`.${domain}`, "")
      break
    }
  }
  if (!subdomain && adminHost && hostWithoutPort.endsWith(`.${adminHost}`)) {
    subdomain = hostWithoutPort.replace(`.${adminHost}`, "")
  }

  steps.push({ step: "subdomain_extraction", subdomain })

  let tenant = null

  if (subdomain) {
    tenant = await prisma.tenant.findUnique({
      where: { subdomain },
      select: { id: true, name: true, slug: true, subdomain: true, customDomain: true },
    })
    steps.push({
      step: "tenant_by_subdomain",
      query: { subdomain },
      found: !!tenant,
      tenant: tenant || null,
    })
  }

  if (!tenant) {
    tenant = await prisma.tenant.findUnique({
      where: { customDomain: hostWithoutPort },
      select: { id: true, name: true, slug: true, subdomain: true, customDomain: true },
    })
    steps.push({
      step: "tenant_by_customDomain",
      query: { customDomain: hostWithoutPort },
      found: !!tenant,
      tenant: tenant || null,
    })
  }

  if (!tenant) {
    const allTenants = await prisma.tenant.findMany({
      select: { id: true, name: true, slug: true, subdomain: true, customDomain: true },
    })
    steps.push({
      step: "result",
      resolved: false,
      reason: "No tenant found for this host",
      allTenants,
    })
    return NextResponse.json({ diagnostic: steps })
  }

  const publishedSite = await prisma.site.findFirst({
    where: { tenantId: tenant.id, status: "published" },
    select: { id: true, name: true, slug: true, status: true },
  })
  steps.push({
    step: "site_published",
    query: { tenantId: tenant.id, status: "published" },
    found: !!publishedSite,
    site: publishedSite || null,
  })

  const allSites = await prisma.site.findMany({
    where: { tenantId: tenant.id },
    select: { id: true, name: true, slug: true, status: true },
  })
  steps.push({
    step: "all_sites_for_tenant",
    sites: allSites,
  })

  if (!publishedSite) {
    steps.push({
      step: "result",
      resolved: false,
      reason: `Tenant found (${tenant.name}) but no site with status="published". Site statuses: ${allSites.map((s) => `${s.slug}=${s.status}`).join(", ") || "none"}`,
    })
    return NextResponse.json({ diagnostic: steps })
  }

  steps.push({
    step: "result",
    resolved: true,
    tenant: tenant,
    site: publishedSite,
    note: "Tenant and published site resolved successfully.",
  })

  return NextResponse.json({ diagnostic: steps })
}
