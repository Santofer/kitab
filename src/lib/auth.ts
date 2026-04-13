import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { z } from "zod"
import { authConfig } from "./auth.config"

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          const parsed = loginSchema.safeParse(credentials)
          if (!parsed.success) {
            console.error("[auth] Login validation failed:", parsed.error.flatten())
            return null
          }

          const { email, password } = parsed.data
          console.log("[auth] Login attempt for:", email)

          const user = await prisma.user.findUnique({
            where: { email },
            include: { tenant: true },
          })

          if (!user) {
            console.error("[auth] User not found:", email)
            return null
          }
          if (!user.hashedPassword) {
            console.error("[auth] User has no password:", email)
            return null
          }

          console.log("[auth] User found, comparing password...")
          const isValid = await bcrypt.compare(password, user.hashedPassword)
          if (!isValid) {
            console.error("[auth] Invalid password for:", email)
            return null
          }

          console.log("[auth] Login successful for:", email)
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            image: user.image,
            role: user.role,
            tenantId: user.tenantId,
          }
        } catch (error) {
          console.error("[auth] Authorize error:", error)
          return null
        }
      },
    }),
    // Magic link provider will be added when SMTP is configured
    // Nodemailer({
    //   server: {
    //     host: process.env.SMTP_HOST,
    //     port: Number(process.env.SMTP_PORT),
    //     auth: {
    //       user: process.env.SMTP_USER,
    //       pass: process.env.SMTP_PASS,
    //     },
    //   },
    //   from: process.env.SMTP_FROM,
    // }),
  ],
})
