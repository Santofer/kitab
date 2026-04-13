import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity, ActivityActions } from "@/lib/activity-log"
import { z } from "zod"

type Props = {
  params: Promise<{ postId: string }>
}

const updateBlogPostSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/).optional(),
  content: z.string().optional(),
  excerpt: z.string().nullable().optional(),
  featuredImage: z.string().nullable().optional(),
  author: z.string().nullable().optional(),
  category: z.string().nullable().optional(),
  tags: z.string().nullable().optional(),
  languageCode: z.string().optional(),
  isPublished: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  scheduledAt: z.string().nullable().optional(),
  seoTitle: z.string().nullable().optional(),
  seoDescription: z.string().nullable().optional(),
  focusKeyword: z.string().nullable().optional(),
  ogImage: z.string().nullable().optional(),
})

// GET /api/blog/[postId]
export async function GET(req: NextRequest, { params }: Props) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { postId } = await params

  const post = await prisma.blogPost.findFirst({
    where: {
      id: postId,
      site: { tenantId: session.user.tenantId },
    },
  })

  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 })
  }

  return NextResponse.json(post)
}

// PUT /api/blog/[postId]
export async function PUT(req: NextRequest, { params }: Props) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin", "editor"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { postId } = await params

  const post = await prisma.blogPost.findFirst({
    where: {
      id: postId,
      site: { tenantId: session.user.tenantId },
    },
  })
  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 })
  }

  const body = await req.json()
  const parsed = updateBlogPostSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  // Handle publish transition + scheduling
  const data: Record<string, unknown> = { ...parsed.data }

  // Convert scheduledAt string to Date or null
  if (parsed.data.scheduledAt !== undefined) {
    data.scheduledAt = parsed.data.scheduledAt ? new Date(parsed.data.scheduledAt) : null
  }

  // When publishing immediately, clear any schedule
  if (parsed.data.isPublished === true && !post.isPublished) {
    data.publishedAt = new Date()
    data.scheduledAt = null
  }

  const updated = await prisma.blogPost.update({
    where: { id: postId },
    data,
  })

  // Log activity — distinguish between publish and general update
  const action = parsed.data.isPublished === true && !post.isPublished
    ? ActivityActions.BLOG_PUBLISHED
    : ActivityActions.BLOG_UPDATED
  logActivity({
    tenantId: session.user.tenantId,
    userId: session.user.id,
    userName: session.user.name,
    action,
    target: "blog",
    targetId: postId,
    metadata: { title: updated.title },
  })

  return NextResponse.json(updated)
}

// DELETE /api/blog/[postId]
export async function DELETE(req: NextRequest, { params }: Props) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { postId } = await params

  const post = await prisma.blogPost.findFirst({
    where: {
      id: postId,
      site: { tenantId: session.user.tenantId },
    },
  })
  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 })
  }

  await prisma.blogPost.delete({ where: { id: postId } })

  logActivity({
    tenantId: session.user.tenantId,
    userId: session.user.id,
    userName: session.user.name,
    action: ActivityActions.BLOG_DELETED,
    target: "blog",
    targetId: postId,
    metadata: { title: post.title },
  })

  return NextResponse.json({ success: true })
}
