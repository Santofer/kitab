import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { logActivity, ActivityActions } from "@/lib/activity-log"

// GET /api/cron/publish — Auto-publish scheduled blog posts
// Designed to be called by a cron job (e.g., every minute)
// Secured by a shared secret in the CRON_SECRET env var
export async function GET(req: NextRequest) {
  // Validate cron secret (skip in development)
  const secret = req.nextUrl.searchParams.get("secret")
  const cronSecret = process.env.CRON_SECRET
  if (cronSecret && secret !== cronSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const now = new Date()

    // Find all blog posts that are scheduled and due for publishing
    const postsToPublish = await prisma.blogPost.findMany({
      where: {
        isPublished: false,
        scheduledAt: {
          lte: now,
          not: null,
        },
      },
      include: {
        site: { select: { id: true, tenantId: true } },
      },
    })

    if (postsToPublish.length === 0) {
      return NextResponse.json({ published: 0 })
    }

    // Publish each post
    const results = await Promise.allSettled(
      postsToPublish.map(async (post) => {
        await prisma.blogPost.update({
          where: { id: post.id },
          data: {
            isPublished: true,
            publishedAt: post.scheduledAt || now,
            scheduledAt: null, // Clear the schedule after publishing
          },
        })

        // Log activity
        logActivity({
          tenantId: post.site.tenantId,
          userId: "system",
          userName: "Planificateur",
          action: ActivityActions.BLOG_PUBLISHED,
          target: "blog",
          targetId: post.id,
          metadata: {
            title: post.title,
            scheduledAt: post.scheduledAt?.toISOString(),
            auto: true,
          },
        })

        return post.id
      })
    )

    const published = results.filter((r) => r.status === "fulfilled").length
    const failed = results.filter((r) => r.status === "rejected").length

    return NextResponse.json({ published, failed, total: postsToPublish.length })
  } catch (error) {
    console.error("Cron publish error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
