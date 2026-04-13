import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"

// GET /api/blocks/search?q=hero — Search 21st.dev for components
export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const query = req.nextUrl.searchParams.get("q")
  if (!query) {
    return NextResponse.json({ results: [] })
  }

  try {
    // 21st.dev API — search for components
    const res = await fetch(
      `https://api.21st.dev/v1/search?q=${encodeURIComponent(query)}&limit=20`,
      {
        headers: {
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(10000),
      }
    )

    if (!res.ok) {
      // If 21st.dev API is unavailable, return empty results
      return NextResponse.json({ results: [], error: "21st.dev API unavailable" })
    }

    const data = await res.json()

    // Normalize results
    const results = (data.results || data.components || data || []).map(
      (item: Record<string, unknown>) => ({
        id: item.id || item.slug || crypto.randomUUID().slice(0, 8),
        name: item.name || item.title || "Component",
        description: item.description || "",
        category: item.category || item.type || "content",
        preview_url: item.preview_url || item.thumbnail || "",
        code: item.code || item.html || "",
      })
    )

    return NextResponse.json({ results })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Search failed"
    return NextResponse.json({ results: [], error: message })
  }
}
