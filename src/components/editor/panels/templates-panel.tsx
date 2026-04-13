"use client"

import { useState, useCallback } from "react"
import { useEditorStore } from "@/stores/editor-store"
import {
  STARTER_TEMPLATES,
  TEMPLATE_CATEGORIES,
  buildTemplateNodes,
  type TemplateCategory,
  type TemplateVariant,
} from "@/lib/starter-templates"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import {
  Sun,
  Moon,
  ArrowRight,
  LayoutTemplate,
  Sparkles,
} from "lucide-react"
import type { EditorNode, PageDocument } from "@/types/editor-nodes"
import { AiPageGenerator } from "@/components/editor/ai-page-generator"

export function TemplatesPanel() {
  const {
    pushHistory,
    applyTemplate,
  } = useEditorStore()

  const [activeCategory, setActiveCategory] = useState<TemplateCategory | "all">("all")
  const [variant, setVariant] = useState<TemplateVariant>("light")
  const [aiDialogOpen, setAiDialogOpen] = useState(false)

  const filteredTemplates =
    activeCategory === "all"
      ? STARTER_TEMPLATES
      : STARTER_TEMPLATES.filter((t) => t.category === activeCategory)

  // Insert template section(s) into current page
  const handleInsertTemplate = useCallback(
    (templateId: string) => {
      const template = STARTER_TEMPLATES.find((t) => t.id === templateId)
      if (!template) return

      const { nodes: newNodes, rootNodeIds: newRootIds } = buildTemplateNodes(
        template,
        variant
      )

      pushHistory()

      // Merge new nodes into existing page (append sections)
      const store = useEditorStore.getState()
      const mergedNodes: Record<string, EditorNode> = { ...store.nodes, ...newNodes }
      const mergedRootIds = [...store.rootNodeIds, ...newRootIds]

      // Use applyTemplate which replaces the entire document
      const doc: PageDocument = {
        version: 2,
        rootNodeIds: mergedRootIds,
        nodes: mergedNodes,
      }
      applyTemplate(doc)
    },
    [variant, pushHistory, applyTemplate]
  )

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-1.5 px-3 py-2 border-b border-border/30">
        <LayoutTemplate className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="text-xs font-semibold">Templates</span>
      </div>

      {/* AI Page Generator */}
      <div className="px-3 pt-3 pb-0">
        <button
          onClick={() => setAiDialogOpen(true)}
          className={cn(
            "w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg",
            "bg-gradient-to-r from-violet-500 to-purple-600 text-white",
            "hover:from-violet-600 hover:to-purple-700",
            "text-[11px] font-medium shadow-sm",
            "transition-all active:scale-[0.98]"
          )}
        >
          <Sparkles className="h-3.5 w-3.5" />
          Generate with AI
        </button>
      </div>
      <AiPageGenerator open={aiDialogOpen} onOpenChange={setAiDialogOpen} />

      {/* Variant toggle + Category filters */}
      <div className="p-3 space-y-3 border-b border-border/30">
            {/* Light / Dark toggle */}
            <div className="flex items-center gap-1 bg-muted/50 rounded-md p-0.5">
              <button
                onClick={() => setVariant("light")}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded text-xs font-medium transition-colors",
                  variant === "light"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Sun className="h-3 w-3" />
                Light
              </button>
              <button
                onClick={() => setVariant("dark")}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded text-xs font-medium transition-colors",
                  variant === "dark"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Moon className="h-3 w-3" />
                Dark
              </button>
            </div>

            {/* Category filter pills */}
            <div className="flex flex-wrap gap-1">
              {TEMPLATE_CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => setActiveCategory(cat.key)}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-[10px] font-medium transition-colors",
                    activeCategory === cat.key
                      ? "bg-foreground text-background"
                      : "bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Template cards */}
          <ScrollArea className="flex-1">
            <div className="p-3 space-y-2">
              {filteredTemplates.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  variant={variant}
                  onInsert={() => handleInsertTemplate(template.id)}
                />
              ))}

              {filteredTemplates.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <LayoutTemplate className="h-8 w-8 mb-2 opacity-50" />
                  <p className="text-xs">No templates in this category</p>
                </div>
              )}
            </div>
      </ScrollArea>
    </div>
  )
}

