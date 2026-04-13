import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"

// POST /api/ai/test-provider — Test AI provider connectivity
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = (session.user as { role?: string }).role
  if (!role || !["super_admin", "owner", "admin"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { provider, apiKey, baseUrl, model } = await req.json()

  if (!provider) {
    return NextResponse.json({ error: "Provider required" }, { status: 400 })
  }

  try {
    switch (provider) {
      case "anthropic": {
        if (!apiKey) return NextResponse.json({ error: "API key required" }, { status: 400 })
        const res = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": apiKey,
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify({
            model: model || "claude-sonnet-4-20250514",
            max_tokens: 10,
            messages: [{ role: "user", content: "Say OK" }],
          }),
        })
        if (!res.ok) {
          const err = await res.text()
          return NextResponse.json({ ok: false, error: `API error (${res.status}): ${err.slice(0, 200)}` })
        }
        return NextResponse.json({ ok: true, message: "Anthropic connected successfully" })
      }

      case "openai": {
        if (!apiKey) return NextResponse.json({ error: "API key required" }, { status: 400 })
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: model || "gpt-4o-mini",
            max_tokens: 10,
            messages: [{ role: "user", content: "Say OK" }],
          }),
        })
        if (!res.ok) {
          const err = await res.text()
          return NextResponse.json({ ok: false, error: `API error (${res.status}): ${err.slice(0, 200)}` })
        }
        return NextResponse.json({ ok: true, message: "OpenAI connected successfully" })
      }

      case "ollama": {
        const url = baseUrl || "http://localhost:11434"
        const res = await fetch(`${url}/api/tags`, {
          signal: AbortSignal.timeout(5000),
        })
        if (!res.ok) {
          return NextResponse.json({ ok: false, error: `Ollama unreachable (${res.status})` })
        }
        const data = await res.json()
        const models = data.models?.map((m: { name: string }) => m.name) || []
        return NextResponse.json({ ok: true, message: "Ollama connected", models })
      }

      default:
        return NextResponse.json({ error: "Unknown provider" }, { status: 400 })
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Connection failed"
    return NextResponse.json({ ok: false, error: message })
  }
}
