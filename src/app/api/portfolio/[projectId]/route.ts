import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity, ActivityActions } from "@/lib/activity-log"
import { z } from "zod"

type Props = {
  params: Promise<{ projectId: string }>
}

const updateProjectSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/).optional(),
  clientName: z.string().nullable().optional(),
  shortDescription: z.string().nullable().optional(),
  description: z.string().optional(),
  category: z.string().nullable().optional(),
  tags: z.string().nullable().optional(),
  servicesUsed: z.string().nullable().optional(),
  featuredImage: z.string().nullable().optional(),
  images: z.string().nullable().optional(),
  videos: z.string().nullable().optional(),
  results: z.string().nullable().optional(),
  testimonialQuote: z.string().nullable().optional(),
  testimonialAuthor: z.string().nullable().optional(),
  isPublished: z.boolean().optional(),
  sortOrder: z.number().optional(),
})

// GET /api/portfolio/[projectId]
export async function GET(req: NextRequest, { params }: Props) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { projectId } = await params

  const project = await prisma.portfolioProject.findFirst({
    where: {
      id: projectId,
      site: { tenantId: session.user.tenantId },
    },
  })

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 })
  }

  return NextResponse.json(project)
}

// PUT /api/portfolio/[projectId]
export async function PUT(req: NextRequest, { params }: Props) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin", "editor"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { projectId } = await params

  const project = await prisma.portfolioProject.findFirst({
    where: {
      id: projectId,
      site: { tenantId: session.user.tenantId },
    },
  })
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 })
  }

  const body = await req.json()
  const parsed = updateProjectSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const data: Record<string, unknown> = { ...parsed.data }
  if (parsed.data.isPublished === true && !project.isPublished) {
    data.publishedAt = new Date()
  }

  const updated = await prisma.portfolioProject.update({
    where: { id: projectId },
    data,
  })

  logActivity({
    tenantId: session.user.tenantId,
    userId: session.user.id,
    userName: session.user.name,
    action: ActivityActions.PORTFOLIO_UPDATED,
    target: "portfolio",
    targetId: projectId,
    metadata: { title: updated.title },
  })

  return NextResponse.json(updated)
}

// DELETE /api/portfolio/[projectId]
export async function DELETE(req: NextRequest, { params }: Props) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { projectId } = await params

  const project = await prisma.portfolioProject.findFirst({
    where: {
      id: projectId,
      site: { tenantId: session.user.tenantId },
    },
  })
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 })
  }

  await prisma.portfolioProject.delete({ where: { id: projectId } })

  logActivity({
    tenantId: session.user.tenantId,
    userId: session.user.id,
    userName: session.user.name,
    action: ActivityActions.PORTFOLIO_DELETED,
    target: "portfolio",
    targetId: projectId,
    metadata: { title: project.title },
  })

  return NextResponse.json({ success: true })
}