// ---- Template Card ----

function TemplateCard({
  template,
  variant,
  onInsert,
}: {
  template: (typeof STARTER_TEMPLATES)[number]
  variant: TemplateVariant
  onInsert: () => void
}) {
  const isDark = variant === "dark"

  return (
    <button
      onClick={onInsert}
      className={cn(
        "w-full rounded-lg border transition-all text-left group",
        "hover:border-foreground/20 hover:shadow-md",
        "active:scale-[0.98]"
      )}
    >
      {/* Preview area */}
      <div
        className={cn(
          "relative h-28 rounded-t-lg overflow-hidden flex items-center justify-center",
          isDark ? "bg-[#0a0a0a]" : "bg-[#f9fafb]"
        )}
      >
        <TemplatePreview template={template} variant={variant} />

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/5 transition-colors flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-medium bg-foreground text-background px-3 py-1.5 rounded-full flex items-center gap-1">
            Insert <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="px-3 py-2.5 border-t border-border/30">
        <p className="text-[11px] font-medium text-foreground leading-tight">
          {template.name}
        </p>
        <p className="text-[10px] text-muted-foreground mt-0.5 leading-snug">
          {template.description}
        </p>
      </div>
    </button>
  )
}

// ---- Mini Preview SVG ----
// Generates a simple wireframe-style preview based on template category

