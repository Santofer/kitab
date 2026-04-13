import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { testSmtpConnection } from "@/lib/smtp-test"

// POST /api/tenant/test-smtp — Test SMTP connection
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Only admins can test SMTP
  const role = (session.user as { role?: string }).role
  if (!["super_admin", "owner", "admin"].includes(role || "")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json()
  const { host, port, user, pass, secure } = body

  if (!host) {
    return NextResponse.json({ success: false, error: "SMTP host is required" })
  }

  const result = await testSmtpConnection({
    host,
    port: port || 587,
    user,
    pass,
    secure: secure || false,
  })

  return NextResponse.json(result)
}
