// ============================================================
// Multi-Provider LLM Streaming Abstraction
// Supports: Anthropic (Claude), OpenAI, Ollama
// DB-first config with env var fallback
// ============================================================

import { prisma } from "@/lib/prisma"

export type AIProvider = "anthropic" | "openai" | "ollama"

export interface ProviderConfig {
  provider: AIProvider
  model: string
  apiKey?: string
  baseUrl?: string
}

export interface ChatMessage {
  role: "user" | "assistant"
  content: string
}

/**
 * Get available AI providers.
 * If tenantId is provided, queries DB first, then falls back to env vars.
 * If no tenantId, uses env vars only.
 */
export async function getAvailableProviders(tenantId?: string): Promise<ProviderConfig[]> {
  const providers: ProviderConfig[] = []

  // Try DB config first if tenantId provided
  let dbConfig: {
    aiAnthropicKey: string | null
    aiAnthropicModel: string | null
    aiOpenaiKey: string | null
    aiOpenaiModel: string | null
    aiOllamaUrl: string | null
    aiOllamaModel: string | null
  } | null = null

  if (tenantId) {
    dbConfig = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: {
        aiAnthropicKey: true,
        aiAnthropicModel: true,
        aiOpenaiKey: true,
        aiOpenaiModel: true,
        aiOllamaUrl: true,
        aiOllamaModel: true,
      },
    })
  }

  // Anthropic: DB → env
  const anthropicKey = dbConfig?.aiAnthropicKey || process.env.ANTHROPIC_API_KEY
  if (anthropicKey) {
    providers.push({
      provider: "anthropic",
      model: dbConfig?.aiAnthropicModel || process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514",
      apiKey: anthropicKey,
    })
  }

  // OpenAI: DB → env
  const openaiKey = dbConfig?.aiOpenaiKey || process.env.OPENAI_API_KEY
  if (openaiKey) {
    providers.push({
      provider: "openai",
      model: dbConfig?.aiOpenaiModel || process.env.OPENAI_MODEL || "gpt-4o-mini",
      apiKey: openaiKey,
    })
  }

  // Ollama: DB → env
  const ollamaUrl = dbConfig?.aiOllamaUrl || process.env.OLLAMA_BASE_URL
  if (ollamaUrl) {
    providers.push({
      provider: "ollama",
      model: dbConfig?.aiOllamaModel || process.env.OLLAMA_MODEL || "llama3",
      baseUrl: ollamaUrl,
    })
  }

  return providers
}

/**
 * Stream chat completion from the selected provider.
 * Yields text chunks as they arrive.
 */
export async function* streamChat(
  config: ProviderConfig,
  messages: ChatMessage[],
  systemPrompt: string
): AsyncGenerator<string> {
  switch (config.provider) {
    case "anthropic":
      yield* streamAnthropic(config, messages, systemPrompt)
      break
    case "openai":
      yield* streamOpenAI(config, messages, systemPrompt)
      break
    case "ollama":
      yield* streamOllama(config, messages, systemPrompt)
      break
  }
}

// ---- Anthropic (Claude) ----

async function* streamAnthropic(
  config: ProviderConfig,
  messages: ChatMessage[],
  systemPrompt: string
): AsyncGenerator<string> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": config.apiKey!,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: config.model,
      max_tokens: 8192,
      system: systemPrompt,
      stream: true,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    }),
    signal: AbortSignal.timeout(120000),
  })

  if (!res.ok) {
    const error = await res.text()
    throw new Error(`Anthropic API error (${res.status}): ${error}`)
  }

  const reader = res.body?.getReader()
  if (!reader) throw new Error("No response body")

  const decoder = new TextDecoder()
  let buffer = ""

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split("\n")
    buffer = lines.pop() || ""

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue
      const data = line.slice(6)
      if (data === "[DONE]") return

      try {
        const event = JSON.parse(data)
        if (event.type === "content_block_delta" && event.delta?.text) {
          yield event.delta.text
        }
      } catch {
        // Skip non-JSON lines
      }
    }
  }
}

// ---- OpenAI ----

async function* streamOpenAI(
  config: ProviderConfig,
  messages: ChatMessage[],
  systemPrompt: string
): AsyncGenerator<string> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      stream: true,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
    }),
    signal: AbortSignal.timeout(120000),
  })

  if (!res.ok) {
    const error = await res.text()
    throw new Error(`OpenAI API error (${res.status}): ${error}`)
  }

  const reader = res.body?.getReader()
  if (!reader) throw new Error("No response body")

  const decoder = new TextDecoder()
  let buffer = ""

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split("\n")
    buffer = lines.pop() || ""

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue
      const data = line.slice(6).trim()
      if (data === "[DONE]") return

      try {
        const event = JSON.parse(data)
        const content = event.choices?.[0]?.delta?.content
        if (content) yield content
      } catch {
        // Skip non-JSON lines
      }
    }
  }
}

// ---- Ollama ----

async function* streamOllama(
  config: ProviderConfig,
  messages: ChatMessage[],
  systemPrompt: string
): AsyncGenerator<string> {
  const baseUrl = config.baseUrl || "http://localhost:11434"

  const res = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: config.model,
      stream: true,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
    }),
    signal: AbortSignal.timeout(120000),
  })

  if (!res.ok) {
    const error = await res.text()
    throw new Error(`Ollama API error (${res.status}): ${error}`)
  }

  const reader = res.body?.getReader()
  if (!reader) throw new Error("No response body")

  const decoder = new TextDecoder()
  let buffer = ""
  let inThinkBlock = false

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split("\n")
    buffer = lines.pop() || ""

    for (const line of lines) {
      if (!line.trim()) continue
      try {
        const event = JSON.parse(line)
        if (event.message?.content) {
          let content = event.message.content

          // Strip <think>...</think> tags (qwen3, deepseek, etc.)
          if (content.includes("<think>")) inThinkBlock = true
          if (inThinkBlock) {
            if (content.includes("</think>")) {
              content = content.split("</think>").pop() || ""
              inThinkBlock = false
              if (!content.trim()) continue
            } else {
              continue // skip thinking chunks entirely
            }
          }
          // Also strip complete <think>...</think> within a single chunk
          content = content.replace(/<think>[\s\S]*?<\/think>/g, "")

          if (content) yield content
        }
        if (event.done) return
      } catch {
        // Skip non-JSON lines
      }
    }
  }
}
