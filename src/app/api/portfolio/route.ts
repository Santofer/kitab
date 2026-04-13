import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity, ActivityActions } from "@/lib/activity-log"
import { z } from "zod"

const createProjectSchema = z.object({
  siteId: z.string(),
  title: z.string().min(1).max(200),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/),
  clientName: z.string().optional(),
  shortDescription: z.string().optional(),
  description: z.string().default(""),
  category: z.string().optional(),
  tags: z.string().optional(),
  servicesUsed: z.string().optional(),
  featuredImage: z.string().optional(),
  images: z.string().optional(),
  videos: z.string().optional(),
  results: z.string().optional(),
  testimonialQuote: z.string().optional(),
  testimonialAuthor: z.string().optional(),
  isPublished: z.boolean().default(false),
})

// GET /api/portfolio?siteId=xxx
// Supports both authenticated (admin — all projects) and public (published only) access
export async function GET(req: NextRequest) {
  const siteId = req.nextUrl.searchParams.get("siteId")
  if (!siteId) {
    return NextResponse.json({ error: "siteId is required" }, { status: 400 })
  }

  const session = await auth()
  const isAuthenticated = !!session?.user?.tenantId

  const limitParam = req.nextUrl.searchParams.get("limit")
  const take = limitParam ? parseInt(limitParam, 10) : undefined

  // Helper to format projects for the frontend (parse tags from comma-separated string)
  function formatProjects(projects: { tags?: string | null; [key: string]: unknown }[]) {
    return projects.map((p) => ({
      ...p,
      tags: p.tags ? (p.tags as string).split(",").map((t: string) => t.trim()) : [],
    }))
  }

  if (isAuthenticated) {
    // Authenticated: verify site belongs to tenant, return all projects
    const site = await prisma.site.findFirst({
      where: { id: siteId, tenantId: session!.user!.tenantId! },
    })
    if (!site) {
      return NextResponse.json({ error: "Site not found" }, { status: 404 })
    }

    const projects = await prisma.portfolioProject.findMany({
      where: { siteId },
      orderBy: { sortOrder: "asc" },
      ...(take ? { take } : {}),
    })

    return NextResponse.json(formatProjects(projects))
  }

  // Public access: verify site exists, return only published projects
  const site = await prisma.site.findFirst({
    where: { id: siteId },
  })
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  const projects = await prisma.portfolioProject.findMany({
    where: { siteId, isPublished: true },
    orderBy: { sortOrder: "asc" },
    ...(take ? { take } : {}),
  })

  return NextResponse.json(formatProjects(projects))
}

// POST /api/portfolio
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin", "editor"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json()
  const parsed = createProjectSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const site = await prisma.site.findFirst({
    where: { id: parsed.data.siteId, tenantId: session.user.tenantId },
  })
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  // Check slug uniqueness
  const existing = await prisma.portfolioProject.findUnique({
    where: {
      siteId_slug: {
        siteId: parsed.data.siteId,
        slug: parsed.data.slug,
      },
    },
  })
  if (existing) {
    return NextResponse.json(
      { error: "Un projet avec ce slug existe already" },
      { status: 409 }
    )
  }

  // Get next sort order
  const lastProject = await prisma.portfolioProject.findFirst({
    where: { siteId: parsed.data.siteId },
    orderBy: { sortOrder: "desc" },
  })

  const project = await prisma.portfolioProject.create({
    data: {
      siteId: parsed.data.siteId,
      title: parsed.data.title,
      slug: parsed.data.slug,
      clientName: parsed.data.clientName || null,
      shortDescription: parsed.data.shortDescription || null,
      description: parsed.data.description,
      category: parsed.data.category || null,
      tags: parsed.data.tags || null,
      servicesUsed: parsed.data.servicesUsed || null,
      featuredImage: parsed.data.featuredImage || null,
      images: parsed.data.images || null,
      videos: parsed.data.videos || null,
      results: parsed.data.results || null,
      testimonialQuote: parsed.data.testimonialQuote || null,
      testimonialAuthor: parsed.data.testimonialAuthor || null,
      isPublished: parsed.data.isPublished,
      publishedAt: parsed.data.isPublished ? new Date() : null,
      sortOrder: (lastProject?.sortOrder ?? -1) + 1,
    },
  })

  logActivity({
    tenantId: session.user.tenantId,
    userId: session.user.id,
    userName: session.user.name,
    action: ActivityActions.PORTFOLIO_CREATED,
    target: "portfolio",
    targetId: project.id,
    metadata: { title: project.title, slug: project.slug },
  })

  return NextResponse.json(project, { status: 201 })
}
