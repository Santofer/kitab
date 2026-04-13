import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getAvailableProviders } from "@/lib/ai-providers"

// POST /api/ai/style-suggestions — Analyze page design and suggest improvements
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { pageAnalysis } = await req.json()
  if (!pageAnalysis) {
    return NextResponse.json({ error: "Page analysis required" }, { status: 400 })
  }

  const tenantId = (session.user as { tenantId?: string }).tenantId
  const providers = await getAvailableProviders(tenantId)

  if (providers.length === 0) {
    return NextResponse.json({
      suggestions: getFallbackSuggestions(pageAnalysis),
    })
  }

  const systemPrompt = `You are a senior UI/UX designer analyzing a web page design. Based on the provided page analysis data, suggest specific, actionable design improvements. Focus on:
1. Color harmony — suggest better color combinations
2. Typography — font pairing, size hierarchy, line height
3. Spacing consistency — padding, margins, gaps
4. Visual hierarchy — contrast ratios, element prominence
5. Overall aesthetics — modern design patterns

Return a JSON array of suggestions. Each suggestion must have:
- "category": one of "color", "typography", "spacing", "contrast", "layout"
- "title": short descriptive title (max 8 words)
- "description": 1-2 sentence explanation
- "changes": array of { "nodeId": string, "property": string, "value": string } — concrete CSS changes to apply
- "impact": "high" | "medium" | "low"

Return ONLY valid JSON array. No markdown, no explanation. Max 6 suggestions, focus on the highest impact ones.`

  const userMessage = `Analyze this page design and suggest improvements:\n\n${JSON.stringify(pageAnalysis, null, 2)}`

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
          model: anthropic.model || "claude-sonnet-4-20250514",
          max_tokens: 2000,
          system: systemPrompt,
          messages: [{ role: "user", content: userMessage }],
        }),
      })

      if (res.ok) {
        const data = await res.json()
        const text = data.content?.[0]?.text || "[]"
        try {
          const suggestions = JSON.parse(text)
          return NextResponse.json({ suggestions })
        } catch {
          return NextResponse.json({ suggestions: getFallbackSuggestions(pageAnalysis) })
        }
      }
    } catch {
      // Fall through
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
          model: openai.model || "gpt-4o-mini",
          max_tokens: 2000,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userMessage },
          ],
        }),
      })

      if (res.ok) {
        const data = await res.json()
        const text = data.choices?.[0]?.message?.content || "[]"
        try {
          const suggestions = JSON.parse(text)
          return NextResponse.json({ suggestions })
        } catch {
          return NextResponse.json({ suggestions: getFallbackSuggestions(pageAnalysis) })
        }
      }
    } catch {
      // Fall through
    }
  }

  return NextResponse.json({ suggestions: getFallbackSuggestions(pageAnalysis) })
}

// Fallback when no AI provider is configured
function getFallbackSuggestions(analysis: Record<string, unknown>) {
  const suggestions = []
  const colors = analysis.colors as string[] | undefined
  const fontSizes = analysis.fontSizes as string[] | undefined

  if (colors && colors.length < 3) {
    suggestions.push({
      category: "color",
      title: "Add accent color",
      description: "Your page uses few colors. Adding an accent color can improve visual hierarchy and guide user attention.",
      changes: [],
      impact: "medium",
    })
  }

  if (fontSizes && fontSizes.length < 3) {
    suggestions.push({
      category: "typography",
      title: "Improve type scale",
      description: "Use a more varied type scale (e.g., 14px, 16px, 24px, 36px) to create clearer visual hierarchy.",
      changes: [],
      impact: "high",
    })
  }

  suggestions.push({
    category: "spacing",
    title: "Review section spacing",
    description: "Ensure consistent vertical rhythm between sections. Use multiples of 8px for padding and gaps.",
    changes: [],
    impact: "medium",
  })

  suggestions.push({
    category: "contrast",
    title: "Check text contrast",
    description: "Verify text colors meet WCAG AA contrast ratio (4.5:1) against their backgrounds for readability.",
    changes: [],
    impact: "high",
  })

  return suggestions
}
