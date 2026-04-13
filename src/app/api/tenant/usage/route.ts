import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getPlanUsage } from "@/lib/plan-limits"

// GET /api/tenant/usage — Get plan usage for current tenant
export async function GET() {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const usage = await getPlanUsage(session.user.tenantId)
  return NextResponse.json(usage)
}
