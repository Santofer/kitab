"use client"

import { useState, useCallback } from "react"
import { useEditorStore } from "@/stores/editor-store"
import {
  CompactInput,
  ColorSwatch,
} from "./style-panel/shared"
import { FontPicker } from "@/components/editor/font-picker"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import {
  Plus,
  Trash2,
  Palette,
  Type,
  Space,
  Square,
  Layers,
  Variable,
} from "lucide-react"
import type { DesignToken, DesignTokenCategory } from "@/types/design-tokens"

// ---- Category config ----

const CATEGORIES: {
  key: DesignTokenCategory
  label: string
  icon: typeof Palette
}[] = [
  { key: "color", label: "Colors", icon: Palette },
  { key: "spacing", label: "Spacing", icon: Space },
  { key: "typography", label: "Typography", icon: Type },
  { key: "radius", label: "Radius", icon: Square },
  { key: "shadow", label: "Shadows", icon: Layers },
]

// ---- Token Preview by category ----

function TokenPreview({ token }: { token: DesignToken }) {
  switch (token.category) {
    case "color":
      return (
        <div
          className="size-6 shrink-0 rounded-md border border-border/50 shadow-sm"
          style={{ backgroundColor: token.value }}
        />
      )
    case "radius":
      return (
        <div
          className="size-6 shrink-0 border-2 border-foreground/30 bg-muted/30"
          style={{ borderRadius: token.value }}
        />
      )
    case "shadow":
      return (
        <div
          className="size-6 shrink-0 rounded-md bg-white dark:bg-zinc-800"
          style={{ boxShadow: token.value }}
        />
      )
    case "spacing":
      return (
        <div className="flex items-center h-6 shrink-0 w-8">
          <div
            className="h-2 rounded-full bg-primary/40"
            style={{ width: `${Math.min(parseFloat(token.value) || 8, 32)}px` }}
          />
        </div>
      )
    case "typography":
      return (
        <span
          className="text-sm shrink-0 leading-none"
          style={{
            fontFamily: token.fontFamily || "inherit",
            fontWeight: token.fontWeight || "400",
            fontSize: "14px",
          }}
        >
          Ag
        </span>
      )
    default:
      return null
  }
}

// ---- Typography Token Editor ----

