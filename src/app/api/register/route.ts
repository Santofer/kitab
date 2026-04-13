import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { z } from "zod"
import { checkRateLimit, getClientIP, rateLimitResponse } from "@/lib/rate-limit"

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  companyName: z.string().min(2).max(100).optional(),
  inviteToken: z.string().optional(),
})

// POST /api/register — Register a new user + tenant, or join via invite
export async function POST(req: NextRequest) {
  const ip = getClientIP(req)
  const { limited, retryAfter } = checkRateLimit("register", ip, { max: 5, windowMs: 60_000 })
  if (limited) return rateLimitResponse(retryAfter)

  const body = await req.json()
  const parsed = registerSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const { name, email, password, inviteToken, companyName } = parsed.data

  // Check if email already exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
  })
  if (existingUser) {
    return NextResponse.json(
      { error: "An account with this email already exists" },
      { status: 409 }
    )
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 12)

  // ── Invite flow ──
  if (inviteToken) {
    const invite = await prisma.teamInvite.findUnique({
      where: { token: inviteToken },
    })

    if (!invite) {
      return NextResponse.json(
        { error: "Invalid invitation" },
        { status: 400 }
      )
    }

    if (invite.usedAt) {
      return NextResponse.json(
        { error: "This invitation has already been used" },
        { status: 400 }
      )
    }

    if (invite.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "This invitation has expired" },
        { status: 400 }
      )
    }

    // Create user with tenant and role from invite, mark invite as used
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
          hashedPassword,
          role: invite.role,
          tenantId: invite.tenantId,
        },
      })

      await tx.teamInvite.update({
        where: { id: invite.id },
        data: { usedAt: new Date() },
      })

      return { user }
    })

    return NextResponse.json(
      {
        message: "Account created successfully",
        userId: result.user.id,
        tenantId: invite.tenantId,
      },
      { status: 201 }
    )
  }

  // ── Standard flow (assign to default tenant) ──
  const defaultTenant = await prisma.tenant.findFirst({
    where: { slug: "default" },
  })

  if (!defaultTenant) {
    return NextResponse.json(
      { error: "Default tenant not found. Run the seed script first." },
      { status: 500 }
    )
  }

  const user = await prisma.user.create({
    data: {
      name,
      email,
      hashedPassword,
      role: "editor",
      tenantId: defaultTenant.id,
    },
  })

  const result = { tenant: defaultTenant, user }

  return NextResponse.json(
    {
      message: "Account created successfully",
      userId: result.user.id,
      tenantId: result.tenant.id,
    },
    { status: 201 }
  )
}
