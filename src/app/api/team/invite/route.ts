import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { nanoid } from "nanoid"

const inviteSchema = z.object({
  email: z.string().email(),
  role: z.enum(["admin", "editor", "viewer"]),
})

// POST /api/team/invite — Create a team invitation
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  const tenantId = (session.user as { tenantId?: string }).tenantId
  if (!tenantId) {
    return NextResponse.json({ error: "No associated workspace" }, { status: 401 })
  }

  const role = (session.user as { role?: string }).role
  if (!role || !["super_admin", "owner", "admin"].includes(role)) {
    return NextResponse.json({ error: "Permissions insuffisantes" }, { status: 403 })
  }

  const body = await req.json()
  const parsed = inviteSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const { email, role: inviteRole } = parsed.data

  // Check if user already exists in this tenant
  const existingUser = await prisma.user.findFirst({
    where: { email, tenantId },
  })
  if (existingUser) {
    return NextResponse.json(
      { error: "This user is already part of your team" },
      { status: 409 }
    )
  }

  // Generate token and expiry (7 days)
  const token = nanoid(32)
  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + 7)

  const invite = await prisma.teamInvite.create({
    data: {
      tenantId,
      email,
      role: inviteRole,
      token,
      expiresAt,
      createdBy: session.user.id,
    },
  })

  const baseUrl = req.nextUrl.origin
  const inviteUrl = `${baseUrl}/register?invite=${token}`

  return NextResponse.json(
    {
      id: invite.id,
      token,
      inviteUrl,
      email: invite.email,
      role: invite.role,
      expiresAt: invite.expiresAt,
    },
    { status: 201 }
  )
}

// GET /api/team/invite — List pending invites for the current tenant
export async function GET() {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  const tenantId = (session.user as { tenantId?: string }).tenantId
  if (!tenantId) {
    return NextResponse.json({ error: "No associated workspace" }, { status: 401 })
  }

  const role = (session.user as { role?: string }).role
  if (!role || !["super_admin", "owner", "admin"].includes(role)) {
    return NextResponse.json({ error: "Permissions insuffisantes" }, { status: 403 })
  }

  const invites = await prisma.teamInvite.findMany({
    where: {
      tenantId,
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      role: true,
      token: true,
      expiresAt: true,
      createdAt: true,
    },
  })

  return NextResponse.json(invites)
}
