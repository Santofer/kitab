import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getAvailableProviders } from "@/lib/ai-providers"

// POST /api/ai/generate-text — Simple AI text generation using fetch
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { prompt, currentText, language } = await req.json()
  if (!prompt) {
    return NextResponse.json({ error: "Prompt required" }, { status: 400 })
  }

  const LANG_NAMES: Record<string, string> = {
    fr: "French", en: "English", ar: "Arabic", es: "Spanish", de: "German",
    it: "Italian", pt: "Portuguese", nl: "Dutch", ja: "Japanese", zh: "Chinese",
    ko: "Korean", ru: "Russian", tr: "Turkish", pl: "Polish",
  }
  const langName = LANG_NAMES[language] || "French"

  // Get providers from DB (tenant) → env fallback
  const tenantId = (session.user as { tenantId?: string }).tenantId
  const providers = await getAvailableProviders(tenantId)

  if (providers.length === 0) {
    // Fallback: generate simple placeholder text when no API key is configured
    return NextResponse.json({
      text: generateFallbackText(prompt, currentText),
    })
  }

  const userMessage = `You are a copywriter for a professional website. Write in ${langName}. Generate concise, clean website copy based on this instruction: "${prompt}". ${currentText ? `Current text for context: "${currentText}"` : ""} Respond with ONLY the text content, no quotes, no markdown, no explanation.`

  // Try Anthropic first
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
          max_tokens: 300,
          messages: [{ role: "user", content: userMessage }],
        }),
      })

      if (res.ok) {
        const data = await res.json()
        const text = data.content?.[0]?.text || ""
        return NextResponse.json({ text: text.trim() })
      }
    } catch {
      // Fall through to next provider
    }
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
          max_tokens: 300,
          messages: [{ role: "user", content: userMessage }],
        }),
      })

      if (res.ok) {
        const data = await res.json()
        const text = data.choices?.[0]?.message?.content || ""
        return NextResponse.json({ text: text.trim() })
      }
    } catch {
      // Fall through to next provider
    }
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
          prompt: userMessage,
          stream: false,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        const text = data.response || ""
        return NextResponse.json({ text: text.trim() })
      }
    } catch {
      // Fall through to fallback
    }
  }

  // Fallback
  return NextResponse.json({
    text: generateFallbackText(prompt, currentText),
  })
}

function generateFallbackText(prompt: string, currentText?: string): string {
  // Smart fallback based on common prompt patterns
  const p = prompt.toLowerCase()

  if (p.includes("headline") || p.includes("heading") || p.includes("title")) {
    return "Transform Your Ideas Into Reality"
  }
  if (p.includes("subtitle") || p.includes("tagline")) {
    return "The modern platform for teams who build exceptional products"
  }
  if (p.includes("cta") || p.includes("button") || p.includes("action")) {
    return "Get Started Free"
  }
  if (p.includes("description") || p.includes("about")) {
    return "We help businesses grow by providing cutting-edge solutions tailored to their unique needs. Our team of experts works closely with you to deliver measurable results."
  }
  if (p.includes("testimonial") || p.includes("review")) {
    return "This product completely transformed our workflow. The team is incredibly responsive and the results speak for themselves."
  }
  if (p.includes("feature")) {
    return "Built with performance in mind, our platform delivers the tools you need to succeed without the complexity you don't."
  }

  return `Professional copy for: ${prompt}`
}
