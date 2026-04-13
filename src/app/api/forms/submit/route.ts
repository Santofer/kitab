import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { sendFormNotification, sendWebhookNotification } from "@/lib/email"

const submitFormSchema = z.object({
  siteId: z.string(),
  formId: z.string(),
  data: z.record(z.string(), z.unknown()),
  webhookUrl: z.string().url().optional(),
})

// Simple in-memory rate limiting
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT_MAX = 5
const RATE_LIMIT_WINDOW = 60 * 1000 // 1 minute

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const entry = rateLimitMap.get(ip)

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW })
    return false
  }

  entry.count++
  return entry.count > RATE_LIMIT_MAX
}

/**
 * Validate a webhook URL: must be HTTPS (not localhost/internal IPs)
 */
function isValidWebhookUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== "https:") return false
    const host = parsed.hostname.toLowerCase()
    // Block localhost, private IPs, and link-local
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "0.0.0.0" ||
      host.startsWith("192.168.") ||
      host.startsWith("10.") ||
      host.startsWith("172.") ||
      host === "::1"
    ) {
      return false
    }
    return true
  } catch {
    return false
  }
}

// POST /api/forms/submit — Public endpoint (no auth)
export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = submitFormSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  // Extract IP
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"

  // Rate limit check
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many submissions. Try again in a minute." },
      { status: 429 }
    )
  }

  // Verify site exists and is published
  const site = await prisma.site.findFirst({
    where: {
      id: parsed.data.siteId,
      status: "published",
    },
  })
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 })
  }

  const userAgent = req.headers.get("user-agent") || null

  const submission = await prisma.formSubmission.create({
    data: {
      siteId: parsed.data.siteId,
      formId: parsed.data.formId,
      data: JSON.stringify(parsed.data.data),
      ip,
      userAgent,
    },
  })

  // After submission creation, send notifications (non-blocking)
  const siteConfig = await prisma.site.findUnique({
    where: { id: parsed.data.siteId },
    select: { name: true, notificationEmail: true, notificationWebhook: true },
  })

  const notificationMethods: string[] = []

  const webhookPayload = {
    event: "form_submission",
    siteId: parsed.data.siteId,
    formId: parsed.data.formId,
    submissionId: submission.id,
    data: parsed.data.data,
    submittedAt: submission.submittedAt,
  }

  if (siteConfig?.notificationEmail) {
    sendFormNotification({
      to: siteConfig.notificationEmail,
      siteName: siteConfig.name,
      formId: parsed.data.formId,
      data: parsed.data.data as Record<string, unknown>,
    }).then(() => notificationMethods.push("email")).catch(console.error)
  }

  // Site-level webhook
  if (siteConfig?.notificationWebhook) {
    sendWebhookNotification({
      url: siteConfig.notificationWebhook,
      payload: webhookPayload,
    }).then(() => notificationMethods.push("webhook")).catch(console.error)
  }

  // Per-form webhook (if provided and valid)
  const perFormWebhook = parsed.data.webhookUrl
  if (perFormWebhook && isValidWebhookUrl(perFormWebhook)) {
    sendWebhookNotification({
      url: perFormWebhook,
      payload: webhookPayload,
    }).then(() => notificationMethods.push("form-webhook")).catch(console.error)
  }

  // Update notification status (fire and forget)
  if (siteConfig?.notificationEmail || siteConfig?.notificationWebhook || perFormWebhook) {
    setTimeout(async () => {
      try {
        await prisma.formSubmission.update({
          where: { id: submission.id },
          data: { notificationSent: notificationMethods.join(",") || "attempted" },
        })
      } catch {}
    }, 3000)
  }

  return NextResponse.json({ id: submission.id }, { status: 201 })
}
