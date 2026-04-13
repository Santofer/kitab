"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useEditorStore } from "@/stores/editor-store"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import {
  Paintbrush,
  Save,
  Loader2,
  Plus,
  Trash2,
  Space,
  Square,
  Layers,
  Type,
} from "lucide-react"
import {
  CollapsibleSection,
  CompactInput,
  ColorSwatch,
  StyleRow,
} from "./style-panel/shared"
import { FontPicker } from "@/components/editor/font-picker"
import { THEME_PRESETS } from "@/lib/themes"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import type { GlobalStyles } from "@/types"
import type { DesignToken, DesignTokenCategory } from "@/types/design-tokens"
import { getColorVariants } from "@/lib/color-utils"

/* ================================================================== */
/*  Color variant preview swatches                                     */
/* ================================================================== */

function ColorVariantSwatches({ name, hex }: { name: string; hex: string }) {
  const variants = getColorVariants(name, hex)
  const [copied, setCopied] = useState<string | null>(null)

  return (
    <div className="flex flex-wrap gap-0.5 mt-1 mb-1">
      {variants.map((v) => (
        <button
          key={v.label}
          type="button"
          title={`${v.label} — ${v.cssVar}`}
          className="w-[14px] h-[14px] rounded-[2px] border border-border/40 transition-all hover:scale-[1.4] hover:z-10 relative"
          style={{ backgroundColor: v.color }}
          onClick={() => {
            navigator.clipboard.writeText(v.cssVar)
            setCopied(v.cssVar)
            toast.success(`Copied: ${v.cssVar}`)
            setTimeout(() => setCopied(null), 1500)
          }}
        >
          {copied === v.cssVar && (
            <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[7px] bg-black text-white px-1 rounded whitworkspace-nowrap z-50">
              ✓
            </span>
          )}
        </button>
      ))}
    </div>
  )
}

/* ================================================================== */
/*  Token preview + row components (merged from tokens-panel)          */
/* ================================================================== */

