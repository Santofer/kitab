import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getAvailableProviders } from "@/lib/ai-providers"

// POST /api/ai/generate-seo — Generate SEO meta title & description from page content
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { pageContent, pageTitle, field } = await req.json()
  if (!pageContent && !pageTitle) {
    return NextResponse.json({ error: "pageContent or pageTitle required" }, { status: 400 })
  }

  const tenantId = (session.user as { tenantId?: string }).tenantId
  const providers = await getAvailableProviders(tenantId)

  // Build the prompt based on which field we need
  const seoPrompt = field === "description"
    ? `You are an SEO expert. Generate a compelling meta description for a web page. The description must be between 120-160 characters, include relevant keywords naturally, and encourage clicks.

Page title: "${pageTitle || ""}"
Page content summary: "${(pageContent || "").slice(0, 500)}"

Respond with ONLY the meta description text, nothing else. No quotes, no explanation.`
    : `You are an SEO expert. Generate an optimized meta title for a web page. The title must be under 60 characters, include the main keyword naturally, and be compelling for search results.

Page title: "${pageTitle || ""}"
Page content summary: "${(pageContent || "").slice(0, 500)}"

Respond with ONLY the meta title text, nothing else. No quotes, no explanation.`

  // Try Anthropic
  const anthropic = providers.find((p) => p.provider === "anthropic")
  if (anthropic) {
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": anthropic.apiKey!,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: anthropic.model,
          max_tokens: 200,
          messages: [{ role: "user", content: seoPrompt }],
        }),
      })
      if (res.ok) {
        const data = await res.json()
        const text = data.content?.[0]?.text || ""
        return NextResponse.json({ text: text.trim() })
      }
    } catch { /* fallthrough */ }
  }

  // Try OpenAI
  const openai = providers.find((p) => p.provider === "openai")
  if (openai) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${openai.apiKey}`,
        },
        body: JSON.stringify({
          model: openai.model,
          max_tokens: 200,
          messages: [{ role: "user", content: seoPrompt }],
        }),
      })
      if (res.ok) {
        const data = await res.json()
        const text = data.choices?.[0]?.message?.content || ""
        return NextResponse.json({ text: text.trim() })
      }
    } catch { /* fallthrough */ }
  }

  // Try Ollama
  const ollama = providers.find((p) => p.provider === "ollama")
  if (ollama) {
    try {
      const res = await fetch(`${ollama.baseUrl}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: ollama.model,
          prompt: seoPrompt,
          stream: false,
        }),
      })
      if (res.ok) {
        const data = await res.json()
        const text = data.response || ""
        return NextResponse.json({ text: text.trim() })
      }
    } catch { /* fallthrough */ }
  }

  // Fallback — generate smart defaults
  const title = pageTitle || "Page"
  if (field === "description") {
    return NextResponse.json({
      text: `Discover ${title}. Learn more about our services, solutions, and how we can help you achieve your goals.`
    })
  }
  return NextResponse.json({
    text: `${title} | Professional Solutions`
  })
}
