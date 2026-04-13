import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"

const PEXELS_KEY = process.env.PEXELS_API_KEY ?? ""

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (!PEXELS_KEY) {
    return NextResponse.json({ error: "Pexels API key not configured" }, { status: 503 })
  }

  const { searchParams } = new URL(req.url)
  const q = searchParams.get("q") || "architecture"
  const page = searchParams.get("page") || "1"
  const perPage = searchParams.get("per_page") || "20"

  const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&per_page=${perPage}&page=${page}`

  const res = await fetch(url, {
    headers: { Authorization: PEXELS_KEY },
    next: { revalidate: 3600 },
  })

  if (!res.ok) {
    return NextResponse.json({ error: "Pexels request failed" }, { status: res.status })
  }

  const data = await res.json()

  const photos = (data.photos ?? []).map(
    (p: { id: number; alt: string; photographer: string; src: Record<string, string> }) => ({
      id: p.id,
      alt: p.alt,
      photographer: p.photographer,
      src: {
        medium: p.src.medium,
        large: p.src.large,
      },
    })
  )

  return NextResponse.json({
    photos,
    total_results: data.total_results,
    next_page: data.next_page ? Number(page) + 1 : null,
  })
}
