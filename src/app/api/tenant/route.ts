import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { validateSubdomain, validateCustomDomain } from "@/lib/domain-validation"

/** Mask API key: show only last 4 chars */
function maskKey(key: string | null | undefined): string | null {
  if (!key) return null
  if (key.length <= 4) return "••••"
  return "••••••••" + key.slice(-4)
}

const updateTenantSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  subdomain: z.string().min(1).max(63).optional(),
  customDomain: z.string().max(253).optional().nullable(),
  plan: z.enum(["free", "starter", "pro", "enterprise"]).optional(),
  // AI Provider Settings
  aiAnthropicKey: z.string().max(500).optional().nullable(),
  aiAnthropicModel: z.string().max(100).optional().nullable(),
  aiOpenaiKey: z.string().max(500).optional().nullable(),
  aiOpenaiModel: z.string().max(100).optional().nullable(),
  aiOllamaUrl: z.string().max(500).optional().nullable(),
  aiOllamaModel: z.string().max(100).optional().nullable(),
  // SMTP Settings
  smtpHost: z.string().max(253).optional().nullable(),
  smtpPort: z.number().int().min(1).max(65535).optional().nullable(),
  smtpUser: z.string().max(253).optional().nullable(),
  smtpPass: z.string().max(500).optional().nullable(),
  smtpFrom: z.string().max(253).optional().nullable(),
  smtpSecure: z.boolean().optional(),
})

// GET /api/tenant — Get current tenant info
export async function GET() {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  const tenantId = (session.user as { tenantId?: string }).tenantId
  if (!tenantId) {
    return NextResponse.json({ error: "No associated workspace" }, { status: 401 })
  }

  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: {
      id: true,
      name: true,
      slug: true,
      subdomain: true,
      customDomain: true,
      plan: true,
      logo: true,
      brandColors: true,
      aiAnthropicKey: true,
      aiAnthropicModel: true,
      aiOpenaiKey: true,
      aiOpenaiModel: true,
      aiOllamaUrl: true,
      aiOllamaModel: true,
      smtpHost: true,
      smtpPort: true,
      smtpUser: true,
      smtpPass: true,
      smtpFrom: true,
      smtpSecure: true,
      createdAt: true,
      updatedAt: true,
    },
  })

  if (!tenant) {
    return NextResponse.json({ error: "Workspace not found" }, { status: 404 })
  }

  // Mask API keys and SMTP password — only return last 4 chars
  const masked = {
    ...tenant,
    aiAnthropicKey: maskKey(tenant.aiAnthropicKey),
    aiOpenaiKey: maskKey(tenant.aiOpenaiKey),
    smtpPass: maskKey(tenant.smtpPass),
  }

  return NextResponse.json(masked)
}

// PUT /api/tenant — Update tenant info
export async function PUT(req: NextRequest) {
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
  const parsed = updateTenantSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const {
    name, subdomain, customDomain, plan,
    aiAnthropicKey, aiAnthropicModel,
    aiOpenaiKey, aiOpenaiModel,
    aiOllamaUrl, aiOllamaModel,
    smtpHost, smtpPort, smtpUser, smtpPass, smtpFrom, smtpSecure,
  } = parsed.data

  // Validate subdomain
  if (subdomain !== undefined) {
    const subdomainValidation = validateSubdomain(subdomain)
    if (!subdomainValidation.valid) {
      return NextResponse.json(
        { error: subdomainValidation.error },
        { status: 400 }
      )
    }

    // Check uniqueness (exclude current tenant)
    const existingSubdomain = await prisma.tenant.findFirst({
      where: {
        subdomain,
        id: { not: tenantId },
      },
    })
    if (existingSubdomain) {
      return NextResponse.json(
        { error: "This subdomain is already in use" },
        { status: 409 }
      )
    }
  }

  // Validate custom domain
  if (customDomain !== undefined && customDomain !== null && customDomain !== "") {
    const domainValidation = validateCustomDomain(customDomain)
    if (!domainValidation.valid) {
      return NextResponse.json(
        { error: domainValidation.error },
        { status: 400 }
      )
    }

    // Check uniqueness (exclude current tenant)
    const existingDomain = await prisma.tenant.findFirst({
      where: {
        customDomain,
        id: { not: tenantId },
      },
    })
    if (existingDomain) {
      return NextResponse.json(
        { error: "This custom domain is already in use" },
        { status: 409 }
      )
    }
  }

  // Build update data
  const updateData: Record<string, unknown> = {}
  if (name !== undefined) updateData.name = name
  if (subdomain !== undefined) updateData.subdomain = subdomain
  if (customDomain !== undefined) updateData.customDomain = customDomain || null
  if (plan !== undefined) {
    // Only super_admin and owner can change plans
    if (!["super_admin", "owner"].includes(role!)) {
      return NextResponse.json({ error: "Only the owner can change the plan" }, { status: 403 })
    }
    updateData.plan = plan
  }

  // AI fields — skip masked values (starting with "••")
  if (aiAnthropicKey !== undefined && !aiAnthropicKey?.startsWith("••")) {
    updateData.aiAnthropicKey = aiAnthropicKey || null
  }
  if (aiAnthropicModel !== undefined) updateData.aiAnthropicModel = aiAnthropicModel || null
  if (aiOpenaiKey !== undefined && !aiOpenaiKey?.startsWith("••")) {
    updateData.aiOpenaiKey = aiOpenaiKey || null
  }
  if (aiOpenaiModel !== undefined) updateData.aiOpenaiModel = aiOpenaiModel || null
  if (aiOllamaUrl !== undefined) updateData.aiOllamaUrl = aiOllamaUrl || null
  if (aiOllamaModel !== undefined) updateData.aiOllamaModel = aiOllamaModel || null

  // SMTP fields — skip masked password values
  if (smtpHost !== undefined) updateData.smtpHost = smtpHost || null
  if (smtpPort !== undefined) updateData.smtpPort = smtpPort || null
  if (smtpUser !== undefined) updateData.smtpUser = smtpUser || null
  if (smtpPass !== undefined && !smtpPass?.startsWith("••")) {
    updateData.smtpPass = smtpPass || null
  }
  if (smtpFrom !== undefined) updateData.smtpFrom = smtpFrom || null
  if (smtpSecure !== undefined) updateData.smtpSecure = smtpSecure

  const tenant = await prisma.tenant.update({
    where: { id: tenantId },
    data: updateData,
    select: {
      id: true,
      name: true,
      slug: true,
      subdomain: true,
      customDomain: true,
      plan: true,
      logo: true,
      brandColors: true,
      aiAnthropicKey: true,
      aiAnthropicModel: true,
      aiOpenaiKey: true,
      aiOpenaiModel: true,
      aiOllamaUrl: true,
      aiOllamaModel: true,
      smtpHost: true,
      smtpPort: true,
      smtpUser: true,
      smtpPass: true,
      smtpFrom: true,
      smtpSecure: true,
      createdAt: true,
      updatedAt: true,
    },
  })

  // Mask API keys and SMTP password in response
  const masked = {
    ...tenant,
    aiAnthropicKey: maskKey(tenant.aiAnthropicKey),
    aiOpenaiKey: maskKey(tenant.aiOpenaiKey),
    smtpPass: maskKey(tenant.smtpPass),
  }

  return NextResponse.json(masked)
}