function TemplatePreview({
  template,
  variant,
}: {
  template: (typeof STARTER_TEMPLATES)[number]
  variant: TemplateVariant
}) {
  const isDark = variant === "dark"
  const fg = isDark ? "#f9fafb" : "#111827"
  const fgMuted = isDark ? "#6b7280" : "#9ca3af"
  const cardBg = isDark ? "#18181b" : "#ffffff"
  const border = isDark ? "#27272a" : "#e5e7eb"
  const accent = "#3b82f6"

  const width = 200
  const height = 90

  switch (template.category) {
    case "hero":
      if (template.id === "hero-split") {
        return (
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
            {/* Left side - text */}
            <rect x="16" y="18" width="70" height="6" rx="2" fill={fg} />
            <rect x="16" y="28" width="55" height="4" rx="1.5" fill={fgMuted} />
            <rect x="16" y="36" width="60" height="4" rx="1.5" fill={fgMuted} />
            <rect x="16" y="48" width="36" height="10" rx="3" fill={fg} />
            {/* Right side - image placeholder */}
            <rect x="110" y="12" width="74" height="65" rx="6" fill={cardBg} stroke={border} strokeWidth="1" />
            <circle cx="147" cy="38" r="8" fill={fgMuted} opacity="0.3" />
            <rect x="130" y="52" width="34" height="3" rx="1" fill={fgMuted} opacity="0.3" />
          </svg>
        )
      }
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect x="40" y="14" width="120" height="8" rx="3" fill={fg} />
          <rect x="50" y="28" width="100" height="4" rx="1.5" fill={fgMuted} />
          <rect x="55" y="36" width="90" height="4" rx="1.5" fill={fgMuted} />
          <rect x="60" y="50" width="34" height="12" rx="4" fill={fg} />
          <rect x="98" y="50" width="42" height="12" rx="4" fill="transparent" stroke={border} strokeWidth="1" />
        </svg>
      )

    case "features":
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect x="60" y="8" width="80" height="6" rx="2" fill={fg} />
          {/* 3 cards */}
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={14 + i * 62} y="24" width="54" height="54" rx="4" fill={cardBg} stroke={border} strokeWidth="0.5" />
              <circle cx={28 + i * 62} cy="36" r="4" fill={accent} />
              <rect x={20 + i * 62} y="46" width="36" height="4" rx="1" fill={fg} />
              <rect x={20 + i * 62} y="54" width="42" height="3" rx="1" fill={fgMuted} />
              <rect x={20 + i * 62} y="60" width="38" height="3" rx="1" fill={fgMuted} />
            </g>
          ))}
        </svg>
      )

    case "testimonials":
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect x="55" y="6" width="90" height="6" rx="2" fill={fg} />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={14 + i * 62} y="22" width="54" height="56" rx="4" fill={cardBg} stroke={border} strokeWidth="0.5" />
              <rect x={20 + i * 62} y="28" width="42" height="3" rx="1" fill={fgMuted} />
              <rect x={20 + i * 62} y="34" width="38" height="3" rx="1" fill={fgMuted} />
              <rect x={20 + i * 62} y="40" width="30" height="3" rx="1" fill={fgMuted} />
              <circle cx={26 + i * 62} cy="58" r="5" fill={fgMuted} opacity="0.3" />
              <rect x={34 + i * 62} y="55" width="24" height="3" rx="1" fill={fg} />
              <rect x={34 + i * 62} y="61" width="18" height="2.5" rx="1" fill={fgMuted} />
            </g>
          ))}
        </svg>
      )

    case "cta":
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect x="0" y="0" width={width} height={height} fill={isDark ? "#ffffff" : "#111827"} rx="0" />
          <rect x="45" y="22" width="110" height="8" rx="3" fill={isDark ? "#111827" : "#ffffff"} />
          <rect x="50" y="36" width="100" height="4" rx="1.5" fill={isDark ? "#6b7280" : "#9ca3af"} />
          <rect x="55" y="44" width="90" height="4" rx="1.5" fill={isDark ? "#6b7280" : "#9ca3af"} />
          <rect x="70" y="56" width="60" height="14" rx="5" fill={isDark ? "#111827" : "#ffffff"} />
        </svg>
      )

    case "pricing":
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect x="55" y="4" width="90" height="6" rx="2" fill={fg} />
          {[0, 1, 2].map((i) => {
            const isMiddle = i === 1
            return (
              <g key={i}>
                <rect
                  x={14 + i * 62}
                  y="18"
                  width="54"
                  height="64"
                  rx="4"
                  fill={isMiddle ? fg : cardBg}
                  stroke={isMiddle ? "none" : border}
                  strokeWidth="0.5"
                />
                <rect x={20 + i * 62} y="24" width="20" height="3" rx="1" fill={isMiddle ? (isDark ? "#27272a" : "#d1d5db") : fgMuted} />
                <rect x={20 + i * 62} y="32" width="26" height="7" rx="2" fill={isMiddle ? (isDark ? "#0a0a0a" : "#ffffff") : fg} />
                <rect x={20 + i * 62} y="46" width="42" height="2.5" rx="1" fill={isMiddle ? (isDark ? "#374151" : "#d1d5db") : fgMuted} />
                <rect x={20 + i * 62} y="51" width="36" height="2.5" rx="1" fill={isMiddle ? (isDark ? "#374151" : "#d1d5db") : fgMuted} />
                <rect x={20 + i * 62} y="56" width="40" height="2.5" rx="1" fill={isMiddle ? (isDark ? "#374151" : "#d1d5db") : fgMuted} />
                <rect
                  x={20 + i * 62}
                  y="64"
                  width="42"
                  height="10"
                  rx="3"
                  fill={isMiddle ? (isDark ? "#0a0a0a" : "#ffffff") : "transparent"}
                  stroke={isMiddle ? "none" : border}
                  strokeWidth="0.5"
                />
              </g>
            )
          })}
        </svg>
      )

    case "footer":
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          {/* Brand */}
          <rect x="14" y="12" width="36" height="5" rx="2" fill={fg} />
          <rect x="14" y="20" width="50" height="3" rx="1" fill={fgMuted} />
          <rect x="14" y="26" width="44" height="3" rx="1" fill={fgMuted} />
          {/* Link columns */}
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={84 + i * 38} y="12" width="28" height="3" rx="1" fill={fg} />
              {[0, 1, 2, 3].map((j) => (
                <rect key={j} x={84 + i * 38} y={20 + j * 8} width="24" height="2.5" rx="1" fill={fgMuted} />
              ))}
            </g>
          ))}
          {/* Divider + copyright */}
          <line x1="14" y1="58" x2="186" y2="58" stroke={border} strokeWidth="0.5" />
          <rect x="60" y="64" width="80" height="3" rx="1" fill={fgMuted} />
        </svg>
      )

    case "faq":
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect x="45" y="6" width="110" height="6" rx="2" fill={fg} />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x="30" y={22 + i * 17} width="80" height="4" rx="1.5" fill={fg} />
              <rect x="30" y={28 + i * 17} width="140" height="3" rx="1" fill={fgMuted} />
              {i < 3 && <line x1="30" y1={35 + i * 17} x2="170" y2={35 + i * 17} stroke={border} strokeWidth="0.5" />}
            </g>
          ))}
        </svg>
      )

    case "about":
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect x="14" y="10" width="70" height="6" rx="2" fill={fg} />
          <rect x="14" y="20" width="80" height="3" rx="1" fill={fgMuted} />
          <rect x="14" y="26" width="75" height="3" rx="1" fill={fgMuted} />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={110 + i * 28} y="10" width="22" height="28" rx="3" fill={cardBg} stroke={border} strokeWidth="0.5" />
              <circle cx={121 + i * 28} cy="20" r="5" fill={fgMuted} opacity="0.3" />
              <rect x={113 + i * 28} y="30" width="16" height="2.5" rx="1" fill={fg} />
            </g>
          ))}
          <rect x="14" y="46" width="40" height="3" rx="1" fill={fg} />
          <rect x="14" y="52" width="80" height="3" rx="1" fill={fgMuted} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={110 + i * 28} y="46" width="22" height="14" rx="2" fill={cardBg} stroke={border} strokeWidth="0.5" />
          ))}
        </svg>
      )

    case "content":
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect x="50" y="8" width="100" height="7" rx="2" fill={fg} />
          <rect x="30" y="20" width="60" height="50" rx="4" fill={cardBg} stroke={border} strokeWidth="0.5" />
          <rect x="36" y="26" width="48" height="3" rx="1" fill={fg} />
          <rect x="36" y="32" width="42" height="2.5" rx="1" fill={fgMuted} />
          <rect x="36" y="38" width="45" height="2.5" rx="1" fill={fgMuted} />
          <rect x="110" y="20" width="60" height="50" rx="4" fill={cardBg} stroke={border} strokeWidth="0.5" />
          <rect x="116" y="26" width="48" height="3" rx="1" fill={fg} />
          <rect x="116" y="32" width="42" height="2.5" rx="1" fill={fgMuted} />
          <rect x="116" y="38" width="45" height="2.5" rx="1" fill={fgMuted} />
        </svg>
      )

    case "contact":
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect x="55" y="8" width="90" height="6" rx="2" fill={fg} />
          <rect x="30" y="22" width="60" height="50" rx="4" fill={cardBg} stroke={border} strokeWidth="0.5" />
          <rect x="36" y="28" width="48" height="6" rx="2" fill={fgMuted} opacity="0.2" />
          <rect x="36" y="38" width="48" height="6" rx="2" fill={fgMuted} opacity="0.2" />
          <rect x="36" y="48" width="48" height="14" rx="2" fill={fgMuted} opacity="0.2" />
          <rect x="36" y="66" width="20" height="6" rx="2" fill={fg} opacity="0.6" />
          <rect x="110" y="28" width="60" height="3" rx="1" fill={fg} />
          <rect x="110" y="36" width="50" height="2.5" rx="1" fill={fgMuted} />
          <rect x="110" y="46" width="55" height="2.5" rx="1" fill={fgMuted} />
        </svg>
      )

    default:
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect x="60" y="30" width="80" height="8" rx="3" fill={fg} />
          <rect x="65" y="44" width="70" height="4" rx="1.5" fill={fgMuted} />
        </svg>
      )
  }
}