function TokenPreview({ token }: { token: DesignToken }) {
  switch (token.category) {
    case "color":
      return (
        <div
          className="size-5 shrink-0 rounded-md border border-border/50 shadow-sm"
          style={{ backgroundColor: token.value }}
        />
      )
    case "radius":
      return (
        <div
          className="size-5 shrink-0 border-2 border-foreground/30 bg-muted/30"
          style={{ borderRadius: token.value }}
        />
      )
    case "shadow":
      return (
        <div
          className="size-5 shrink-0 rounded-md bg-white dark:bg-zinc-800"
          style={{ boxShadow: token.value }}
        />
      )
    case "spacing":
      return (
        <div className="flex items-center h-5 shrink-0 w-7">
          <div
            className="h-1.5 rounded-full bg-primary/40"
            style={{ width: `${Math.min(parseFloat(token.value) || 8, 28)}px` }}
          />
        </div>
      )
    case "typography":
      return (
        <span
          className="text-xs shrink-0 leading-none"
          style={{
            fontFamily: token.fontFamily || "inherit",
            fontWeight: token.fontWeight || "400",
            fontSize: "12px",
          }}
        >
          Ag
        </span>
      )
    default:
      return null
  }
}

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
      <div className="flex items-center gap-1.5 py-1 min-h-[28px] group">
        <TokenPreview token={token} />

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
            className="flex-1 min-w-0 h-5 text-[11px] bg-transparent border border-border rounded px-1 outline-none focus:ring-1 focus:ring-primary"
          />
        ) : (
          <button
            onClick={() => {
              if (isTypography) setExpanded(!expanded)
              else { setLocalName(token.name); setEditingName(true) }
            }}
            onDoubleClick={() => { setLocalName(token.name); setEditingName(true) }}
            className="flex-1 min-w-0 text-left text-[11px] text-foreground truncate hover:text-primary transition-colors"
            title={`${token.name} — ${token.value}`}
          >
            {token.name}
          </button>
        )}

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
            className="w-16 shrink-0"
            enableAcssMenu={false}
          />
        )}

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
        <div className="space-y-1.5 pl-7 pb-2">
          <div className="rounded-md border border-border/20 bg-muted/20 px-2.5 py-1.5 mb-1"
            style={{
              fontFamily: token.fontFamily || "Inter",
              fontSize: token.value,
              fontWeight: token.fontWeight || "400",
              lineHeight: token.lineHeight || "1.5",
              letterSpacing: token.letterSpacing || "0",
            }}
          >
            <span className="text-foreground/80 truncate block">The quick brown fox</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground w-8 shrink-0">Size</span>
            <CompactInput value={token.value} onChange={(e) => onUpdate(token.id, { value: e.target.value })} className="flex-1" enableAcssMenu={false} />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground w-8 shrink-0">Font</span>
            <FontPicker value={(token.fontFamily || "Inter").replace(/['"]/g, "").split(",")[0].trim()} onChange={(v) => onUpdate(token.id, { fontFamily: v })} />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground w-8 shrink-0">Wt</span>
            <select value={token.fontWeight || "400"} onChange={(e) => onUpdate(token.id, { fontWeight: e.target.value })} className="flex-1 h-6 rounded-md border border-border/50 bg-muted/50 px-2 text-[11px]">
              <option value="300">Light</option>
              <option value="400">Regular</option>
              <option value="500">Medium</option>
              <option value="600">Semibold</option>
              <option value="700">Bold</option>
              <option value="800">Extra Bold</option>
              <option value="900">Black</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground w-8 shrink-0">LH</span>
            <CompactInput value={token.lineHeight || "1.5"} onChange={(e) => onUpdate(token.id, { lineHeight: e.target.value })} className="flex-1" enableAcssMenu={false} />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground w-8 shrink-0">LS</span>
            <CompactInput value={token.letterSpacing || "0"} onChange={(e) => onUpdate(token.id, { letterSpacing: e.target.value })} className="flex-1" enableAcssMenu={false} />
          </div>
        </div>
      )}
    </div>
  )
}

/* ================================================================== */
/*  Token section (grouped by category)                                */
/* ================================================================== */

const TOKEN_DEFAULTS: Record<DesignTokenCategory, Omit<DesignToken, "id">> = {
  color: { name: "New Color", category: "color", value: "#000000" },
  spacing: { name: "New Spacing", category: "spacing", value: "16px" },
  typography: { name: "New Style", category: "typography", value: "16px", fontFamily: "Inter", fontWeight: "400", lineHeight: "1.5", letterSpacing: "0" },
  radius: { name: "New Radius", category: "radius", value: "8px" },
  shadow: { name: "New Shadow", category: "shadow", value: "0 2px 4px rgba(0,0,0,0.1)" },
}

function TokenSection({
  category,
  label,
  icon: Icon,
  tokens,
  onAdd,
  onUpdate,
  onRemove,
}: {
  category: DesignTokenCategory
  label: string
  icon: typeof Space
  tokens: DesignToken[]
  onAdd: (token: Omit<DesignToken, "id">) => void
  onUpdate: (id: string, updates: Partial<DesignToken>) => void
  onRemove: (id: string) => void
}) {
  const categoryTokens = tokens.filter((t) => t.category === category)

  return (
    <CollapsibleSection title={`${label} Tokens`} icon={Icon} defaultOpen={false}>
      {/* Color tokens: show swatch grid */}
      {category === "color" && categoryTokens.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {categoryTokens.map((token) => (
            <div key={token.id} title={`${token.name}: ${token.value}`}>
              <div
                className="size-6 rounded-md border border-border/50 shadow-sm cursor-pointer hover:scale-110 transition-transform"
                style={{ backgroundColor: token.value }}
              />
            </div>
          ))}
        </div>
      )}

      {categoryTokens.length === 0 ? (
        <p className="text-[10px] text-muted-foreground/50 py-2">No tokens</p>
      ) : (
        <div className="space-y-0">
          {categoryTokens.map((token) => (
            <TokenRow key={token.id} token={token} onUpdate={onUpdate} onRemove={onRemove} />
          ))}
        </div>
      )}

      <button
        onClick={() => onAdd(TOKEN_DEFAULTS[category])}
        className="flex items-center gap-1 w-full py-1.5 px-1 rounded-md text-[10px] text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors mt-1"
      >
        <Plus className="size-3" />
        Add {label.toLowerCase()}
      </button>
    </CollapsibleSection>
  )
}

