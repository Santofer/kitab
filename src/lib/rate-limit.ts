/**
 * Shared in-memory rate limiter for API routes.
 * Uses a Map with automatic cleanup to prevent memory leaks.
 */

interface RateLimitEntry {
  count: number
  resetAt: number
}

interface RateLimitConfig {
  /** Max requests per window */
  max: number
  /** Time window in milliseconds */
  windowMs: number
}

// Global rate limit stores keyed by route name
const stores = new Map<string, Map<string, RateLimitEntry>>()

// Cleanup interval — runs every 5 minutes
let cleanupInterval: ReturnType<typeof setInterval> | null = null

function ensureCleanup() {
  if (cleanupInterval) return
  cleanupInterval = setInterval(() => {
    const now = Date.now()
    for (const [, store] of stores) {
      for (const [key, entry] of store) {
        if (now > entry.resetAt) store.delete(key)
      }
    }
  }, 5 * 60 * 1000)
  // Allow the timer to not prevent process exit
  if (cleanupInterval && typeof cleanupInterval === "object" && "unref" in cleanupInterval) {
    (cleanupInterval as NodeJS.Timeout).unref()
  }
}

function getStore(name: string): Map<string, RateLimitEntry> {
  if (!stores.has(name)) {
    stores.set(name, new Map())
  }
  return stores.get(name)!
}

/**
 * Check rate limit for a given key (usually IP).
 * Returns { limited: false } if allowed, { limited: true, retryAfter } if rate limited.
 */
export function checkRateLimit(
  routeName: string,
  key: string,
  config: RateLimitConfig
): { limited: boolean; retryAfter?: number } {
  ensureCleanup()
  const store = getStore(routeName)
  const now = Date.now()
  const entry = store.get(key)

  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + config.windowMs })
    return { limited: false }
  }

  entry.count++
  if (entry.count > config.max) {
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000)
    return { limited: true, retryAfter }
  }

  return { limited: false }
}

/**
 * Extract client IP from request headers.
 */
export function getClientIP(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")
  if (forwarded) return forwarded.split(",")[0].trim()
  return request.headers.get("x-real-ip") || "unknown"
}

/**
 * Helper to create a 429 response.
 */
export function rateLimitResponse(retryAfter: number = 60): Response {
  return new Response(
    JSON.stringify({ error: "Too many requests. Please try again later." }),
    {
      status: 429,
      headers: {
        "Content-Type": "application/json",
        "Retry-After": String(retryAfter),
      },
    }
  )
}
