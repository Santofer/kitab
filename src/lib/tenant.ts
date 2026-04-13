import { prisma } from "@/lib/prisma"

const ADMIN_HOSTNAME = process.env.ADMIN_HOSTNAME || "localhost:3000"
const BASE_DOMAIN = process.env.BASE_DOMAIN || "localhost"
const SITE_BASE_DOMAIN = process.env.SITE_BASE_DOMAIN || BASE_DOMAIN
const ALL_BASE_DOMAINS = [BASE_DOMAIN, SITE_BASE_DOMAIN].filter(
  (d, i, arr) => arr.indexOf(d) === i
)

const ADMIN_HOSTNAMES = new Set([
  ADMIN_HOSTNAME,
  ADMIN_HOSTNAME.split(":")[0],
  "localhost:3000",
  "localhost",
])

export type TenantInfo = {
  id: string
  name: string
  slug: string
  subdomain: string | null
  customDomain: string | null
}

/**
 * Determine if the hostname is the admin panel
 */
export function isAdminHostname(hostname: string): boolean {
  const hostWithoutPort = hostname.split(":")[0]
  return (
    ADMIN_HOSTNAMES.has(hostname) ||
    ADMIN_HOSTNAMES.has(hostWithoutPort) ||
    hostname.startsWith("localhost")
  )
}

/**
 * Extract subdomain from hostname
 * e.g., "mysite.example.com" -> "mysite"
 * e.g., "localhost:3000" -> null
 */
export function extractSubdomain(hostname: string): string | null {
  const hostWithoutPort = hostname.split(":")[0]

  if (hostWithoutPort === "localhost" || hostWithoutPort === "127.0.0.1") {
    return null
  }

  for (const domain of ALL_BASE_DOMAINS) {
    if (hostWithoutPort.endsWith(`.${domain}`)) {
      const subdomain = hostWithoutPort.replace(`.${domain}`, "")
      if (subdomain && subdomain !== "app" && subdomain !== "www" && subdomain !== "pages") {
        return subdomain
      }
    }
  }

  return null
}

/** Check if hostname is under one of our base domains */
function isKnownBaseDomain(hostname: string): boolean {
  return ALL_BASE_DOMAINS.some((d) => hostname.endsWith(`.${d}`) || hostname === d)
}

/**
 * Resolve tenant from hostname
 * In single-user mode, returns the default tenant.
 */
export async function resolveTenant(
  hostname: string
): Promise<TenantInfo | null> {
  const subdomain = extractSubdomain(hostname)
  if (subdomain) {
    const tenant = await prisma.tenant.findUnique({
      where: { subdomain },
      select: {
        id: true,
        name: true,
        slug: true,
        subdomain: true,
        customDomain: true,
      },
    })
    if (tenant) return tenant
  }

  const hostWithoutPort = hostname.split(":")[0]
  if (
    hostWithoutPort !== "localhost" &&
    !isKnownBaseDomain(hostWithoutPort)
  ) {
    const tenant = await prisma.tenant.findUnique({
      where: { customDomain: hostWithoutPort },
      select: {
        id: true,
        name: true,
        slug: true,
        subdomain: true,
        customDomain: true,
      },
    })
    if (tenant) return tenant
  }

  return null
}

export type SiteResolution = {
  siteId: string
  siteName: string
  siteSlug: string
  tenantId: string
}

/**
 * Resolve a specific site from hostname.
 * Priority:
 * 1. Site.customDomain (exact hostname match)
 * 2. Site.subdomain (subdomain part of hostname)
 * 3. Tenant → first published site (fallback)
 */
export async function resolveSite(
  hostname: string
): Promise<SiteResolution | null> {
  const hostWithoutPort = hostname.split(":")[0]

  // 1. Try site-level custom domain
  if (hostWithoutPort !== "localhost" && !isKnownBaseDomain(hostWithoutPort)) {
    const site = await prisma.site.findUnique({
      where: { customDomain: hostWithoutPort },
      select: { id: true, name: true, slug: true, tenantId: true },
    })
    if (site) return { siteId: site.id, siteName: site.name, siteSlug: site.slug, tenantId: site.tenantId }
  }

  // 2. Try site-level subdomain
  const subdomain = extractSubdomain(hostname)
  if (subdomain) {
    const site = await prisma.site.findUnique({
      where: { subdomain },
      select: { id: true, name: true, slug: true, tenantId: true },
    })
    if (site) return { siteId: site.id, siteName: site.name, siteSlug: site.slug, tenantId: site.tenantId }
  }

  // 3. Fallback: tenant → first published site
  const tenant = await resolveTenant(hostname)
  if (tenant) {
    const site = await prisma.site.findFirst({
      where: { tenantId: tenant.id, status: "published" },
      orderBy: { updatedAt: "desc" },
      select: { id: true, name: true, slug: true, tenantId: true },
    })
    if (site) return { siteId: site.id, siteName: site.name, siteSlug: site.slug, tenantId: site.tenantId }
  }

  return null
}
