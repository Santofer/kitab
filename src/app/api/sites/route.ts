import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { checkSiteLimit } from "@/lib/plan-limits"

const createSiteSchema = z.object({
  name: z.string().min(1).max(100),
  slug: z
    .string()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9-]+$/),
  defaultLanguage: z.string().default("en"),
})

// GET /api/sites — List all sites for the current tenant
export async function GET() {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const sites = await prisma.site.findMany({
    where: { tenantId: session.user.tenantId },
    include: {
      _count: {
        select: { pages: true, blogPosts: true },
      },
    },
    orderBy: { updatedAt: "desc" },
  })

  return NextResponse.json(sites)
}

// POST /api/sites — Create a new site
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Only owner and admin can create sites
  const role = session.user.role
  if (!["super_admin", "owner", "admin"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json()
  const parsed = createSiteSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  // Check plan limit
  const siteCheck = await checkSiteLimit(session.user.tenantId)
  if (!siteCheck.allowed) {
    return NextResponse.json(
      { error: `Plan ${siteCheck.plan} limited to ${siteCheck.limit} site(s). Vous en avez ${siteCheck.current}.` },
      { status: 403 }
    )
  }

  // Check slug uniqueness within tenant
  const existing = await prisma.site.findUnique({
    where: {
      tenantId_slug: {
        tenantId: session.user.tenantId,
        slug: parsed.data.slug,
      },
    },
  })

  if (existing) {
    return NextResponse.json(
      { error: "A site with this slug already exists" },
      { status: 409 }
    )
  }

  // Auto-assign subdomain from slug, handling uniqueness
  let subdomain = parsed.data.slug
  const existingSubdomain = await prisma.site.findUnique({ where: { subdomain } })
  if (existingSubdomain) {
    // Slug is taken as a subdomain by another site — append random suffix
    subdomain = `${parsed.data.slug}-${Math.random().toString(36).slice(2, 6)}`
  }

  const site = await prisma.site.create({
    data: {
      tenantId: session.user.tenantId,
      name: parsed.data.name,
      slug: parsed.data.slug,
      subdomain,
      defaultLanguage: parsed.data.defaultLanguage,
    },
  })

  // Create a default homepage
  await prisma.page.create({
    data: {
      siteId: site.id,
      title: "Accueil",
      slug: "index",
      pageType: "home",
      sortOrder: 0,
      languageCode: parsed.data.defaultLanguage,
    },
  })

  return NextResponse.json(site, { status: 201 })
}
