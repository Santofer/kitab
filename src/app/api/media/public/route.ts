import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// GET /api/media/public?siteId=xxx&folder=logos&limit=10
// Public endpoint — no auth required. Returns media files for query loops.
export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const siteId = searchParams.get("siteId")
  if (!siteId) {
    return NextResponse.json({ error: "Missing siteId" }, { status: 400 })
  }

  // Look up the tenant from the site
  const site = await prisma.site.findUnique({
    where: { id: siteId },
    select: { tenantId: true },
  })
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  const folder = searchParams.get("folder") || undefined
  const limit = Math.min(Number(searchParams.get("limit")) || 50, 100)

  const where: Record<string, unknown> = { tenantId: site.tenantId }
  if (folder) where.folder = folder

  const files = await prisma.mediaFile.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      url: true,
      filename: true,
      altText: true,
      width: true,
      height: true,
      mimeType: true,
    },
  })

  // Only return image files for query loops
  const imageFiles = files.filter((f) =>
    f.mimeType.startsWith("image/") || f.mimeType === "image/svg+xml"
  )

  return NextResponse.json({
    files: imageFiles.map((f) => ({
      id: f.id,
      url: f.url,
      filename: f.filename,
      altText: f.altText,
      width: f.width,
      height: f.height,
    })),
    total: imageFiles.length,
  })
}
