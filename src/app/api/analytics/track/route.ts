import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"

// Simple in-memory rate limiter: max 10 requests per IP per minute
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const entry = rateLimitMap.get(ip)

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 60_000 })
    return false
  }

  if (entry.count >= 10) {
    return true
  }

  entry.count++
  return false
}

// Periodically clean up stale entries (every 5 minutes)
setInterval(() => {
  const now = Date.now()
  for (const [ip, entry] of rateLimitMap) {
    if (now > entry.resetAt) {
      rateLimitMap.delete(ip)
    }
  }
}, 5 * 60_000)

function detectDevice(userAgent: string): string {
  if (/tablet/i.test(userAgent)) return "tablet"
  if (/mobile/i.test(userAgent)) return "mobile"
  return "desktop"
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown"

    if (isRateLimited(ip)) {
      return new Response(null, { status: 429 })
    }

    const body = await req.json()
    const { siteId, pageSlug, referrer } = body

    if (!siteId || !pageSlug) {
      return new Response(null, { status: 400 })
    }

    const userAgent = req.headers.get("user-agent") || null
    const device = userAgent ? detectDevice(userAgent) : null

    await prisma.pageView.create({
      data: {
        siteId,
        pageSlug,
        referrer: referrer || null,
        userAgent,
        device,
      },
    })

    return new Response(null, { status: 204 })
  } catch {
    return new Response(null, { status: 500 })
  }
}
