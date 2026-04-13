import { NextRequest, NextResponse } from "next/server"
import path from "path"
import fs from "fs/promises"

// Content type mapping
const MIME_TYPES: Record<string, string> = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".pdf": "application/pdf",
  ".txt": "text/plain",
}

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads")

/**
 * GET /uploads/[...path] — Serve uploaded files from disk
 * This is needed because Next.js standalone mode doesn't serve
 * files added to /public after build time.
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path: pathSegments } = await params

  // Sanitize: prevent path traversal
  const safePath = pathSegments
    .map((s) => s.replace(/\.\./g, "").replace(/[^a-zA-Z0-9._-]/g, ""))
    .join("/")

  if (!safePath || safePath.includes("..")) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 })
  }

  const filePath = path.join(UPLOAD_DIR, safePath)

  // Ensure the resolved path is still inside UPLOAD_DIR
  const resolved = path.resolve(filePath)
  if (!resolved.startsWith(path.resolve(UPLOAD_DIR))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  try {
    const stat = await fs.stat(filePath)
    if (!stat.isFile()) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }

    const buffer = await fs.readFile(filePath)
    const ext = path.extname(filePath).toLowerCase()
    const contentType = MIME_TYPES[ext] || "application/octet-stream"

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(stat.size),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    })
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }
}