/* ================================================================== */
/*  Main Component                                                     */
/* ================================================================== */

interface GlobalStylesData {
  fonts?: { heading?: string; body?: string; accent?: string }
  colors?: {
    primary?: string
    secondary?: string
    accent?: string
    base?: string
    neutral?: string
    background?: string
    foreground?: string
    muted?: string
  }
  spacing?: { sectionPadding?: string; maxWidth?: string }
  darkMode?: boolean
}

export function GlobalStylesPanel() {
  const siteId = useEditorStore((s) => s.siteId)
  const [styles, setStyles] = useState<GlobalStylesData>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Design tokens from store
  const designTokens = useEditorStore((s) => s.designTokens)
  const addDesignToken = useEditorStore((s) => s.addDesignToken)
  const updateDesignToken = useEditorStore((s) => s.updateDesignToken)
  const removeDesignToken = useEditorStore((s) => s.removeDesignToken)

  useEffect(() => {
    if (!siteId) return
    async function fetchStyles() {
      try {
        const res = await fetch(`/api/sites/${siteId}`)
        if (res.ok) {
          const data = await res.json()
          const gs = data.globalStyles ? JSON.parse(data.globalStyles) : {}
          setStyles(gs)
        }
      } catch {
        // ignore
      } finally {
        setLoading(false)
      }
    }
    fetchStyles()
  }, [siteId])

  const updateColor = useCallback((key: string, value: string) => {
    setStyles((prev) => ({
      ...prev,
      colors: { ...prev.colors, [key]: value },
    }))
  }, [])

  const updateFont = useCallback((key: string, value: string) => {
    setStyles((prev) => ({
      ...prev,
      fonts: { ...prev.fonts, [key]: value },
    }))
  }, [])

  const updateSpacing = useCallback((key: string, value: string) => {
    setStyles((prev) => ({
      ...prev,
      spacing: { ...prev.spacing, [key]: value },
    }))
  }, [])

  // Live-sync styles to the editor store on every change
  useEffect(() => {
    if (!loading && styles && Object.keys(styles).length > 0) {
      useEditorStore.getState().setGlobalStyles(styles as GlobalStyles)
    }
  }, [styles, loading])

  // Debounced auto-save: persist to API 1s after last change
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isInitialLoadRef = useRef(true)
  useEffect(() => {
    if (loading || isInitialLoadRef.current) {
      if (!loading) isInitialLoadRef.current = false
      return
    }
    if (!siteId || Object.keys(styles).length === 0) return

    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current)
    autoSaveTimerRef.current = setTimeout(() => {
      fetch(`/api/sites/${siteId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ globalStyles: JSON.stringify(styles) }),
      }).catch(() => {})
    }, 1000)

    return () => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current)
    }
  }, [styles, loading, siteId])

  const handleSave = async () => {
    if (!siteId) return
    setSaving(true)
    try {
      const res = await fetch(`/api/sites/${siteId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ globalStyles: JSON.stringify(styles) }),
      })
      if (!res.ok) throw new Error()
      useEditorStore.getState().setGlobalStyles(styles as GlobalStyles)
      toast.success("Global styles saved")
    } catch {
      toast.error("Error saving styles")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-3 space-y-1">
        {/* Header */}
        <div className="flex items-center justify-between pb-2">
          <div className="flex items-center gap-2">
            <Paintbrush className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs font-medium">Global Styles</span>
          </div>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={saving}
            className="h-6 px-2 text-[10px] rounded-md"
          >
            {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3 mr-1" />}
            Save
          </Button>
        </div>

        <div className="border-t border-border/30 my-1" />

        {/* ── Theme Presets ── */}
        <CollapsibleSection title="Theme Presets" defaultOpen={false}>
          <div className="grid grid-cols-2 gap-1.5">
            {THEME_PRESETS.map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => {
                  setStyles((prev) => ({
                    ...prev,
                    ...theme.globalStyles,
                    colors: { ...prev.colors, ...theme.globalStyles.colors },
                    fonts: { ...prev.fonts, ...theme.globalStyles.fonts },
                    spacing: { ...prev.spacing, ...theme.globalStyles.spacing },
                  }))
                  toast.success(`Theme "${theme.name}" applied`)
                }}
                className={cn(
                  "flex flex-col items-start gap-1 rounded-lg border border-border/50 p-2 text-left transition-all",
                  "hover:border-primary/30 hover:shadow-sm"
                )}
              >
                <div className="flex w-full gap-0.5 rounded overflow-hidden h-4">
                  <div className="flex-1" style={{ backgroundColor: theme.preview.bg }} />
                  <div className="flex-1" style={{ backgroundColor: theme.preview.primary }} />
                  <div className="flex-1" style={{ backgroundColor: theme.preview.secondary }} />
                  <div className="flex-1" style={{ backgroundColor: theme.preview.text }} />
                </div>
                <span className="text-[10px] font-medium leading-tight">{theme.name}</span>
                <span className="text-[9px] text-muted-foreground leading-tight">{theme.description}</span>
              </button>
            ))}
          </div>
        </CollapsibleSection>

        <div className="border-t border-border/30 my-1" />

        {/* ── Site Colors ── */}
        <CollapsibleSection title="Colors" defaultOpen={true}>
          <StyleRow label="Primary">
            <ColorSwatch value={styles.colors?.primary || "#0a0a0a"} onChange={(v) => updateColor("primary", v)} />
            <CompactInput value={styles.colors?.primary || "#0a0a0a"} onChange={(e) => updateColor("primary", e.target.value)} className="flex-1" />
          </StyleRow>
          <ColorVariantSwatches name="primary" hex={styles.colors?.primary || "#0a0a0a"} />
          <StyleRow label="Secondary">
            <ColorSwatch value={styles.colors?.secondary || "#737373"} onChange={(v) => updateColor("secondary", v)} />
            <CompactInput value={styles.colors?.secondary || "#737373"} onChange={(e) => updateColor("secondary", e.target.value)} className="flex-1" />
          </StyleRow>
          <ColorVariantSwatches name="secondary" hex={styles.colors?.secondary || "#737373"} />
          <StyleRow label="Accent">
            <ColorSwatch value={styles.colors?.accent || "#3b82f6"} onChange={(v) => updateColor("accent", v)} />
            <CompactInput value={styles.colors?.accent || "#3b82f6"} onChange={(e) => updateColor("accent", e.target.value)} className="flex-1" />
          </StyleRow>
          <ColorVariantSwatches name="accent" hex={styles.colors?.accent || "#3b82f6"} />
          <StyleRow label="Base">
            <ColorSwatch value={styles.colors?.base || "#1a1a2e"} onChange={(v) => updateColor("base", v)} />
            <CompactInput value={styles.colors?.base || "#1a1a2e"} onChange={(e) => updateColor("base", e.target.value)} className="flex-1" />
          </StyleRow>
          <ColorVariantSwatches name="base" hex={styles.colors?.base || "#1a1a2e"} />
          <StyleRow label="Neutral">
            <ColorSwatch value={styles.colors?.neutral || "#6b7280"} onChange={(v) => updateColor("neutral", v)} />
            <CompactInput value={styles.colors?.neutral || "#6b7280"} onChange={(e) => updateColor("neutral", e.target.value)} className="flex-1" />
          </StyleRow>
          <ColorVariantSwatches name="neutral" hex={styles.colors?.neutral || "#6b7280"} />
          <StyleRow label="Background">
            <ColorSwatch value={styles.colors?.background || "#ffffff"} onChange={(v) => updateColor("background", v)} />
            <CompactInput value={styles.colors?.background || "#ffffff"} onChange={(e) => updateColor("background", e.target.value)} className="flex-1" />
          </StyleRow>
          <StyleRow label="Text">
            <ColorSwatch value={styles.colors?.foreground || "#0a0a0a"} onChange={(v) => updateColor("foreground", v)} />
            <CompactInput value={styles.colors?.foreground || "#0a0a0a"} onChange={(e) => updateColor("foreground", e.target.value)} className="flex-1" />
          </StyleRow>
          <StyleRow label="Muted">
            <ColorSwatch value={styles.colors?.muted || "#f5f5f5"} onChange={(v) => updateColor("muted", v)} />
            <CompactInput value={styles.colors?.muted || "#f5f5f5"} onChange={(e) => updateColor("muted", e.target.value)} className="flex-1" />
          </StyleRow>
        </CollapsibleSection>

        <div className="border-t border-border/30 my-1" />

        {/* ── Fonts ── */}
        <CollapsibleSection title="Fonts" defaultOpen={true}>
          <StyleRow label="Heading">
            <FontPicker value={styles.fonts?.heading || "Inter"} onChange={(v) => updateFont("heading", v)} />
          </StyleRow>
          <StyleRow label="Body">
            <FontPicker value={styles.fonts?.body || "Inter"} onChange={(v) => updateFont("body", v)} />
          </StyleRow>
          <StyleRow label="Accent">
            <FontPicker value={styles.fonts?.accent || ""} onChange={(v) => updateFont("accent", v)} />
          </StyleRow>
        </CollapsibleSection>

        <div className="border-t border-border/30 my-1" />

        {/* ── Spacing ── */}
        <CollapsibleSection title="Spacing" defaultOpen={false}>
          <StyleRow label="Section">
            <CompactInput value={styles.spacing?.sectionPadding || "80px"} onChange={(e) => updateSpacing("sectionPadding", e.target.value)} placeholder="80px" />
          </StyleRow>
          <StyleRow label="Max Width">
            <CompactInput value={styles.spacing?.maxWidth || "1280px"} onChange={(e) => updateSpacing("maxWidth", e.target.value)} placeholder="1280px" />
          </StyleRow>
        </CollapsibleSection>

        {/* ── DESIGN TOKENS SECTIONS ── */}
        <div className="border-t border-border/30 my-1" />
        <div className="px-1 py-1">
          <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Design Tokens</span>
        </div>

        <TokenSection category="color" label="Color" icon={Paintbrush} tokens={designTokens} onAdd={addDesignToken} onUpdate={updateDesignToken} onRemove={removeDesignToken} />
        <TokenSection category="spacing" label="Spacing" icon={Space} tokens={designTokens} onAdd={addDesignToken} onUpdate={updateDesignToken} onRemove={removeDesignToken} />
        <TokenSection category="typography" label="Typography" icon={Type} tokens={designTokens} onAdd={addDesignToken} onUpdate={updateDesignToken} onRemove={removeDesignToken} />
        <TokenSection category="radius" label="Radius" icon={Square} tokens={designTokens} onAdd={addDesignToken} onUpdate={updateDesignToken} onRemove={removeDesignToken} />
        <TokenSection category="shadow" label="Shadow" icon={Layers} tokens={designTokens} onAdd={addDesignToken} onUpdate={updateDesignToken} onRemove={removeDesignToken} />
      </div>
    </ScrollArea>
  )
}
