"use client"

import { useState, useCallback } from "react"
import { useEditorStore } from "@/stores/editor-store"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Sparkles, Loader2, Wand2, AlertCircle } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import type { PageDocument } from "@/types/editor-nodes"

const STYLE_OPTIONS = [
  { value: "modern", label: "Modern", description: "Gradients, shadows, vibrant" },
  { value: "minimal", label: "Minimal", description: "Clean, whitworkspace, subtle" },
  { value: "bold", label: "Bold", description: "Strong colors, large type" },
  { value: "elegant", label: "Elegant", description: "Refined, serif, muted" },
] as const

type StyleOption = (typeof STYLE_OPTIONS)[number]["value"]

const PROMPT_SUGGESTIONS = [
  "Landing page for a SaaS analytics platform with hero, features, pricing, and testimonials",
  "Portfolio website for a creative design agency showcasing work and team",
  "Landing page for a mobile fitness app with download CTA and feature highlights",
  "Restaurant website with menu highlights, about section, and reservation CTA",
  "Online course platform landing page with instructor bio and course benefits",
  "Real estate agency homepage with property search and featured listings",
]

interface AiPageGeneratorProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AiPageGenerator({ open, onOpenChange }: AiPageGeneratorProps) {
  const [prompt, setPrompt] = useState("")
  const [style, setStyle] = useState<StyleOption>("modern")
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const applyTemplate = useEditorStore((s) => s.applyTemplate)

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) {
      setError("Please describe the page you want to create.")
      return
    }

    setIsGenerating(true)
    setError(null)

    try {
      const res = await fetch("/api/ai/generate-page", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim(), style }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Failed to generate page. Please try again.")
        return
      }

      if (!data.document) {
        setError("Received an invalid response. Please try again.")
        return
      }

      const doc: PageDocument = {
        version: 2,
        rootNodeIds: data.document.rootNodeIds,
        nodes: data.document.nodes,
      }

      // Apply the generated page (pushHistory is called inside applyTemplate)
      applyTemplate(doc)

      toast.success("Page generated successfully!", {
        description: `Created ${doc.rootNodeIds.length} sections from your prompt.`,
      })

      onOpenChange(false)
      setPrompt("")
      setError(null)
    } catch (e) {
      console.error("AI page generation error:", e)
      setError("Network error. Please check your connection and try again.")
    } finally {
      setIsGenerating(false)
    }
  }, [prompt, style, applyTemplate, onOpenChange])

  const handleSuggestionClick = (suggestion: string) => {
    setPrompt(suggestion)
    setError(null)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] gap-0 p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-4">
          <DialogTitle className="flex items-center gap-2 text-base">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-600">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            Generate Page with AI
          </DialogTitle>
          <DialogDescription className="text-xs">
            Describe the page you want and AI will generate a complete layout with content and styling.
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 space-y-4">
          {/* Prompt input */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-foreground">
              Describe your page
            </label>
            <textarea
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value)
                setError(null)
              }}
              placeholder="e.g., Landing page for a SaaS product with hero, features, pricing, and CTA..."
              className={cn(
                "w-full resize-none rounded-lg border bg-background px-3 py-2.5 text-sm",
                "placeholder:text-muted-foreground/60",
                "focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500/50",
                "transition-colors min-h-[80px]",
                error && "border-red-300 focus:ring-red-500/30 focus:border-red-500/50"
              )}
              rows={3}
              disabled={isGenerating}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault()
                  handleGenerate()
                }
              }}
            />
          </div>

          {/* Quick suggestions */}
          {!prompt && (
            <div className="space-y-1.5">
              <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                Try a suggestion
              </p>
              <div className="flex flex-wrap gap-1.5">
                {PROMPT_SUGGESTIONS.slice(0, 4).map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => handleSuggestionClick(suggestion)}
                    disabled={isGenerating}
                    className={cn(
                      "px-2.5 py-1.5 rounded-md text-[11px] text-left",
                      "bg-muted/50 text-muted-foreground",
                      "hover:bg-muted hover:text-foreground",
                      "transition-colors line-clamp-1",
                      "disabled:opacity-50 disabled:cursor-not-allowed"
                    )}
                  >
                    {suggestion.length > 60
                      ? suggestion.slice(0, 60) + "..."
                      : suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Style selector */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-foreground">
              Design style
            </label>
            <div className="grid grid-cols-4 gap-2">
              {STYLE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setStyle(option.value)}
                  disabled={isGenerating}
                  className={cn(
                    "relative flex flex-col items-center gap-1 rounded-lg border p-3 transition-all",
                    "hover:border-foreground/20",
                    "disabled:opacity-50 disabled:cursor-not-allowed",
                    style === option.value
                      ? "border-violet-500 bg-violet-50 dark:bg-violet-500/10 ring-1 ring-violet-500/30"
                      : "border-border bg-background"
                  )}
                >
                  <StylePreview style={option.value} active={style === option.value} />
                  <span
                    className={cn(
                      "text-[11px] font-medium",
                      style === option.value
                        ? "text-violet-700 dark:text-violet-300"
                        : "text-foreground"
                    )}
                  >
                    {option.label}
                  </span>
                  <span className="text-[9px] text-muted-foreground leading-tight text-center">
                    {option.description}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Error display */}
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 dark:bg-red-500/10 dark:border-red-500/20 p-3">
              <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
              <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 p-6 pt-4 mt-2 border-t border-border/30">
          <p className="text-[10px] text-muted-foreground">
            {isGenerating
              ? "This may take 15-30 seconds..."
              : "Cmd+Enter to generate"}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={isGenerating}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className={cn(
                "text-xs gap-1.5 min-w-[120px]",
                "bg-gradient-to-r from-violet-500 to-purple-600 text-white",
                "hover:from-violet-600 hover:to-purple-700",
                "disabled:from-gray-400 disabled:to-gray-500"
              )}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Wand2 className="h-3.5 w-3.5" />
                  Generate Page
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Loading overlay */}
        {isGenerating && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm rounded-lg">
            <div className="relative">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center animate-pulse">
                <Sparkles className="h-8 w-8 text-white" />
              </div>
              <div className="absolute -inset-2 rounded-3xl border-2 border-violet-500/20 animate-ping" />
            </div>
            <p className="mt-6 text-sm font-medium text-foreground">
              Generating your page...
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              AI is crafting your layout, content, and styles
            </p>
            <div className="mt-4 flex items-center gap-1">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-1.5 w-1.5 rounded-full bg-violet-500"
                  style={{
                    animation: `pulse 1.4s ease-in-out ${i * 0.2}s infinite`,
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

// ---- Style Preview Mini Icon ----

function StylePreview({
  style,
  active,
}: {
  style: StyleOption
  active: boolean
}) {
  const size = 32

  switch (style) {
    case "modern":
      return (
        <svg width={size} height={size} viewBox="0 0 32 32">
          <defs>
            <linearGradient id="modern-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#667eea" />
              <stop offset="100%" stopColor="#764ba2" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="28" height="28" rx="8" fill="url(#modern-grad)" opacity={active ? 1 : 0.6} />
          <rect x="8" y="10" width="16" height="3" rx="1.5" fill="white" opacity="0.9" />
          <rect x="10" y="16" width="12" height="2" rx="1" fill="white" opacity="0.5" />
          <rect x="11" y="21" width="10" height="4" rx="2" fill="white" opacity="0.8" />
        </svg>
      )
    case "minimal":
      return (
        <svg width={size} height={size} viewBox="0 0 32 32">
          <rect x="2" y="2" width="28" height="28" rx="6" fill={active ? "#f9fafb" : "#f3f4f6"} stroke="#e5e7eb" strokeWidth="1" />
          <rect x="8" y="10" width="16" height="2" rx="1" fill="#111827" opacity="0.8" />
          <rect x="10" y="15" width="12" height="1.5" rx="0.75" fill="#9ca3af" />
          <rect x="12" y="21" width="8" height="3" rx="1.5" fill="transparent" stroke="#111827" strokeWidth="0.8" />
        </svg>
      )
    case "bold":
      return (
        <svg width={size} height={size} viewBox="0 0 32 32">
          <rect x="2" y="2" width="28" height="28" rx="6" fill={active ? "#1e3a5f" : "#2d4a6f"} />
          <rect x="6" y="8" width="20" height="5" rx="1" fill="#ff6b35" opacity="0.9" />
          <rect x="8" y="16" width="16" height="2" rx="1" fill="white" opacity="0.5" />
          <rect x="9" y="22" width="14" height="4" rx="2" fill="#ff6b35" />
        </svg>
      )
    case "elegant":
      return (
        <svg width={size} height={size} viewBox="0 0 32 32">
          <rect x="2" y="2" width="28" height="28" rx="6" fill={active ? "#1a1a2e" : "#2a2a3e"} />
          <rect x="9" y="9" width="14" height="3" rx="1" fill="#B8860B" opacity="0.8" />
          <rect x="10" y="15" width="12" height="1.5" rx="0.75" fill="#B8860B" opacity="0.3" />
          <line x1="8" y1="19" x2="24" y2="19" stroke="#B8860B" strokeWidth="0.5" opacity="0.4" />
          <rect x="11" y="22" width="10" height="3" rx="1.5" fill="transparent" stroke="#B8860B" strokeWidth="0.7" />
        </svg>
      )
  }
}
