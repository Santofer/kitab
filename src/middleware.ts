import NextAuth from "next-auth"
import { NextResponse } from "next/server"
import { authConfig } from "@/lib/auth.config"

const { auth } = NextAuth(authConfig)

const BASE_DOMAIN = process.env.BASE_DOMAIN || "localhost"
const SITE_BASE_DOMAIN = process.env.SITE_BASE_DOMAIN || BASE_DOMAIN

export default auth((req) => {
  const hostname = req.headers.get("host") || "localhost:3000"
  const pathname = req.nextUrl.pathname

  // Skip static files, Next.js internals, and API routes
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/uploads")
  ) {
    return NextResponse.next()
  }

  // Skip actual static files (but allow sitemap.xml and robots.txt for sites)
  const isSeoFile =
    pathname === "/sitemap.xml" || pathname === "/robots.txt"
  if (pathname.includes(".") && !isSeoFile) {
    return NextResponse.next()
  }

  // Determine if this is an admin host
  const host = hostname.split(":")[0]
  const adminHost = (process.env.ADMIN_HOSTNAME || "localhost:3000").split(":")[0]
  const isPrivateIP = /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)

  // Check if this is a site subdomain (e.g., mysite.example.com)
  const isSiteSubdomain =
    (host.endsWith(`.${adminHost}`) && host !== adminHost) ||
    (BASE_DOMAIN !== "localhost" && host.endsWith(`.${BASE_DOMAIN}`) && host !== BASE_DOMAIN && host !== `app.${BASE_DOMAIN}`) ||
    (SITE_BASE_DOMAIN !== BASE_DOMAIN && host.endsWith(`.${SITE_BASE_DOMAIN}`) && host !== SITE_BASE_DOMAIN)

  const isAdmin =
    !isSiteSubdomain && (
      host === "localhost" ||
      host === "127.0.0.1" ||
      isPrivateIP ||
      host === adminHost
    )

  // --- ADMIN HOST ---
  if (isAdmin) {
    if (pathname === "/") {
      const url = req.nextUrl.clone()
      url.pathname = req.auth ? "/dashboard" : "/login"
      return NextResponse.redirect(url)
    }

    return NextResponse.next()
  }

  // --- PUBLIC SITES (subdomain or custom domain) ---
  const url = req.nextUrl.clone()
  url.pathname = pathname === "/" ? "/site/index" : `/site${pathname}`

  const response = NextResponse.rewrite(url)
  response.headers.set("x-tenant-host", hostname)

  // Security headers for published sites
  response.headers.set("X-Content-Type-Options", "nosniff")
  response.headers.set("X-Frame-Options", "SAMEORIGIN")
  response.headers.set("X-XSS-Protection", "1; mode=block")
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin")
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")

  return response
})

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|uploads/).*)",
  ],
}
