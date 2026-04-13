import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getAvailableProviders } from "@/lib/ai-providers"
import type { PageDocument, EditorNode, NodeStyles } from "@/types/editor-nodes"

// POST /api/ai/generate-page — AI-powered full page generation
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { prompt, style = "modern" } = await req.json()
  if (!prompt || typeof prompt !== "string") {
    return NextResponse.json({ error: "Prompt is required" }, { status: 400 })
  }

  const tenantId = (session.user as { tenantId?: string }).tenantId
  const providers = await getAvailableProviders(tenantId)

  if (providers.length === 0) {
    return NextResponse.json(
      { error: "No AI provider configured. Please add an API key in Settings." },
      { status: 400 }
    )
  }

  const systemPrompt = buildSystemPrompt(style)
  const userMessage = `Generate a complete landing page for: ${prompt}\n\nStyle: ${style}\n\nRespond ONLY with the valid JSON object. No markdown, no explanation, no code fences.`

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
          max_tokens: 8192,
          system: systemPrompt,
          messages: [{ role: "user", content: userMessage }],
        }),
        signal: AbortSignal.timeout(120000),
      })

      if (res.ok) {
        const data = await res.json()
        const text = data.content?.[0]?.text || ""
        const doc = parseAndValidate(text)
        if (doc) return NextResponse.json({ document: doc })
      }
    } catch (e) {
      console.error("Anthropic page generation error:", e)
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
          Authorization: `Bearer ${openai.apiKey}`,
        },
        body: JSON.stringify({
          model: openai.model,
          max_tokens: 8192,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userMessage },
          ],
        }),
        signal: AbortSignal.timeout(120000),
      })

      if (res.ok) {
        const data = await res.json()
        const text = data.choices?.[0]?.message?.content || ""
        const doc = parseAndValidate(text)
        if (doc) return NextResponse.json({ document: doc })
      }
    } catch (e) {
      console.error("OpenAI page generation error:", e)
    }
  }

  // Try Ollama
  const ollama = providers.find((p) => p.provider === "ollama")
  if (ollama) {
    try {
      // Use a simplified prompt for smaller models (< 10B params)
      const isSmallModel = /(\d+(\.\d+)?)[bB]/.test(ollama.model || "") &&
        parseFloat((ollama.model || "").match(/(\d+(\.\d+)?)[bB]/)?.[1] || "999") < 10
      const ollamaSystem = isSmallModel ? buildSimpleSystemPrompt(style) : systemPrompt
      const ollamaUser = isSmallModel
        ? `Generate a landing page JSON for: ${prompt}. Style: ${style}. Output ONLY valid JSON, nothing else.`
        : userMessage

      // Use /api/chat (chat format) instead of /api/generate for better structured output
      const res = await fetch(`${ollama.baseUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: ollama.model,
          messages: [
            { role: "system", content: ollamaSystem },
            { role: "user", content: ollamaUser },
          ],
          stream: false,
          options: {
            temperature: 0.3,
            num_predict: 8192,
          },
        }),
        signal: AbortSignal.timeout(300000), // 5 min for small models
      })

      if (res.ok) {
        const data = await res.json()
        const text = data.message?.content || data.response || ""
        console.log("Ollama raw response length:", text.length)
        const doc = parseAndValidate(text)
        if (doc) return NextResponse.json({ document: doc })
        console.error("Ollama response failed validation. First 500 chars:", text.slice(0, 500))
      } else {
        console.error("Ollama HTTP error:", res.status, await res.text().catch(() => ""))
      }
    } catch (e) {
      console.error("Ollama page generation error:", e)
    }
  }

  return NextResponse.json(
    { error: "Failed to generate page. Please try again." },
    { status: 500 }
  )
}

// ============================================================
// Parse AI response and validate PageDocument structure
// ============================================================

function parseAndValidate(raw: string): PageDocument | null {
  try {
    // Strip markdown code fences if present
    let text = raw.trim()
    if (text.startsWith("```")) {
      text = text.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?```\s*$/, "")
    }

    // Try to extract JSON object if surrounded by text (common with small models)
    let parsed: Record<string, unknown> | null = null
    try {
      parsed = JSON.parse(text)
    } catch {
      // Find the first { and last } to extract JSON from surrounding text
      const firstBrace = text.indexOf("{")
      const lastBrace = text.lastIndexOf("}")
      if (firstBrace !== -1 && lastBrace > firstBrace) {
        const jsonCandidate = text.slice(firstBrace, lastBrace + 1)
        try {
          parsed = JSON.parse(jsonCandidate)
        } catch {
          // Try fixing common JSON issues: trailing commas, single quotes
          const cleaned = jsonCandidate
            .replace(/,\s*([}\]])/g, "$1") // Remove trailing commas
            .replace(/'/g, '"')           // Single to double quotes
          try {
            parsed = JSON.parse(cleaned)
          } catch {
            console.error("Failed all JSON parse attempts")
            return null
          }
        }
      } else {
        return null
      }
    }

    if (!parsed) return null

    // Basic structure validation
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const p = parsed as Record<string, any>
    if (!p.nodes || typeof p.nodes !== "object") return null
    if (!Array.isArray(p.rootNodeIds) || p.rootNodeIds.length === 0) return null

    // Validate all rootNodeIds exist in nodes
    for (const id of p.rootNodeIds) {
      if (!p.nodes[id]) return null
    }

    // Validate parent-child relationships and fix any issues
    const nodes: Record<string, EditorNode> = {}
    for (const [id, rawNode] of Object.entries(p.nodes)) {
      const node = rawNode as EditorNode
      nodes[id] = {
        id,
        type: node.type || "container",
        parentId: node.parentId ?? null,
        children: Array.isArray(node.children) ? node.children : [],
        props: node.props || {},
        styles: node.styles || {},
        ...(node.responsiveStyles ? { responsiveStyles: node.responsiveStyles } : {}),
        ...(node.label ? { label: node.label } : {}),
      }
    }

    // Verify all children references are valid
    for (const node of Object.values(nodes)) {
      node.children = node.children.filter((childId) => nodes[childId] !== undefined)
    }

    // Prune empty container-type nodes (AI often creates empty wrappers)
    const containerTypes = new Set(["container", "flex", "grid", "columns"])
    let pruned = true
    while (pruned) {
      pruned = false
      for (const [id, node] of Object.entries(nodes)) {
        if (containerTypes.has(node.type) && node.children.length === 0) {
          // Don't prune root sections — only inner containers
          if (node.parentId === null) continue
          // Remove this node from its parent's children
          if (node.parentId && nodes[node.parentId]) {
            nodes[node.parentId].children = nodes[node.parentId].children.filter((c) => c !== id)
          }
          delete nodes[id]
          pruned = true // Re-check since parent may now be empty too
        }
      }
    }

    const doc: PageDocument = {
      version: 2,
      rootNodeIds: p.rootNodeIds.filter((id: string) => nodes[id]),
      nodes,
    }

    return doc
  } catch (e) {
    console.error("Failed to parse AI page response:", e)
    return null
  }
}

// ============================================================
// System Prompt for Page Generation
// ============================================================

function buildSystemPrompt(style: string): string {
  const styleGuide: Record<string, string> = {
    modern: `
Style: Modern
- Use gradient backgrounds (e.g., "linear-gradient(135deg, #667eea 0%, #764ba2 100%)")
- Rounded corners (borderRadius: "16px" or "24px")
- Subtle shadows (boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)")
- Clean sans-serif fonts (fontFamily: "'Inter', sans-serif")
- Vibrant accent colors paired with dark/light neutrals
- Generous whitworkspace (padding: "80px 0" for sections, "64px 0" for smaller ones)
- Use backgroundGradient for gradient backgrounds on sections`,
    minimal: `
Style: Minimal
- Use flat solid colors, mostly white/off-white backgrounds
- Very subtle borders (borderWidth: "1px", borderColor: "#e5e7eb")
- No gradients, no heavy shadows
- Lots of whitworkspace, minimal decoration
- Black/gray text on white backgrounds
- Small, refined typography
- Use backgroundColor for solid color backgrounds`,
    bold: `
Style: Bold
- Use strong, saturated colors (deep blues, bright oranges, vivid greens)
- Large bold headings (fontSize: "56px" or "64px", fontWeight: "800")
- Heavy contrast between sections (alternate dark/light backgrounds)
- Prominent CTAs with bright button colors
- Use backgroundGradient with strong angle gradients`,
    elegant: `
Style: Elegant
- Use muted, sophisticated colors (charcoal, cream, gold accents like "#B8860B")
- Serif fonts for headings (fontFamily: "'Playfair Display', serif")
- Fine borders and delicate separators
- Generous letter-spacing in headings (letterSpacing: "2px")
- Subtle background textures using light gradients
- Refined, understated shadows`,
  }

  return `You are an expert web designer. You generate complete page layouts as JSON documents for a visual page builder.

CRITICAL: Your entire response must be a single valid JSON object. No markdown, no code fences, no explanation text.

The JSON must follow this exact structure:
{
  "version": 2,
  "rootNodeIds": ["id1", "id2", ...],
  "nodes": {
    "id1": { ... },
    "id2": { ... },
    ...
  }
}

Each node follows this interface:
{
  "id": string (12-char random alphanumeric, e.g., "a1b2c3d4e5f6"),
  "type": one of "section" | "container" | "flex" | "grid" | "columns" | "heading" | "text" | "image" | "button" | "icon" | "divider" | "spacer" | "marquee",
  "parentId": string | null (null for root sections),
  "children": string[] (IDs of child nodes in order),
  "styles": { CSS properties in camelCase },
  "props": { type-specific properties },
  "label": string (optional, human-readable name)
}

NODE TYPES AND THEIR PROPS:
- section: Root-level container. Always has parentId: null. Use styles for full-width backgrounds. Props: { fullWidth: true }
- container: Inner wrapper. Typically maxWidth: "1200px", marginLeft: "auto", marginRight: "auto"
- flex: Flexbox container. Use styles: { display: "flex", flexDirection, justifyContent, alignItems, gap }
- grid: CSS Grid container. Use styles: { display: "grid", gridTemplateColumns, gap }
- columns: Shorthand for multi-column. Props: { columnsLayout: "1fr 1fr" or "1fr 1fr 1fr" }
- heading: Props: { level: "h1"|"h2"|"h3"|"h4"|"h5"|"h6", text: "..." }
- text: Props: { text: "..." }
- image: Props: { src: "https://images.unsplash.com/photo-...", alt: "description", objectFit: "cover" }
- button: Props: { text: "Click Me", href: "#", variant: "primary"|"outline"|"ghost" }
- icon: Props: { iconName: "lucide-icon-name", iconSize: 24 }
- divider: Props: { dividerStyle: "solid" }. Styles: { borderColor: "#e5e7eb" }
- spacer: Props: { spacerHeight: "40px" }
- marquee: Container for scrolling content. Props: { marqueeSpeed: "30s", marqueeDirection: "left", marqueePauseOnHover: true, marqueeGap: "32px" }

IMPORTANT RULES:
1. Generate IDs using random 12-character alphanumeric strings (e.g., "k8m2p4n7q1w3"). Every node MUST have a unique ID.
2. rootNodeIds contains ONLY section-type nodes (parentId: null).
3. Every child's parentId MUST match its parent's id. Every parent's children array MUST list all its children's IDs.
4. CRITICAL: Every container, flex, grid, or columns node MUST have at least one child element. NEVER create empty wrappers with no children.
5. Sections are full-width. Inside each section, place a container with maxWidth for centered content.
5. Write REAL, specific content. No "Lorem ipsum". Use realistic headlines, descriptions, feature names, etc.
6. For images, use Unsplash URLs: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&h=600&fit=crop" (use different photo IDs for variety).
7. Use responsive styles for tablet and mobile:
   "responsiveStyles": { "tablet": { fontSize: "36px" }, "mobile": { fontSize: "28px", paddingLeft: "16px", paddingRight: "16px" } }
8. Colors should be hex values (e.g., "#ffffff", "#1a1a2e").

${styleGuide[style] || styleGuide.modern}

PAGE STRUCTURE (generate 5-8 sections):
1. HERO: Full-height section with gradient/colored background, large heading (h1), subtitle text, and 1-2 CTA buttons. Make this visually striking.
2. SOCIAL PROOF / LOGOS: A strip with partner/client logos or statistics (use icon elements or text).
3. FEATURES: Grid of 3-4 feature cards, each with icon, heading (h3), and description text.
4. HOW IT WORKS / PROCESS: Step-by-step section with numbered steps or timeline layout.
5. TESTIMONIALS: Cards with quotes, names, and titles.
6. PRICING (if relevant to the prompt): 2-3 pricing tier cards.
7. CTA: Final call-to-action section with compelling headline and button.
8. FOOTER: Multi-column footer with links, copyright.

STYLE DETAILS:
- Section padding: paddingTop/paddingBottom of "80px" to "120px"
- Container: maxWidth "1200px", paddingLeft/paddingRight "24px", marginLeft/marginRight "auto"
- Headings: h1 around 48-64px, h2 around 36-48px, h3 around 20-24px
- Body text: 16-18px, lineHeight "1.6" to "1.75", color slightly muted
- Buttons: paddingLeft/paddingRight "32px", paddingTop/paddingBottom "14px", borderRadius "8px" or "100px" for pill shape
- Cards: backgroundColor white/dark, borderRadius "12px" to "16px", padding "32px", subtle shadow
- Gap between flex/grid items: "24px" to "32px"
- Icon sizes: 24-48px depending on context

Output ONLY the JSON. No other text.`
}

// Simplified prompt for small local models (< 10B params)
function buildSimpleSystemPrompt(style: string): string {
  const colors: Record<string, { bg: string; accent: string; text: string }> = {
    modern: { bg: "#0f172a", accent: "#3b82f6", text: "#f8fafc" },
    minimal: { bg: "#ffffff", accent: "#111827", text: "#374151" },
    bold: { bg: "#1e1b4b", accent: "#f97316", text: "#ffffff" },
    elegant: { bg: "#1c1917", accent: "#B8860B", text: "#fafaf9" },
  }
  const c = colors[style] || colors.modern

  return `You generate web page layouts as JSON. Output ONLY valid JSON.

JSON structure:
{"version":2,"rootNodeIds":["s1","s2","s3"],"nodes":{"s1":{...},"s2":{...},...}}

Each node: {"id":"string","type":"section|container|flex|heading|text|button|image|spacer","parentId":"string|null","children":["ids"],"styles":{},"props":{}}

Rules:
- rootNodeIds = only section nodes (parentId: null)
- Each section has a container child (maxWidth:"1200px", marginLeft:"auto", marginRight:"auto")
- Container has flex children (display:"flex", flexDirection:"column", alignItems:"center")
- heading props: {level:"h1",text:"..."}, text props: {text:"..."}
- button props: {text:"...",href:"#",variant:"primary"}
- image props: {src:"https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&h=600&fit=crop",alt:"..."}
- Use colors: bg="${c.bg}", accent="${c.accent}", text="${c.text}"
- Generate 3-5 sections: Hero, Features, CTA
- Use real content, no lorem ipsum
- IDs: short strings like "s1","c1","h1","t1","b1"

Output ONLY the JSON object.`
}
