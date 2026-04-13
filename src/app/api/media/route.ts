import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity, ActivityActions } from "@/lib/activity-log"
import { processImage, saveFile, deleteFile } from "@/lib/media"

// Allow up to 10MB uploads in this route handler
export const maxDuration = 60 // seconds
export const dynamic = "force-dynamic"

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml", "image/avif"]
const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

// GET /api/media — List media files for the current tenant
export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const folder = req.nextUrl.searchParams.get("folder")
  const search = req.nextUrl.searchParams.get("search")

  const where: Record<string, unknown> = {
    tenantId: session.user.tenantId,
  }

  if (folder) where.folder = folder
  if (search) {
    where.OR = [
      { filename: { contains: search } },
      { altText: { contains: search } },
      { tags: { contains: search } },
    ]
  }

  const mediaFiles = await prisma.mediaFile.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 50,
  })

  return NextResponse.json(mediaFiles)
}

// POST /api/media — Upload a file
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin", "editor"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  try {
    const formData = await req.formData()
    const file = formData.get("file") as File | null
    const folder = (formData.get("folder") as string) || "general"
    const altText = (formData.get("altText") as string) || ""

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File too large. Maximum size is 10MB." },
        { status: 400 }
      )
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const isImage = IMAGE_TYPES.includes(file.type)

    let mediaData: {
      filename: string
      url: string
      mimeType: string
      size: number
      width?: number
      height?: number
    }

    if (isImage && file.type !== "image/svg+xml") {
      // Process image: convert to WebP + generate responsive sizes
      const result = await processImage(
        buffer,
        file.name,
        session.user.tenantId
      )
      mediaData = {
        filename: result.filename,
        url: result.url,
        mimeType: result.mimeType,
        size: result.size,
        width: result.width,
        height: result.height,
      }
    } else {
      // Save as-is for non-image files or SVGs
      const result = await saveFile(
        buffer,
        file.name,
        file.type,
        session.user.tenantId
      )
      mediaData = {
        filename: result.filename,
        url: result.url,
        mimeType: file.type,
        size: result.size,
      }
    }

    // Save to database
    const mediaFile = await prisma.mediaFile.create({
      data: {
        tenantId: session.user.tenantId,
        filename: mediaData.filename,
        url: mediaData.url,
        mimeType: mediaData.mimeType,
        size: mediaData.size,
        width: mediaData.width || null,
        height: mediaData.height || null,
        altText,
        folder,
      },
    })

    logActivity({
      tenantId: session.user.tenantId,
      userId: session.user.id,
      userName: session.user.name,
      action: ActivityActions.MEDIA_UPLOADED,
      target: "media",
      targetId: mediaFile.id,
      metadata: { filename: mediaFile.filename, mimeType: mediaFile.mimeType, size: mediaFile.size },
    })

    return NextResponse.json(mediaFile, { status: 201 })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json(
      { error: "Failed to upload file" },
      { status: 500 }
    )
  }
}

// DELETE /api/media — Batch delete multiple media files
export async function DELETE(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  try {
    const body = await req.json()
    const mediaIds = body.mediaIds as string[]

    if (!Array.isArray(mediaIds) || mediaIds.length === 0) {
      return NextResponse.json(
        { error: "mediaIds array is required" },
        { status: 400 }
      )
    }

    // Fetch all media files that belong to this tenant
    const mediaFiles = await prisma.mediaFile.findMany({
      where: {
        id: { in: mediaIds },
        tenantId: session.user.tenantId,
      },
    })

    if (mediaFiles.length === 0) {
      return NextResponse.json(
        { error: "No matching files found" },
        { status: 404 }
      )
    }

    // Delete physical files
    for (const file of mediaFiles) {
      try {
        await deleteFile(session.user.tenantId, file.filename)
      } catch {
        // Continue even if individual file deletion fails
      }
    }

    // Delete database records
    await prisma.mediaFile.deleteMany({
      where: {
        id: { in: mediaFiles.map((f) => f.id) },
        tenantId: session.user.tenantId,
      },
    })

    logActivity({
      tenantId: session.user.tenantId,
      userId: session.user.id,
      userName: session.user.name,
      action: ActivityActions.MEDIA_DELETED,
      target: "media",
      metadata: { count: mediaFiles.length, filenames: mediaFiles.map((f) => f.filename) },
    })

    return NextResponse.json({
      success: true,
      deleted: mediaFiles.length,
    })
  } catch (error) {
    console.error("Batch delete error:", error)
    return NextResponse.json(
      { error: "Failed to delete files" },
      { status: 500 }
    )
  }
}
