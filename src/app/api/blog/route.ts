import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity, ActivityActions } from "@/lib/activity-log"
import { z } from "zod"

const createBlogPostSchema = z.object({
  siteId: z.string(),
  title: z.string().min(1).max(200),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/),
  content: z.string().default(""),
  excerpt: z.string().optional(),
  featuredImage: z.string().optional(),
  author: z.string().optional(),
  category: z.string().optional(),
  tags: z.string().optional(),
  languageCode: z.string().default("en"),
  isPublished: z.boolean().default(false),
})

// GET /api/blog?siteId=xxx — List blog posts for a site
// Supports both authenticated (admin — all posts) and public (published only) access
export async function GET(req: NextRequest) {
  const siteId = req.nextUrl.searchParams.get("siteId")
  if (!siteId) {
    return NextResponse.json({ error: "siteId is required" }, { status: 400 })
  }

  const limitParam = req.nextUrl.searchParams.get("limit")
  const take = limitParam ? parseInt(limitParam, 10) : undefined

  const session = await auth()
  const isAuthenticated = !!session?.user?.tenantId

  if (isAuthenticated) {
    // Authenticated: verify site belongs to tenant, return all posts
    const site = await prisma.site.findFirst({
      where: { id: siteId, tenantId: session!.user!.tenantId! },
    })
    if (!site) {
      return NextResponse.json({ error: "Site not found" }, { status: 404 })
    }

    const posts = await prisma.blogPost.findMany({
      where: { siteId },
      orderBy: { createdAt: "desc" },
      ...(take ? { take } : {}),
    })

    return NextResponse.json(posts)
  }

  // Public access: verify site exists, return only published posts
  const site = await prisma.site.findFirst({
    where: { id: siteId },
  })
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  const posts = await prisma.blogPost.findMany({
    where: { siteId, isPublished: true },
    orderBy: { publishedAt: "desc" },
    ...(take ? { take } : {}),
  })

  return NextResponse.json(posts)
}

// POST /api/blog — Create a new blog post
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
  const parsed = createBlogPostSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  // Verify site belongs to tenant
  const site = await prisma.site.findFirst({
    where: { id: parsed.data.siteId, tenantId: session.user.tenantId },
  })
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  // Check slug uniqueness
  const existing = await prisma.blogPost.findUnique({
    where: {
      siteId_slug_languageCode: {
        siteId: parsed.data.siteId,
        slug: parsed.data.slug,
        languageCode: parsed.data.languageCode,
      },
    },
  })
  if (existing) {
    return NextResponse.json(
      { error: "An article with this slug already exists" },
      { status: 409 }
    )
  }

  const post = await prisma.blogPost.create({
    data: {
      siteId: parsed.data.siteId,
      title: parsed.data.title,
      slug: parsed.data.slug,
      content: parsed.data.content,
      excerpt: parsed.data.excerpt || null,
      featuredImage: parsed.data.featuredImage || null,
      author: parsed.data.author || null,
      category: parsed.data.category || null,
      tags: parsed.data.tags || null,
      languageCode: parsed.data.languageCode,
      isPublished: parsed.data.isPublished,
      publishedAt: parsed.data.isPublished ? new Date() : null,
    },
  })

  logActivity({
    tenantId: session.user.tenantId,
    userId: session.user.id,
    userName: session.user.name,
    action: ActivityActions.BLOG_CREATED,
    target: "blog",
    targetId: post.id,
    metadata: { title: post.title, slug: post.slug },
  })

  return NextResponse.json(post, { status: 201 })
}
