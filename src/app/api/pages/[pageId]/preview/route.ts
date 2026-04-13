import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { nanoid } from "nanoid"

// POST /api/pages/[pageId]/preview — Generate a preview token
export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ pageId: string }> }
) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { pageId } = await params
  const tenantId = (session.user as { tenantId?: string }).tenantId

  // Verify page exists and belongs to user's tenant
  const page = await prisma.page.findUnique({
    where: { id: pageId },
    include: {
      site: {
        include: {
          tenant: { select: { subdomain: true, customDomain: true } },
        },
      },
    },
  })

  if (!page) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 })
  }

  if (page.site.tenantId !== tenantId) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 403 })
  }

  // Clean up expired tokens
  await prisma.previewToken.deleteMany({
    where: { expiresAt: { lt: new Date() } },
  })

  // Generate a new preview token (1 hour expiry)
  const token = nanoid(32)
  await prisma.previewToken.create({
    data: {
      pageId,
      token,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    },
  })

  // Build the preview URL
  const slug = page.slug === "index" ? "" : page.slug
  const previewUrl = `/site/${slug || "index"}?preview=${token}`

  return NextResponse.json({
    token,
    url: previewUrl,
  })
}
