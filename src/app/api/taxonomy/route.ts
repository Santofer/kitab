import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// GET /api/taxonomy?siteId=xxx&model=blog|portfolio|services
// Returns unique categories and tags for the specified model.
export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = req.nextUrl
  const siteId = searchParams.get("siteId")
  const model = searchParams.get("model")

  if (!siteId || !model) {
    return NextResponse.json({ error: "Missing siteId or model" }, { status: 400 })
  }

  try {
    let categories: string[] = []
    let tags: string[] = []

    if (model === "blog") {
      const posts = await prisma.blogPost.findMany({
        where: { siteId },
        select: { category: true, tags: true },
      })
      categories = extractUnique(posts.map((p) => p.category))
      tags = extractTags(posts.map((p) => p.tags))
    } else if (model === "portfolio") {
      const projects = await prisma.portfolioProject.findMany({
        where: { siteId },
        select: { category: true, tags: true },
      })
      categories = extractUnique(projects.map((p) => p.category))
      tags = extractTags(projects.map((p) => p.tags))
    } else if (model === "services") {
      const services = await prisma.service.findMany({
        where: { siteId },
        select: { category: true, tags: true },
      })
      categories = extractUnique(services.map((s) => s.category))
      tags = extractTags(services.map((s) => s.tags))
    } else if (model === "testimonials") {
      const testimonials = await prisma.testimonial.findMany({
        where: { siteId },
        select: { category: true, tags: true },
      })
      categories = extractUnique(testimonials.map((t) => t.category))
      tags = extractTags(testimonials.map((t) => t.tags))
    } else if (model === "faq") {
      const faqs = await prisma.faq.findMany({
        where: { siteId },
        select: { category: true, tags: true },
      })
      categories = extractUnique(faqs.map((f) => f.category))
      tags = extractTags(faqs.map((f) => f.tags))
    } else {
      return NextResponse.json({ error: "Invalid model" }, { status: 400 })
    }

    return NextResponse.json({ categories, tags })
  } catch (error) {
    console.error("Failed to fetch taxonomy:", error)
    return NextResponse.json({ categories: [], tags: [] })
  }
}

function extractUnique(values: (string | null)[]): string[] {
  return Array.from(new Set(values.filter(Boolean) as string[])).sort()
}

function extractTags(tagStrings: (string | null)[]): string[] {
  const allTags: string[] = []
  for (const str of tagStrings) {
    if (!str) continue
    const parts = str.split(",").map((t) => t.trim()).filter(Boolean)
    allTags.push(...parts)
  }
  return Array.from(new Set(allTags)).sort()
}
