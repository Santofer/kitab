import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

async function requireSuperAdmin() {
  const session = await auth()
  if (!session?.user) return null
  const role = (session.user as { role?: string }).role
  if (role !== "super_admin") return null
  return session
}

// GET /api/admin/tenants/[tenantId] — Get tenant details with users
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  const session = await requireSuperAdmin()
  if (!session) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 })
  }

  const { tenantId } = await params

  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    include: {
      users: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
        },
        orderBy: { createdAt: "asc" },
      },
      _count: {
        select: { sites: true },
      },
    },
  })

  if (!tenant) {
    return NextResponse.json({ error: "Workspace not found" }, { status: 404 })
  }

  return NextResponse.json(tenant)
}

const updateTenantSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  plan: z.enum(["free", "starter", "pro", "enterprise"]).optional(),
  subdomain: z.string().min(1).max(63).optional(),
  customDomain: z.string().max(253).optional().nullable(),
})

// PUT /api/admin/tenants/[tenantId] — Update tenant (super_admin only)
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  const session = await requireSuperAdmin()
  if (!session) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 })
  }

  const { tenantId } = await params
  const body = await req.json()
  const parsed = updateTenantSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const { name, plan, subdomain, customDomain } = parsed.data
  const updateData: Record<string, unknown> = {}

  if (name !== undefined) updateData.name = name
  if (plan !== undefined) updateData.plan = plan
  if (subdomain !== undefined) {
    const existingSub = await prisma.tenant.findFirst({
      where: { subdomain, id: { not: tenantId } },
    })
    if (existingSub) {
      return NextResponse.json({ error: "This subdomain is already in use" }, { status: 409 })
    }
    updateData.subdomain = subdomain
  }
  if (customDomain !== undefined) {
    updateData.customDomain = customDomain || null
  }

  const tenant = await prisma.tenant.update({
    where: { id: tenantId },
    data: updateData,
  })

  return NextResponse.json(tenant)
}

// DELETE /api/admin/tenants/[tenantId] — Delete tenant (super_admin only)
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  const session = await requireSuperAdmin()
  if (!session) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 })
  }

  const { tenantId } = await params

  // Don't allow deleting the tenant the super_admin belongs to
  const userTenantId = (session.user as { tenantId?: string }).tenantId
  if (tenantId === userTenantId) {
    return NextResponse.json(
      { error: "You cannot delete your own workspace" },
      { status: 400 }
    )
  }

  await prisma.tenant.delete({ where: { id: tenantId } })

  return NextResponse.json({ success: true })
}
