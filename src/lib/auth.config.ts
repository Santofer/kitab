import type { NextAuthConfig } from "next-auth"

// This config runs on the Edge (middleware)
// It should NOT import Prisma, bcrypt, or any Node.js-only modules

export const authConfig = {
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  useSecureCookies: process.env.NEXTAUTH_URL?.startsWith("https://") ?? false,
  providers: [
    // Providers are configured in the full auth.ts
    // We need an empty array here for the middleware to work
  ],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user
      const pathname = nextUrl.pathname

      const protectedPaths = ["/dashboard", "/sites", "/settings", "/media", "/team"]
      const isProtected = protectedPaths.some((p) => pathname.startsWith(p))

      if (isProtected && !isLoggedIn) {
        const loginUrl = new URL("/login", nextUrl)
        loginUrl.searchParams.set("callbackUrl", pathname)
        return Response.redirect(loginUrl)
      }

      // If logged in and on login/register, redirect to dashboard
      if (isLoggedIn && (pathname === "/login" || pathname === "/register")) {
        return Response.redirect(new URL("/dashboard", nextUrl))
      }

      return true
    },
    async jwt({ token, user }) {
      if (user) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const u = user as any
        token.role = u.role
        token.tenantId = u.tenantId
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ;(session.user as any).role = token.role
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ;(session.user as any).tenantId = token.tenantId
      }
      return session
    },
  },
} satisfies NextAuthConfig
