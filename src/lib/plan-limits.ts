import { prisma } from "@/lib/prisma"

// ============================================================
// Plan Limits — Defines resource limits per tenant plan
// ============================================================

export const PLAN_LIMITS = {
  free: { sites: 1, pagesPerSite: 5, storageMb: 100, customDomain: false },
  starter: { sites: 3, pagesPerSite: 25, storageMb: 1024, customDomain: true },
  pro: { sites: 10, pagesPerSite: -1, storageMb: 10240, customDomain: true },
  enterprise: { sites: -1, pagesPerSite: -1, storageMb: -1, customDomain: true },
} as const

export type PlanName = keyof typeof PLAN_LIMITS

export type PlanCheckResult = {
  allowed: boolean
  current: number
  limit: number
  plan: PlanName
}

function getPlanLimits(plan: string) {
  return PLAN_LIMITS[plan as PlanName] || PLAN_LIMITS.free
}

/**
 * Check if a tenant can create a new site
 */
export async function checkSiteLimit(tenantId: string): Promise<PlanCheckResult> {
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: { plan: true },
  })
  const plan = (tenant?.plan || "free") as PlanName
  const limits = getPlanLimits(plan)
  const current = await prisma.site.count({ where: { tenantId } })

  return {
    allowed: limits.sites === -1 || current < limits.sites,
    current,
    limit: limits.sites,
    plan,
  }
}

/**
 * Check if a site can add a new page
 */
export async function checkPageLimit(siteId: string, tenantId: string): Promise<PlanCheckResult> {
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: { plan: true },
  })
  const plan = (tenant?.plan || "free") as PlanName
  const limits = getPlanLimits(plan)
  const current = await prisma.page.count({ where: { siteId } })

  return {
    allowed: limits.pagesPerSite === -1 || current < limits.pagesPerSite,
    current,
    limit: limits.pagesPerSite,
    plan,
  }
}

/**
 * Check if a tenant can use a custom domain
 */
export async function checkCustomDomainAllowed(tenantId: string): Promise<PlanCheckResult> {
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: { plan: true },
  })
  const plan = (tenant?.plan || "free") as PlanName
  const limits = getPlanLimits(plan)

  return {
    allowed: limits.customDomain,
    current: 0,
    limit: limits.customDomain ? 1 : 0,
    plan,
  }
}

/**
 * Check storage usage (MB)
 */
export async function checkStorageLimit(tenantId: string): Promise<PlanCheckResult> {
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: { plan: true },
  })
  const plan = (tenant?.plan || "free") as PlanName
  const limits = getPlanLimits(plan)

  const result = await prisma.mediaFile.aggregate({
    where: { tenantId },
    _sum: { size: true },
  })
  const currentBytes = result._sum.size || 0
  const currentMb = Math.round(currentBytes / (1024 * 1024))

  return {
    allowed: limits.storageMb === -1 || currentMb < limits.storageMb,
    current: currentMb,
    limit: limits.storageMb,
    plan,
  }
}

/**
 * Get full plan usage summary for a tenant
 */
export async function getPlanUsage(tenantId: string) {
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: { plan: true },
  })
  const plan = (tenant?.plan || "free") as PlanName
  const limits = getPlanLimits(plan)

  const [siteCount, storageResult] = await Promise.all([
    prisma.site.count({ where: { tenantId } }),
    prisma.mediaFile.aggregate({
      where: { tenantId },
      _sum: { size: true },
    }),
  ])

  const storageMb = Math.round((storageResult._sum.size || 0) / (1024 * 1024))

  return {
    plan,
    limits,
    usage: {
      sites: siteCount,
      storageMb,
    },
  }
}
