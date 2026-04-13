import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// GET /api/related-content?siteId=X&model=blog&matchBy=tags&matchValue=design,ui&excludeId=Y&limit=3
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const siteId = searchParams.get("siteId")
  const model = searchParams.get("model") as "blog" | "portfolio" | "services" | null
  const matchBy = searchParams.get("matchBy") as "tags" | "category" | "same-client" | null
  const matchValue = searchParams.get("matchValue") || ""
  const excludeId = searchParams.get("excludeId") || ""
  const limit = Math.min(parseInt(searchParams.get("limit") || "3", 10), 12)

  if (!siteId || !model || !matchBy) {
    return NextResponse.json({ error: "Missing required params: siteId, model, matchBy" }, { status: 400 })
  }

  try {
    if (model === "blog") {
      const where: Record<string, unknown> = {
        siteId,
        isPublished: true,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      }

      if (matchBy === "tags" && matchValue) {
        // Match any of the provided tags
        const tags = matchValue.split(",").map((t) => t.trim()).filter(Boolean)
        where.OR = tags.map((tag) => ({ tags: { contains: tag } }))
      } else if (matchBy === "category" && matchValue) {
        where.category = matchValue
      }

      const posts = await prisma.blogPost.findMany({
        where,
        orderBy: { publishedAt: "desc" },
        take: limit,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          featuredImage: true,
          category: true,
          publishedAt: true,
        },
      })

      return NextResponse.json({ items: posts.map((p) => ({ ...p, type: "blog" })) })
    }

    if (model === "portfolio") {
      const where: Record<string, unknown> = {
        siteId,
        isPublished: true,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      }

      if (matchBy === "tags" && matchValue) {
        const tags = matchValue.split(",").map((t) => t.trim()).filter(Boolean)
        where.OR = tags.map((tag) => ({ tags: { contains: tag } }))
      } else if (matchBy === "category" && matchValue) {
        where.category = matchValue
      } else if (matchBy === "same-client" && matchValue) {
        where.clientName = matchValue
      }

      const projects = await prisma.portfolioProject.findMany({
        where,
        orderBy: { sortOrder: "asc" },
        take: limit,
        select: {
          id: true,
          title: true,
          slug: true,
          shortDescription: true,
          featuredImage: true,
          category: true,
          clientName: true,
        },
      })

      return NextResponse.json({ items: projects.map((p) => ({ ...p, type: "portfolio" })) })
    }

    if (model === "services") {
      const where: Record<string, unknown> = {
        siteId,
        isPublished: true,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      }

      if (matchBy === "tags" && matchValue) {
        const tags = matchValue.split(",").map((t) => t.trim()).filter(Boolean)
        where.OR = tags.map((tag) => ({ tags: { contains: tag } }))
      } else if (matchBy === "category" && matchValue) {
        where.category = matchValue
      }

      const services = await prisma.service.findMany({
        where,
        orderBy: { sortOrder: "asc" },
        take: limit,
        select: {
          id: true,
          title: true,
          slug: true,
          shortDescription: true,
          featuredImage: true,
          icon: true,
          category: true,
        },
      })

      return NextResponse.json({ items: services.map((s) => ({ ...s, type: "services" })) })
    }

    return NextResponse.json({ error: "Invalid model" }, { status: 400 })
  } catch (error) {
    console.error("Related content error:", error)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}
