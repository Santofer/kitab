import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"

// POST /api/import/fetch-url — Fetch HTML from a URL for import
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let url: string
  try {
    const body = await req.json()
    url = body.url
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  if (!url || typeof url !== "string") {
    return NextResponse.json({ error: "URL is required" }, { status: 400 })
  }

  // Validate URL format
  let parsedUrl: URL
  try {
    parsedUrl = new URL(url)
  } catch {
    return NextResponse.json({ error: "Invalid URL format" }, { status: 400 })
  }

  // Only allow http/https
  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    return NextResponse.json({ error: "Only HTTP/HTTPS URLs are supported" }, { status: 400 })
  }

  // Block internal/private IPs for SSRF protection
  const hostname = parsedUrl.hostname.toLowerCase()
  const blockedPatterns = [
    /^localhost$/,
    /^127\./,
    /^10\./,
    /^172\.(1[6-9]|2\d|3[01])\./,
    /^192\.168\./,
    /^0\./,
    /^169\.254\./,
    /^\[::1\]$/,
    /^::1$/,
    /\.local$/,
    /\.internal$/,
  ]

  if (blockedPatterns.some((p) => p.test(hostname))) {
    return NextResponse.json({ error: "Internal URLs are not allowed" }, { status: 403 })
  }

  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 15000) // 15s timeout

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; Kitab/1.0; +https://github.com/Santofer/kitab)",
        Accept: "text/html,application/xhtml+xml,*/*",
      },
      redirect: "follow",
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      return NextResponse.json(
        { error: `Failed to fetch URL: HTTP ${response.status}` },
        { status: 502 }
      )
    }

    const contentType = response.headers.get("content-type") || ""
    if (!contentType.includes("text/html") && !contentType.includes("application/xhtml")) {
      return NextResponse.json(
        { error: `URL did not return HTML (got ${contentType})` },
        { status: 400 }
      )
    }

    const html = await response.text()

    // Limit response size (max 2MB)
    if (html.length > 2 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Page is too large (>2MB). Try a smaller page." },
        { status: 400 }
      )
    }

    // Extract the <body> content to reduce noise
    const bodyHtml = extractBody(html)

    return NextResponse.json({
      html: bodyHtml,
      sourceUrl: url,
      size: bodyHtml.length,
    })
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return NextResponse.json({ error: "Request timed out (15s)" }, { status: 504 })
    }
    console.error("[fetch-url] Error:", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch URL" },
      { status: 500 }
    )
  }
}

/** Extract the <body> content from full HTML, stripping scripts and styles */
function extractBody(html: string): string {
  // Try to extract body content
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i)
  let body = bodyMatch ? bodyMatch[1] : html

  // Remove script tags and their content
  body = body.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")

  // Remove style tags and their content
  body = body.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")

  // Remove comments
  body = body.replace(/<!--[\s\S]*?-->/g, "")

  // Remove noscript
  body = body.replace(/<noscript\b[^<]*(?:(?!<\/noscript>)<[^<]*)*<\/noscript>/gi, "")

  return body.trim()
}
