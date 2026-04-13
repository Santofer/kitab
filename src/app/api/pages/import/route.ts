import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const sectionSchema = z.object({
  blockType: z.string(),
  variant: z.string().nullable().default(null),
  sortOrder: z.number(),
  content: z.string().default("{}"),
  styles: z.string().default("{}"),
  visibility: z.string().default("all"),
})

const importSchema = z.object({
  siteId: z.string(),
  data: z.object({
    version: z.literal(1),
    exportedAt: z.string(),
    page: z.object({
      title: z.string(),
      slug: z.string(),
      pageType: z.string(),
      seoTitle: z.string().optional().nullable(),
      seoDescription: z.string().optional().nullable(),
      focusKeyword: z.string().optional().nullable(),
      ogImage: z.string().optional().nullable(),
      canonicalUrl: z.string().optional().nullable(),
      robotsIndex: z.boolean().optional(),
      robotsFollow: z.boolean().optional(),
    }),
    sections: z.array(sectionSchema),
  }),
})

// POST /api/pages/import — Import a page from JSON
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
  const parsed = importSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const { siteId, data } = parsed.data

  // Verify site belongs to tenant
  const site = await prisma.site.findFirst({
    where: { id: siteId, tenantId: session.user.tenantId },
  })
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  // Handle slug conflict: append -imported, -imported-2, etc.
  let finalSlug = data.page.slug
  let suffix = 0
  while (true) {
    const existing = await prisma.page.findUnique({
      where: {
        siteId_slug_languageCode: {
          siteId,
          slug: finalSlug,
          languageCode: "fr",
        },
      },
    })
    if (!existing) break
    suffix++
    finalSlug =
      suffix === 1
        ? `${data.page.slug}-imported`
        : `${data.page.slug}-imported-${suffix}`
  }

  const result = await prisma.$transaction(async (tx) => {
    const page = await tx.page.create({
      data: {
        siteId,
        title: data.page.title,
        slug: finalSlug,
        pageType: data.page.pageType,
        seoTitle: data.page.seoTitle,
        seoDescription: data.page.seoDescription,
        focusKeyword: data.page.focusKeyword,
        ogImage: data.page.ogImage,
        canonicalUrl: data.page.canonicalUrl,
        robotsIndex: data.page.robotsIndex ?? true,
        robotsFollow: data.page.robotsFollow ?? true,
      },
    })

    for (const section of data.sections) {
      await tx.section.create({
        data: {
          pageId: page.id,
          blockType: section.blockType,
          variant: section.variant || "default",
          sortOrder: section.sortOrder,
          content: section.content,
          styles: section.styles,
          visibility: section.visibility || "all",
        },
      })
    }

    return page
  })

  return NextResponse.json(result, { status: 201 })
}
