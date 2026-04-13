import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

type Props = {
  params: Promise<{ submissionId: string }>
}

// PUT /api/forms/[submissionId]/read — Mark submission as read
export async function PUT(req: NextRequest, { params }: Props) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { submissionId } = await params

  const submission = await prisma.formSubmission.findFirst({
    where: {
      id: submissionId,
      site: { tenantId: session.user.tenantId },
    },
  })

  if (!submission) {
    return NextResponse.json(
      { error: "Submission not found" },
      { status: 404 }
    )
  }

  const updated = await prisma.formSubmission.update({
    where: { id: submissionId },
    data: { isRead: true },
  })

  return NextResponse.json(updated)
}
