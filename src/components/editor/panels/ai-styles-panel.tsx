"use client"

import { useState, useCallback, useMemo } from "react"
import { useEditorStore } from "@/stores/editor-store"
import { Sparkles, Wand2, Check, ChevronDown, ChevronUp, Loader2, Paintbrush, Type, ArrowUpDown, Sun, Layout } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

interface StyleChange {
  nodeId: string
  property: string
  value: string
}

interface Suggestion {
  category: "color" | "typography" | "spacing" | "contrast" | "layout"
  title: string
  description: string
  changes: StyleChange[]
  impact: "high" | "medium" | "low"
}

const CATEGORY_ICONS: Record<string, typeof Paintbrush> = {
  color: Paintbrush,
  typography: Type,
  spacing: ArrowUpDown,
  contrast: Sun,
  layout: Layout,
}

const IMPACT_COLORS: Record<string, string> = {
  high: "bg-red-500/15 text-red-400 border-red-500/20",
  medium: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  low: "bg-blue-500/15 text-blue-400 border-blue-500/20",
}

export function AIStylesPanel() {
  const nodes = useEditorStore((s) => s.nodes)
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null)
  const [appliedSet, setAppliedSet] = useState<Set<number>>(new Set())

  // Collect page analysis from current editor state
  const pageAnalysis = useMemo(() => {
    const nodeList = Object.values(nodes)
    const colors = new Set<string>()
    const fontSizes = new Set<string>()
    const fontFamilies = new Set<string>()
    const spacingValues = new Set<string>()
    const nodeTypes: Record<string, number> = {}

    for (const node of nodeList) {
      // Count node types
      nodeTypes[node.type] = (nodeTypes[node.type] || 0) + 1

      const s = node.styles
      if (s.color) colors.add(String(s.color))
      if (s.backgroundColor) colors.add(String(s.backgroundColor))
      if (s.fontSize) fontSizes.add(String(s.fontSize))
      if (s.fontFamily) fontFamilies.add(String(s.fontFamily))
      if (s.padding) spacingValues.add(String(s.padding))
      if (s.gap) spacingValues.add(String(s.gap))
      if (s.marginTop) spacingValues.add(String(s.marginTop))
      if (s.marginBottom) spacingValues.add(String(s.marginBottom))
    }

    return {
      totalNodes: nodeList.length,
      nodeTypes,
      colors: [...colors],
      fontSizes: [...fontSizes],
      fontFamilies: [...fontFamilies],
      spacingValues: [...spacingValues],
      nodes: nodeList.map((n) => ({
        id: n.id,
        type: n.type,
        label: n.label,
        styles: {
          color: n.styles.color,
          backgroundColor: n.styles.backgroundColor,
          fontSize: n.styles.fontSize,
          fontFamily: n.styles.fontFamily,
          fontWeight: n.styles.fontWeight,
          lineHeight: n.styles.lineHeight,
          letterSpacing: n.styles.letterSpacing,
          padding: n.styles.padding,
          gap: n.styles.gap,
          borderRadius: n.styles.borderRadius,
          opacity: n.styles.opacity,
        },
      })),
    }
  }, [nodes])

  const handleAnalyze = useCallback(async () => {
    setLoading(true)
    setError(null)
    setSuggestions([])
    setAppliedSet(new Set())
    setExpandedIdx(null)

    try {
      const res = await fetch("/api/ai/style-suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pageAnalysis }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || `Request failed (${res.status})`)
      }

      const data = await res.json()
      const items = Array.isArray(data.suggestions) ? data.suggestions : []
      setSuggestions(items)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze page")
    } finally {
      setLoading(false)
    }
  }, [pageAnalysis])

  const handleApply = useCallback((idx: number, suggestion: Suggestion) => {
    if (!suggestion.changes || suggestion.changes.length === 0) return

    const store = useEditorStore.getState()
    store.pushHistory()

    // Batch-apply all style changes
    useEditorStore.setState((state) => {
      for (const change of suggestion.changes) {
        const node = state.nodes[change.nodeId]
        if (node) {
          // Convert CSS property to camelCase for NodeStyles
          const camelProp = change.property.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
          ;(node.styles as Record<string, unknown>)[camelProp] = change.value
        }
      }
      state.saveStatus = "unsaved"
    })

    setAppliedSet((prev) => new Set([...prev, idx]))
  }, [])

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border/40">
        <Sparkles className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium">AI Style Suggestions</span>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {/* Analyze Button */}
          <button
            onClick={handleAnalyze}
            disabled={loading}
            className={cn(
              "w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all",
              loading
                ? "bg-muted text-muted-foreground cursor-wait"
                : "bg-primary text-primary-foreground hover:bg-primary/90"
            )}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing design...
              </>
            ) : (
              <>
                <Wand2 className="h-4 w-4" />
                Analyze Page Design
              </>
            )}
          </button>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-md bg-muted/50 px-2 py-1.5">
              <div className="text-xs text-muted-foreground">Elements</div>
              <div className="text-sm font-medium">{pageAnalysis.totalNodes}</div>
            </div>
            <div className="rounded-md bg-muted/50 px-2 py-1.5">
              <div className="text-xs text-muted-foreground">Colors</div>
              <div className="text-sm font-medium">{pageAnalysis.colors.length}</div>
            </div>
            <div className="rounded-md bg-muted/50 px-2 py-1.5">
              <div className="text-xs text-muted-foreground">Fonts</div>
              <div className="text-sm font-medium">{pageAnalysis.fontFamilies.length}</div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400">
              {error}
            </div>
          )}

          {/* Empty state */}
          {!loading && suggestions.length === 0 && !error && (
            <div className="text-center py-8 text-muted-foreground">
              <Sparkles className="h-8 w-8 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Click &quot;Analyze&quot; to get AI-powered design improvement suggestions.</p>
              <p className="text-xs mt-1 opacity-70">Works with Anthropic or OpenAI API keys configured in settings.</p>
            </div>
          )}

          {/* Suggestions List */}
          {suggestions.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs text-muted-foreground font-medium px-1">
                {suggestions.length} suggestion{suggestions.length !== 1 ? "s" : ""}
              </div>
              {suggestions.map((s, i) => {
                const Icon = CATEGORY_ICONS[s.category] || Sparkles
                const isExpanded = expandedIdx === i
                const isApplied = appliedSet.has(i)
                const hasChanges = s.changes && s.changes.length > 0

                return (
                  <div
                    key={i}
                    className={cn(
                      "rounded-lg border transition-all",
                      isApplied
                        ? "border-green-500/30 bg-green-500/5"
                        : "border-border/40 bg-muted/30 hover:border-border/60"
                    )}
                  >
                    {/* Suggestion Header */}
                    <button
                      onClick={() => setExpandedIdx(isExpanded ? null : i)}
                      className="w-full flex items-start gap-2.5 p-3 text-left"
                    >
                      <div className="flex-shrink-0 mt-0.5">
                        <Icon className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium truncate">{s.title}</span>
                          <span className={cn(
                            "text-[10px] px-1.5 py-0.5 rounded-full border font-medium flex-shrink-0",
                            IMPACT_COLORS[s.impact] || IMPACT_COLORS.low
                          )}>
                            {s.impact}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                          {s.description}
                        </p>
                      </div>
                      <div className="flex-shrink-0 mt-0.5">
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                        )}
                      </div>
                    </button>

                    {/* Expanded Details */}
                    {isExpanded && (
                      <div className="px-3 pb-3 space-y-2 border-t border-border/20 pt-2">
                        {hasChanges && (
                          <div className="space-y-1">
                            <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                              Changes ({s.changes.length})
                            </div>
                            {s.changes.map((c, ci) => (
                              <div key={ci} className="flex items-center gap-2 text-xs rounded bg-background/50 px-2 py-1">
                                <span className="text-muted-foreground truncate max-w-[80px]" title={c.nodeId}>
                                  {nodes[c.nodeId]?.label || nodes[c.nodeId]?.type || c.nodeId}
                                </span>
                                <span className="text-muted-foreground/50">→</span>
                                <span className="font-mono text-muted-foreground">{c.property}</span>
                                <span className="text-muted-foreground/50">:</span>
                                <span className="font-mono text-foreground truncate">{c.value}</span>
                                {/* Color preview swatch */}
                                {/^(color|background|border)/.test(c.property) && /^(#|rgb|hsl)/.test(c.value) && (
                                  <span
                                    className="inline-block w-3 h-3 rounded-sm border border-border/40 flex-shrink-0"
                                    style={{ backgroundColor: c.value }}
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Apply button */}
                        {hasChanges && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleApply(i, s)
                            }}
                            disabled={isApplied}
                            className={cn(
                              "w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                              isApplied
                                ? "bg-green-500/15 text-green-400 cursor-default"
                                : "bg-primary text-primary-foreground hover:bg-primary/90"
                            )}
                          >
                            {isApplied ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                Applied
                              </>
                            ) : (
                              <>
                                <Wand2 className="h-3.5 w-3.5" />
                                Apply Changes
                              </>
                            )}
                          </button>
                        )}

                        {!hasChanges && (
                          <p className="text-xs text-muted-foreground italic">
                            Manual improvement — no auto-apply available.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
