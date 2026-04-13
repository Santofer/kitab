import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getAvailableProviders } from "@/lib/ai-providers"
import { translateWithDeepL } from "@/lib/deepl"
import { z } from "zod"

const translateSchema = z.object({
  targetLanguage: z.string().min(1).max(10),
  useAI: z.boolean().default(true),
})

type RouteParams = { params: Promise<{ pageId: string }> }

// Translate texts using AI providers (fallback when DeepL fails)
async function translateTextsAI(
  texts: string[],
  fromLang: string,
  toLang: string,
  tenantId: string
): Promise<string[]> {
  if (texts.length === 0) return []

  const providers = await getAvailableProviders(tenantId)
  if (providers.length === 0) return texts // fallback: no change

  const textMap = texts.map((t, i) => `[${i}]: ${t}`).join("\n")
  const prompt = `Translate the following texts from ${fromLang} to ${toLang}. Return ONLY the translated texts in the exact format [index]: translated_text, one per line. Preserve any HTML tags as-is. Do not add explanations.\n\n${textMap}`

  let aiResponse = ""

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
          max_tokens: 4000,
          messages: [{ role: "user", content: prompt }],
        }),
      })
      if (res.ok) {
        const data = await res.json()
        aiResponse = data.content?.[0]?.text || ""
      }
    } catch { /* fallthrough */ }
  }

  // Try OpenAI
  if (!aiResponse) {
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
            max_tokens: 4000,
            messages: [{ role: "user", content: prompt }],
          }),
        })
        if (res.ok) {
          const data = await res.json()
          aiResponse = data.choices?.[0]?.message?.content || ""
        }
      } catch { /* fallthrough */ }
    }
  }

  // Try Ollama
  if (!aiResponse) {
    const ollama = providers.find((p) => p.provider === "ollama")
    if (ollama) {
      try {
        const res = await fetch(`${ollama.baseUrl}/api/generate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ model: ollama.model, prompt, stream: false }),
        })
        if (res.ok) {
          const data = await res.json()
          aiResponse = data.response || ""
        }
      } catch { /* fallthrough */ }
    }
  }

  if (!aiResponse) return texts // fallback: no AI available

  // Parse response
  const result = [...texts] // start with originals
  const lines = aiResponse.split("\n").filter((l) => l.trim())
  for (const line of lines) {
    const match = line.match(/^\[(\d+)\]:\s*(.+)$/)
    if (match) {
      const idx = parseInt(match[1])
      if (idx >= 0 && idx < texts.length) {
        result[idx] = match[2].trim()
      }
    }
  }
  return result
}

// Master translate function: try DeepL first, then AI fallback
async function translateTexts(
  texts: string[],
  fromLang: string,
  toLang: string,
  tenantId: string
): Promise<string[]> {
  if (texts.length === 0) return []

  // 1. Try DeepL first (fast, accurate, HTML-aware)
  try {
    const deepLResult = await translateWithDeepL(texts, toLang, fromLang)
    // Check if DeepL actually translated (at least one text changed)
    const changed = deepLResult.some((t, i) => t !== texts[i])
    if (changed) {
      console.log(`DeepL translated ${deepLResult.filter((t, i) => t !== texts[i]).length}/${texts.length} texts`)
      return deepLResult
    }
  } catch (e) {
    console.warn("DeepL failed, falling back to AI:", e)
  }

  // 2. Fallback to AI translation
  return translateTextsAI(texts, fromLang, toLang, tenantId)
}

// POST /api/pages/[pageId]/translate — Create a translation of a page (with optional AI)
export async function POST(req: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  if (!["super_admin", "owner", "admin", "editor"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { pageId } = await params
  const body = await req.json()
  const parsed = translateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const { targetLanguage, useAI } = parsed.data

  // Verify ownership and get source page with sections
  const sourcePage = await prisma.page.findFirst({
    where: {
      id: pageId,
      site: { tenantId: session.user.tenantId },
    },
    include: {
      sections: { orderBy: { sortOrder: "asc" } },
    },
  })

  if (!sourcePage) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 })
  }

  // Check if a page with same slug and target language already exists
  const existing = await prisma.page.findUnique({
    where: {
      siteId_slug_languageCode: {
        siteId: sourcePage.siteId,
        slug: sourcePage.slug,
        languageCode: targetLanguage,
      },
    },
  })

  if (existing) {
    return NextResponse.json(
      { error: "A translation already exists for this language" },
      { status: 409 }
    )
  }

  // Process sections — translate v2 document text nodes
  const translatedSections = []
  let translatedCount = 0

  for (const section of sourcePage.sections) {
    if (section.blockType === "__v2_document__" && section.content && useAI) {
      try {
        const doc = JSON.parse(section.content)
        const textEntries: { nodeId: string; propKey: string; text: string; isMenuItems?: boolean; menuIndex?: number }[] = []

        // Collect ALL translatable text from nodes
        for (const [nodeId, node] of Object.entries(doc.nodes as Record<string, { type?: string; props: Record<string, unknown> }>)) {
          // Basic text props
          if (typeof node.props.text === "string" && node.props.text.trim()) {
            textEntries.push({ nodeId, propKey: "text", text: node.props.text })
          }
          if (typeof node.props.noteText === "string" && node.props.noteText.trim()) {
            textEntries.push({ nodeId, propKey: "noteText", text: node.props.noteText })
          }
          if (typeof node.props.logoText === "string" && node.props.logoText.trim()) {
            textEntries.push({ nodeId, propKey: "logoText", text: node.props.logoText })
          }
          // Form text
          if (typeof node.props.submitText === "string" && node.props.submitText.trim()) {
            textEntries.push({ nodeId, propKey: "submitText", text: node.props.submitText })
          }
          if (typeof node.props.successMessage === "string" && node.props.successMessage.trim()) {
            textEntries.push({ nodeId, propKey: "successMessage", text: node.props.successMessage })
          }
          // Cookie banner text
          if (typeof node.props.cookieMessage === "string" && node.props.cookieMessage.trim()) {
            textEntries.push({ nodeId, propKey: "cookieMessage", text: node.props.cookieMessage })
          }
          if (typeof node.props.cookieAcceptText === "string" && node.props.cookieAcceptText.trim()) {
            textEntries.push({ nodeId, propKey: "cookieAcceptText", text: node.props.cookieAcceptText })
          }
          if (typeof node.props.cookieDeclineText === "string" && node.props.cookieDeclineText.trim()) {
            textEntries.push({ nodeId, propKey: "cookieDeclineText", text: node.props.cookieDeclineText })
          }
          // Search bar
          if (typeof node.props.searchPlaceholder === "string" && node.props.searchPlaceholder.trim()) {
            textEntries.push({ nodeId, propKey: "searchPlaceholder", text: node.props.searchPlaceholder })
          }
          // Navbar CTA
          if (typeof node.props.navButtonText === "string" && node.props.navButtonText.trim()) {
            textEntries.push({ nodeId, propKey: "navButtonText", text: node.props.navButtonText })
          }
          // Navbar menu items labels
          if (Array.isArray(node.props.menuItems)) {
            const items = node.props.menuItems as { label: string }[]
            items.forEach((item, idx) => {
              if (typeof item.label === "string" && item.label.trim()) {
                textEntries.push({ nodeId, propKey: "menuItems", text: item.label, isMenuItems: true, menuIndex: idx })
              }
            })
          }
          // Rich text / HTML content
          if (typeof node.props.richText === "string" && node.props.richText.trim()) {
            textEntries.push({ nodeId, propKey: "richText", text: node.props.richText })
          }
        }

        if (textEntries.length > 0) {
          const origTexts = textEntries.map((e) => e.text)
          const translated = await translateTexts(
            origTexts,
            sourcePage.languageCode || "en",
            targetLanguage,
            session.user.tenantId!
          )

          // Apply translations
          for (let i = 0; i < textEntries.length; i++) {
            const entry = textEntries[i]
            if (translated[i] && translated[i] !== origTexts[i]) {
              if (entry.isMenuItems && entry.menuIndex !== undefined) {
                // Update menu item label
                const items = doc.nodes[entry.nodeId].props.menuItems as { label: string }[]
                if (items[entry.menuIndex]) {
                  items[entry.menuIndex].label = translated[i]
                }
              } else {
                doc.nodes[entry.nodeId].props[entry.propKey] = translated[i]
              }
              translatedCount++
            }
          }
        }

        translatedSections.push({
          blockType: section.blockType,
          variant: section.variant,
          sortOrder: section.sortOrder,
          content: JSON.stringify(doc),
          styles: section.styles,
          visibility: section.visibility,
        })
      } catch {
        // If JSON parsing fails, copy as-is
        translatedSections.push({
          blockType: section.blockType,
          variant: section.variant,
          sortOrder: section.sortOrder,
          content: section.content,
          styles: section.styles,
          visibility: section.visibility,
        })
      }
    } else {
      translatedSections.push({
        blockType: section.blockType,
        variant: section.variant,
        sortOrder: section.sortOrder,
        content: section.content,
        styles: section.styles,
        visibility: section.visibility,
      })
    }
  }

  // Create the translated page
  const translatedPage = await prisma.page.create({
    data: {
      siteId: sourcePage.siteId,
      title: sourcePage.title,
      slug: sourcePage.slug,
      pageType: sourcePage.pageType,
      isPublished: false,
      sortOrder: sourcePage.sortOrder,
      languageCode: targetLanguage,
      seoTitle: sourcePage.seoTitle,
      seoDescription: sourcePage.seoDescription,
      focusKeyword: sourcePage.focusKeyword,
      ogImage: sourcePage.ogImage,
      canonicalUrl: null,
      robotsIndex: sourcePage.robotsIndex,
      robotsFollow: sourcePage.robotsFollow,
      structuredData: sourcePage.structuredData,
      sections: {
        create: translatedSections,
      },
    },
    include: {
      sections: { orderBy: { sortOrder: "asc" } },
    },
  })

  return NextResponse.json({
    ...translatedPage,
    translatedCount,
    totalTexts: translatedSections.length,
  }, { status: 201 })
}
