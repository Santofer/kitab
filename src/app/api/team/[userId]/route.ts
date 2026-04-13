import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

type RouteParams = { params: Promise<{ userId: string }> }

const updateRoleSchema = z.object({
  role: z.enum(["admin", "editor", "viewer"]),
})

// PUT /api/team/[userId] — Change a user's role
export async function PUT(req: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  const tenantId = (session.user as { tenantId?: string }).tenantId
  if (!tenantId) {
    return NextResponse.json({ error: "No associated workspace" }, { status: 401 })
  }

  const role = (session.user as { role?: string }).role
  if (!role || !["super_admin", "owner"].includes(role)) {
    return NextResponse.json({ error: "Permissions insuffisantes" }, { status: 403 })
  }

  const { userId } = await params

  // Cannot change own role
  if (userId === session.user.id) {
    return NextResponse.json(
      { error: "Vous ne pouvez pas modifier votre propre role" },
      { status: 400 }
    )
  }

  const body = await req.json()
  const parsed = updateRoleSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  // Verify user belongs to the same tenant
  const targetUser = await prisma.user.findFirst({
    where: { id: userId, tenantId },
  })
  if (!targetUser) {
    return NextResponse.json(
      { error: "User not found" },
      { status: 404 }
    )
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { role: parsed.data.role },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
  })

  return NextResponse.json(updatedUser)
}

// DELETE /api/team/[userId] — Remove a user from the tenant
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  const tenantId = (session.user as { tenantId?: string }).tenantId
  if (!tenantId) {
    return NextResponse.json({ error: "No associated workspace" }, { status: 401 })
  }

  const role = (session.user as { role?: string }).role
  if (!role || !["super_admin", "owner"].includes(role)) {
    return NextResponse.json({ error: "Permissions insuffisantes" }, { status: 403 })
  }

  const { userId } = await params

  // Cannot remove self
  if (userId === session.user.id) {
    return NextResponse.json(
      { error: "You cannot remove yourself" },
      { status: 400 }
    )
  }

  // Verify user belongs to the same tenant
  const targetUser = await prisma.user.findFirst({
    where: { id: userId, tenantId },
  })
  if (!targetUser) {
    return NextResponse.json(
      { error: "User not found" },
      { status: 404 }
    )
  }

  // Remove user from tenant (set tenantId to null)
  await prisma.user.update({
    where: { id: userId },
    data: { tenantId: null },
  })

  return NextResponse.json({ success: true })
}
