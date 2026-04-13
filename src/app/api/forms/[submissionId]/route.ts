import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

type Props = {
  params: Promise<{ submissionId: string }>
}

// DELETE /api/forms/[submissionId] — Delete a form submission
export async function DELETE(req: NextRequest, { params }: Props) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { submissionId } = await params

  // Verify the submission belongs to a site owned by the user's tenant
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

  await prisma.formSubmission.delete({
    where: { id: submissionId },
  })

  return NextResponse.json({ success: true })
}