function TypographyTokenEditor({
  token,
  onUpdate,
}: {
  token: DesignToken
  onUpdate: (id: string, updates: Partial<DesignToken>) => void
}) {
  return (
    <div className="space-y-1.5 pl-8 pb-2">
      {/* Font size */}
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-muted-foreground w-10 shrink-0">Size</span>
        <CompactInput
          value={token.value}
          onChange={(e) => onUpdate(token.id, { value: e.target.value })}
          className="flex-1"
          enableAcssMenu={false}
        />
      </div>
      {/* Font family */}
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-muted-foreground w-10 shrink-0">Font</span>
        <FontPicker
          value={(token.fontFamily || "Inter").replace(/['"]/g, "").split(",")[0].trim()}
          onChange={(v) => onUpdate(token.id, { fontFamily: v })}
        />
      </div>
      {/* Weight */}
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-muted-foreground w-10 shrink-0">Weight</span>
        <select
          value={token.fontWeight || "400"}
          onChange={(e) => onUpdate(token.id, { fontWeight: e.target.value })}
          className="flex-1 h-7 rounded-md border border-border/50 bg-muted/50 px-2 text-xs"
        >
          <option value="300">Light (300)</option>
          <option value="400">Regular (400)</option>
          <option value="500">Medium (500)</option>
          <option value="600">Semibold (600)</option>
          <option value="700">Bold (700)</option>
          <option value="800">Extra Bold (800)</option>
          <option value="900">Black (900)</option>
        </select>
      </div>
      {/* Line height */}
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-muted-foreground w-10 shrink-0">L.H.</span>
        <CompactInput
          value={token.lineHeight || "1.5"}
          onChange={(e) => onUpdate(token.id, { lineHeight: e.target.value })}
          className="flex-1"
          enableAcssMenu={false}
        />
      </div>
      {/* Letter spacing */}
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-muted-foreground w-10 shrink-0">L.S.</span>
        <CompactInput
          value={token.letterSpacing || "0"}
          onChange={(e) => onUpdate(token.id, { letterSpacing: e.target.value })}
          className="flex-1"
          enableAcssMenu={false}
        />
      </div>
    </div>
  )
}

// ---- Typography Token Text Preview ----

function TypographyPreviewBlock({ token }: { token: DesignToken }) {
  return (
    <div
      className="rounded-md border border-border/20 bg-muted/20 px-3 py-2 mb-1"
      style={{
        fontFamily: token.fontFamily || "Inter",
        fontSize: token.value,
        fontWeight: token.fontWeight || "400",
        lineHeight: token.lineHeight || "1.5",
        letterSpacing: token.letterSpacing || "0",
      }}
    >
      <span className="text-foreground/80 truncate block">
        The quick brown fox
      </span>
    </div>
  )
}

// ---- Editable Token Row ----

function TokenRow({
  token,
  onUpdate,
  onRemove,
}: {
  token: DesignToken
  onUpdate: (id: string, updates: Partial<DesignToken>) => void
  onRemove: (id: string) => void
}) {
  const [editingName, setEditingName] = useState(false)
  const [localName, setLocalName] = useState(token.name)
  const [expanded, setExpanded] = useState(false)

  const commitName = useCallback(() => {
    setEditingName(false)
    if (localName.trim() && localName !== token.name) {
      onUpdate(token.id, { name: localName.trim() })
    } else {
      setLocalName(token.name)
    }
  }, [localName, token.id, token.name, onUpdate])

  const isTypography = token.category === "typography"

  return (
    <div className="border-b border-border/10 last:border-0">
      <div className="flex items-center gap-2 py-1.5 min-h-[32px] group">
        {/* Preview */}
        <TokenPreview token={token} />

        {/* Name */}
        {editingName ? (
          <input
            autoFocus
            value={localName}
            onChange={(e) => setLocalName(e.target.value)}
            onBlur={commitName}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitName()
              if (e.key === "Escape") {
                setEditingName(false)
                setLocalName(token.name)
              }
            }}
            className="flex-1 min-w-0 h-6 text-xs bg-transparent border border-border rounded px-1.5 outline-none focus:ring-1 focus:ring-primary"
          />
        ) : (
          <button
            onClick={() => {
              if (isTypography) {
                setExpanded(!expanded)
              } else {
                setLocalName(token.name)
                setEditingName(true)
              }
            }}
            onDoubleClick={() => {
              setLocalName(token.name)
              setEditingName(true)
            }}
            className="flex-1 min-w-0 text-left text-xs text-foreground truncate hover:text-primary transition-colors"
            title={`${token.name} — ${token.value}`}
          >
            {token.name}
          </button>
        )}

        {/* Value editor — depends on category */}
        {token.category === "color" ? (
          <ColorSwatch
            value={token.value}
            onChange={(v) => onUpdate(token.id, { value: v })}
          />
        ) : isTypography ? (
          <span className="text-[10px] text-muted-foreground shrink-0 tabular-nums">
            {token.value}
          </span>
        ) : (
          <CompactInput
            value={token.value}
            onChange={(e) => onUpdate(token.id, { value: e.target.value })}
            className="w-20 shrink-0"
            enableAcssMenu={false}
          />
        )}

        {/* Delete */}
        <button
          onClick={() => onRemove(token.id)}
          className="p-0.5 rounded text-muted-foreground/30 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all shrink-0"
          title="Remove token"
        >
          <Trash2 className="size-3" />
        </button>
      </div>

      {/* Expanded typography editor */}
      {isTypography && expanded && (
        <div className="pb-2">
          <TypographyPreviewBlock token={token} />
          <TypographyTokenEditor token={token} onUpdate={onUpdate} />
        </div>
      )}
    </div>
  )
}

// ---- Add Token Button ----

function AddTokenButton({
  category,
  onAdd,
}: {
  category: DesignTokenCategory
  onAdd: (token: Omit<DesignToken, "id">) => void
}) {
  const defaults: Record<DesignTokenCategory, Omit<DesignToken, "id">> = {
    color: { name: "New Color", category: "color", value: "#000000" },
    spacing: { name: "New Spacing", category: "spacing", value: "16px" },
    typography: {
      name: "New Style",
      category: "typography",
      value: "16px",
      fontFamily: "Inter",
      fontWeight: "400",
      lineHeight: "1.5",
      letterSpacing: "0",
    },
    radius: { name: "New Radius", category: "radius", value: "8px" },
    shadow: { name: "New Shadow", category: "shadow", value: "0 2px 4px rgba(0,0,0,0.1)" },
  }

  const labels: Record<DesignTokenCategory, string> = {
    color: "color",
    spacing: "spacing",
    typography: "style",
    radius: "radius",
    shadow: "shadow",
  }

  return (
    <button
      onClick={() => onAdd(defaults[category])}
      className={cn(
        "flex items-center gap-1.5 w-full py-2 px-2 rounded-md text-[11px] text-muted-foreground",
        "hover:bg-muted/50 hover:text-foreground transition-colors mt-1"
      )}
    >
      <Plus className="size-3" />
      Add {labels[category]}
    </button>
  )
}

// ---- Main Tokens Panel ----

export function TokensPanel() {
  const [activeCategory, setActiveCategory] = useState<DesignTokenCategory>("color")
  const designTokens = useEditorStore((s) => s.designTokens)
  const addDesignToken = useEditorStore((s) => s.addDesignToken)
  const updateDesignToken = useEditorStore((s) => s.updateDesignToken)
  const removeDesignToken = useEditorStore((s) => s.removeDesignToken)

  // Filter tokens by active category
  const categoryTokens = designTokens.filter((t) => t.category === activeCategory)

  // Count per category for badges
  const countByCategory = CATEGORIES.reduce(
    (acc, cat) => {
      acc[cat.key] = designTokens.filter((t) => t.category === cat.key).length
      return acc
    },
    {} as Record<DesignTokenCategory, number>
  )

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-2 px-3 pt-3 pb-2">
        <Variable className="h-4 w-4 text-muted-foreground" />
        <span className="text-xs font-medium">Design Tokens</span>
      </div>

      {/* Category Tabs */}
      <div className="px-3 pb-2">
        <div className="flex gap-0.5 rounded-lg border border-border/40 bg-muted/30 p-0.5">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon
            const isActive = activeCategory === cat.key
            return (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1 py-1.5 rounded-md text-[10px] transition-colors relative",
                  isActive
                    ? "bg-foreground/10 text-foreground font-medium shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
                title={cat.label}
              >
                <Icon className="size-3.5" />
                {countByCategory[cat.key] > 0 && (
                  <span className={cn(
                    "text-[9px] tabular-nums",
                    isActive ? "text-foreground/60" : "text-muted-foreground/50"
                  )}>
                    {countByCategory[cat.key]}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div className="border-t border-border/20" />

      {/* Token List */}
      <ScrollArea className="flex-1">
        <div className="px-3 py-2">
          {/* Category title */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              {CATEGORIES.find((c) => c.key === activeCategory)?.label}
            </span>
            <span className="text-[10px] text-muted-foreground/50 tabular-nums">
              {categoryTokens.length} token{categoryTokens.length !== 1 ? "s" : ""}
            </span>
          </div>

          {categoryTokens.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="size-10 rounded-xl bg-muted/50 flex items-center justify-center mb-2">
                {(() => {
                  const cat = CATEGORIES.find((c) => c.key === activeCategory)
                  const Icon = cat?.icon || Palette
                  return <Icon className="size-5 text-muted-foreground/50" />
                })()}
              </div>
              <p className="text-[11px] text-muted-foreground/60 mb-3">
                No {CATEGORIES.find((c) => c.key === activeCategory)?.label.toLowerCase()} tokens yet
              </p>
            </div>
          ) : (
            <div>
              {/* Color tokens: show as swatch grid + list */}
              {activeCategory === "color" && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {categoryTokens.map((token) => (
                    <div
                      key={token.id}
                      className="group relative"
                      title={`${token.name}: ${token.value}`}
                    >
                      <div
                        className="size-7 rounded-lg border border-border/50 shadow-sm cursor-pointer hover:scale-110 transition-transform"
                        style={{ backgroundColor: token.value }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Token rows */}
              <div className="space-y-0">
                {categoryTokens.map((token) => (
                  <TokenRow
                    key={token.id}
                    token={token}
                    onUpdate={updateDesignToken}
                    onRemove={removeDesignToken}
                  />
                ))}
              </div>
            </div>
          )}

          <AddTokenButton category={activeCategory} onAdd={addDesignToken} />
        </div>
      </ScrollArea>
    </div>
  )
}
