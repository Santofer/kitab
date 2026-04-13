import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

// Super admin guard
async function requireSuperAdmin() {
  const session = await auth()
  if (!session?.user) return null
  const role = (session.user as { role?: string }).role
  if (role !== "super_admin") return null
  return session
}

// GET /api/admin/tenants — List all tenants (super_admin only)
export async function GET(req: NextRequest) {
  const session = await requireSuperAdmin()
  if (!session) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const search = searchParams.get("search") || ""

  const tenants = await prisma.tenant.findMany({
    where: search
      ? {
          OR: [
            { name: { contains: search } },
            { slug: { contains: search } },
            { subdomain: { contains: search } },
          ],
        }
      : undefined,
    include: {
      _count: {
        select: {
          users: true,
          sites: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json(tenants)
}

const createTenantSchema = z.object({
  name: z.string().min(1).max(100),
  plan: z.enum(["free", "starter", "pro", "enterprise"]).optional(),
  subdomain: z.string().min(1).max(63).optional(),
  // Optionally create an owner user
  ownerEmail: z.string().email().optional(),
  ownerName: z.string().min(1).max(100).optional(),
  ownerPassword: z.string().min(8).max(100).optional(),
})

// POST /api/admin/tenants — Create a new tenant (super_admin only)
export async function POST(req: NextRequest) {
  const session = await requireSuperAdmin()
  if (!session) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 })
  }

  const body = await req.json()
  const parsed = createTenantSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const { name, plan, subdomain, ownerEmail, ownerName, ownerPassword } = parsed.data

  // Generate slug
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

  // Check slug uniqueness
  const existing = await prisma.tenant.findUnique({ where: { slug } })
  if (existing) {
    return NextResponse.json({ error: "A workspace with this name already exists" }, { status: 409 })
  }

  // Check subdomain uniqueness
  if (subdomain) {
    const existingSub = await prisma.tenant.findFirst({ where: { subdomain } })
    if (existingSub) {
      return NextResponse.json({ error: "This subdomain is already in use" }, { status: 409 })
    }
  }

  // Check owner email uniqueness
  if (ownerEmail) {
    const existingUser = await prisma.user.findUnique({ where: { email: ownerEmail } })
    if (existingUser) {
      return NextResponse.json({ error: "This email is already in use" }, { status: 409 })
    }
  }

  const result = await prisma.$transaction(async (tx) => {
    const tenant = await tx.tenant.create({
      data: {
        name,
        slug,
        subdomain: subdomain || slug,
        plan: plan || "free",
      },
    })

    let owner = null
    if (ownerEmail && ownerPassword) {
      const bcrypt = await import("bcryptjs")
      const hashedPassword = await bcrypt.hash(ownerPassword, 12)
      owner = await tx.user.create({
        data: {
          name: ownerName || ownerEmail.split("@")[0],
          email: ownerEmail,
          hashedPassword,
          role: "owner",
          tenantId: tenant.id,
        },
      })
    }

    return { tenant, owner }
  })

  return NextResponse.json(result, { status: 201 })
}
