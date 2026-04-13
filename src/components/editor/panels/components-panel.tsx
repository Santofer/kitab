"use client"

import { useState, useCallback, useRef, useMemo } from "react"
import { useEditorStore } from "@/stores/editor-store"
import {
  COMPONENT_LIBRARY,
  COMPONENT_CATEGORIES,
  buildComponentNodes,
  type ComponentCategory,
} from "@/lib/component-library"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { Search, X, Trash2, Component, Unlink } from "lucide-react"
import type { EditorNode, PageDocument } from "@/types/editor-nodes"

// ---- Inline SVG wireframe previews ----

const WIREFRAMES: Record<string, React.ReactNode> = {
  "comp-navbar": (
    <svg viewBox="0 0 200 40" className="w-full h-full">
      <rect x="10" y="14" width="30" height="12" rx="2" fill="currentColor" opacity="0.6" />
      <rect x="60" y="17" width="16" height="6" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="80" y="17" width="16" height="6" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="100" y="17" width="16" height="6" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="155" y="13" width="35" height="14" rx="4" fill="currentColor" opacity="0.5" />
    </svg>
  ),
  "comp-navbar-centered": (
    <svg viewBox="0 0 200 40" className="w-full h-full">
      <rect x="20" y="17" width="16" height="6" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="40" y="17" width="16" height="6" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="82" y="13" width="36" height="14" rx="2" fill="currentColor" opacity="0.5" />
      <rect x="144" y="17" width="16" height="6" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="164" y="17" width="16" height="6" rx="1" fill="currentColor" opacity="0.2" />
    </svg>
  ),
  "comp-navbar-cta": (
    <svg viewBox="0 0 200 40" className="w-full h-full">
      <rect x="10" y="14" width="28" height="12" rx="2" fill="currentColor" opacity="0.5" />
      <rect x="46" y="17" width="14" height="6" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="64" y="17" width="14" height="6" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="82" y="17" width="14" height="6" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="100" y="17" width="14" height="6" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="130" y="13" width="28" height="14" rx="4" fill="currentColor" opacity="0.15" />
      <rect x="162" y="13" width="28" height="14" rx="4" fill="currentColor" opacity="0.5" />
    </svg>
  ),
  "comp-mega-menu": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      {/* Navbar bar */}
      <rect x="10" y="4" width="25" height="10" rx="2" fill="currentColor" opacity="0.5" />
      <rect x="55" y="7" width="18" height="5" rx="1" fill="currentColor" opacity="0.3" />
      <rect x="77" y="7" width="18" height="5" rx="1" fill="currentColor" opacity="0.3" />
      <rect x="99" y="7" width="14" height="5" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="160" y="4" width="30" height="10" rx="3" fill="currentColor" opacity="0.4" />
      {/* Dropdown panel */}
      <rect x="45" y="16" width="70" height="32" rx="3" fill="currentColor" opacity="0.08" />
      <rect x="50" y="20" width="8" height="8" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="61" y="21" width="25" height="3" rx="1" fill="currentColor" opacity="0.25" />
      <rect x="61" y="26" width="35" height="2" rx="1" fill="currentColor" opacity="0.1" />
      <rect x="50" y="32" width="8" height="8" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="61" y="33" width="25" height="3" rx="1" fill="currentColor" opacity="0.25" />
      <rect x="61" y="38" width="35" height="2" rx="1" fill="currentColor" opacity="0.1" />
    </svg>
  ),
  "comp-navbar-dark": (
    <svg viewBox="0 0 200 40" className="w-full h-full">
      <rect x="0" y="0" width="200" height="40" fill="currentColor" opacity="0.08" />
      <rect x="10" y="14" width="30" height="12" rx="2" fill="currentColor" opacity="0.5" />
      <rect x="60" y="17" width="16" height="6" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="80" y="17" width="16" height="6" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="100" y="17" width="16" height="6" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="155" y="13" width="35" height="14" rx="4" fill="currentColor" opacity="0.4" />
    </svg>
  ),
  "comp-logo-ticker": (
    <svg viewBox="0 0 200 40" className="w-full h-full">
      <rect x="10" y="6" width="180" height="6" rx="1" fill="currentColor" opacity="0.15" />
      {[20, 55, 90, 125, 160].map((x) => (
        <rect key={x} x={x} y="18" width="24" height="16" rx="2" fill="currentColor" opacity="0.2" />
      ))}
    </svg>
  ),
  "comp-stats-bar": (
    <svg viewBox="0 0 200 40" className="w-full h-full">
      {[20, 65, 110, 155].map((x) => (
        <g key={x}>
          <rect x={x} y="8" width="25" height="10" rx="1" fill="currentColor" opacity="0.5" />
          <rect x={x} y="22" width="20" height="6" rx="1" fill="currentColor" opacity="0.2" />
        </g>
      ))}
    </svg>
  ),
  "comp-feature-cards": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="20" y="4" width="60" height="8" rx="1" fill="currentColor" opacity="0.3" />
      {[10, 72, 134].map((x) => (
        <rect key={x} x={x} y="16" width="56" height="30" rx="3" fill="currentColor" opacity="0.15" />
      ))}
    </svg>
  ),
  "comp-testimonial": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="30" y="4" width="140" height="30" rx="4" fill="currentColor" opacity="0.1" />
      <rect x="50" y="10" width="100" height="4" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="60" y="17" width="80" height="4" rx="1" fill="currentColor" opacity="0.15" />
      <circle cx="85" cy="40" r="5" fill="currentColor" opacity="0.25" />
      <rect x="93" y="38" width="30" height="4" rx="1" fill="currentColor" opacity="0.2" />
    </svg>
  ),
  "comp-cta-banner": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="0" y="0" width="200" height="50" fill="currentColor" opacity="0.08" />
      <rect x="50" y="10" width="100" height="10" rx="2" fill="currentColor" opacity="0.4" />
      <rect x="60" y="24" width="80" height="6" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="70" y="36" width="28" height="10" rx="3" fill="currentColor" opacity="0.4" />
      <rect x="102" y="36" width="28" height="10" rx="3" fill="currentColor" opacity="0.15" />
    </svg>
  ),
  "comp-image-text": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="10" y="10" width="70" height="8" rx="1" fill="currentColor" opacity="0.3" />
      <rect x="10" y="22" width="60" height="4" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="10" y="28" width="55" height="4" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="10" y="38" width="30" height="8" rx="3" fill="currentColor" opacity="0.3" />
      <rect x="105" y="5" width="85" height="40" rx="4" fill="currentColor" opacity="0.12" />
    </svg>
  ),
  "comp-gallery": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="50" y="2" width="100" height="8" rx="1" fill="currentColor" opacity="0.3" />
      {[10, 72, 134].map((x, i) =>
        [14, 32].map((y) => (
          <rect key={`${i}-${y}`} x={x} y={y} width="56" height="15" rx="2" fill="currentColor" opacity="0.12" />
        ))
      )}
    </svg>
  ),
  "comp-footer": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="0" y="0" width="200" height="50" fill="currentColor" opacity="0.06" />
      {[10, 55, 100, 145].map((x) => (
        <g key={x}>
          <rect x={x} y="6" width="30" height="6" rx="1" fill="currentColor" opacity="0.3" />
          {[16, 22, 28].map((y) => (
            <rect key={y} x={x} y={y} width="25" height="4" rx="1" fill="currentColor" opacity="0.12" />
          ))}
        </g>
      ))}
      <rect x="10" y="40" width="180" height="1" fill="currentColor" opacity="0.1" />
      <rect x="10" y="44" width="60" height="4" rx="1" fill="currentColor" opacity="0.1" />
    </svg>
  ),
  "comp-newsletter": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="0" y="0" width="200" height="50" fill="currentColor" opacity="0.06" />
      <rect x="90" y="4" width="20" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
      <line x1="90" y1="4" x2="100" y2="12" stroke="currentColor" strokeWidth="1" opacity="0.3" />
      <line x1="110" y1="4" x2="100" y2="12" stroke="currentColor" strokeWidth="1" opacity="0.3" />
      <rect x="55" y="22" width="90" height="8" rx="1" fill="currentColor" opacity="0.4" />
      <rect x="45" y="33" width="110" height="4" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="40" y="41" width="85" height="8" rx="3" fill="currentColor" opacity="0.1" />
      <rect x="128" y="41" width="32" height="8" rx="3" fill="currentColor" opacity="0.4" />
    </svg>
  ),
  "comp-comparison-table": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      {[0, 1, 2].map((col) => (
        <g key={col}>
          <rect x={10 + col * 63} y="4" width="55" height="8" rx="1" fill="currentColor" opacity={col === 0 ? 0.1 : 0.3} />
          {[16, 24, 32, 40].map((y) => (
            <rect key={y} x={10 + col * 63} y={y} width="55" height="5" rx="1" fill="currentColor" opacity="0.1" />
          ))}
        </g>
      ))}
    </svg>
  ),
  "comp-timeline": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <line x1="100" y1="4" x2="100" y2="46" stroke="currentColor" strokeWidth="1" opacity="0.2" />
      {[10, 24, 38].map((y, i) => (
        <g key={y}>
          <circle cx="100" cy={y + 2} r="3" fill="currentColor" opacity="0.4" />
          <rect x={i % 2 === 0 ? 110 : 40} y={y} width="50" height="8" rx="2" fill="currentColor" opacity="0.12" />
        </g>
      ))}
    </svg>
  ),
  "comp-accordion-faq": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="50" y="2" width="100" height="7" rx="1" fill="currentColor" opacity="0.3" />
      {[14, 26, 38].map((y) => (
        <g key={y}>
          <rect x="20" y={y} width="160" height="9" rx="2" fill="currentColor" opacity="0.08" />
          <rect x="26" y={y + 2.5} width="80" height="4" rx="1" fill="currentColor" opacity="0.2" />
          <rect x="166" y={y + 2} width="8" height="5" rx="1" fill="currentColor" opacity="0.15" />
        </g>
      ))}
    </svg>
  ),
  "comp-number-stats": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      {[20, 75, 130].map((x) => (
        <g key={x}>
          <rect x={x} y="10" width="40" height="14" rx="1" fill="currentColor" opacity="0.4" />
          <rect x={x + 5} y="28" width="30" height="5" rx="1" fill="currentColor" opacity="0.15" />
        </g>
      ))}
    </svg>
  ),
  "comp-text-video-split": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="10" y="8" width="70" height="8" rx="1" fill="currentColor" opacity="0.3" />
      <rect x="10" y="20" width="60" height="4" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="10" y="26" width="55" height="4" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="10" y="36" width="30" height="8" rx="3" fill="currentColor" opacity="0.3" />
      <rect x="105" y="5" width="85" height="40" rx="4" fill="currentColor" opacity="0.1" />
      <polygon points="140,20 140,35 155,27.5" fill="currentColor" opacity="0.2" />
    </svg>
  ),
  "comp-logo-grid": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="55" y="3" width="90" height="7" rx="1" fill="currentColor" opacity="0.25" />
      {[20, 60, 100, 140].map((x) => (
        <g key={x}>
          <rect x={x} y="16" width="32" height="12" rx="2" fill="currentColor" opacity="0.12" />
          <rect x={x} y="32" width="32" height="12" rx="2" fill="currentColor" opacity="0.12" />
        </g>
      ))}
    </svg>
  ),
  "comp-cta-stats": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="0" y="0" width="200" height="50" fill="currentColor" opacity="0.06" />
      <rect x="50" y="6" width="100" height="9" rx="2" fill="currentColor" opacity="0.4" />
      <rect x="60" y="18" width="80" height="5" rx="1" fill="currentColor" opacity="0.15" />
      {[30, 75, 120].map((x) => (
        <g key={x}>
          <rect x={x} y="28" width="35" height="8" rx="1" fill="currentColor" opacity="0.3" />
          <rect x={x + 5} y="38" width="25" height="4" rx="1" fill="currentColor" opacity="0.12" />
        </g>
      ))}
    </svg>
  ),
  "comp-cta-download": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="50" y="6" width="100" height="9" rx="2" fill="currentColor" opacity="0.4" />
      <rect x="55" y="18" width="90" height="5" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="50" y="30" width="45" height="14" rx="4" fill="currentColor" opacity="0.3" />
      <rect x="100" y="30" width="45" height="14" rx="4" fill="currentColor" opacity="0.3" />
    </svg>
  ),
  "comp-testimonial-large": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="15" y="4" width="20" height="14" rx="2" fill="currentColor" opacity="0.15" />
      <rect x="30" y="20" width="140" height="5" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="40" y="28" width="120" height="5" rx="1" fill="currentColor" opacity="0.15" />
      <circle cx="90" cy="42" r="4" fill="currentColor" opacity="0.25" />
      <rect x="97" y="40" width="30" height="4" rx="1" fill="currentColor" opacity="0.2" />
    </svg>
  ),
  "comp-rating-display": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="60" y="8" width="80" height="10" rx="1" fill="currentColor" opacity="0.35" />
      {[65, 80, 95, 110, 125].map((x) => (
        <polygon key={x} points={`${x},26 ${x + 3},32 ${x + 8},32 ${x + 4},36 ${x + 5},42 ${x},38 ${x - 5},42 ${x - 4},36 ${x - 8},32 ${x - 3},32`} fill="currentColor" opacity="0.3" />
      ))}
    </svg>
  ),
  "comp-bento-grid": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="10" y="4" width="86" height="20" rx="3" fill="currentColor" opacity="0.12" />
      <rect x="100" y="4" width="42" height="20" rx="3" fill="currentColor" opacity="0.12" />
      <rect x="146" y="4" width="44" height="42" rx="3" fill="currentColor" opacity="0.12" />
      <rect x="10" y="28" width="42" height="18" rx="3" fill="currentColor" opacity="0.12" />
      <rect x="56" y="28" width="86" height="18" rx="3" fill="currentColor" opacity="0.12" />
    </svg>
  ),
  "comp-banner-bar": (
    <svg viewBox="0 0 200 30" className="w-full h-full">
      <rect x="0" y="0" width="200" height="30" fill="currentColor" opacity="0.08" />
      <rect x="40" y="10" width="90" height="5" rx="1" fill="currentColor" opacity="0.3" />
      <rect x="135" y="9" width="30" height="12" rx="4" fill="currentColor" opacity="0.4" />
    </svg>
  ),
  "comp-hero-image-banner": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="0" y="0" width="200" height="50" fill="currentColor" opacity="0.08" />
      <rect x="40" y="8" width="120" height="10" rx="2" fill="currentColor" opacity="0.35" />
      <rect x="55" y="22" width="90" height="5" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="75" y="34" width="50" height="10" rx="4" fill="currentColor" opacity="0.4" />
    </svg>
  ),
  "comp-fullscreen-video": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="0" y="0" width="200" height="50" rx="2" fill="currentColor" opacity="0.1" />
      <polygon points="90,18 90,32 108,25" fill="currentColor" opacity="0.35" />
    </svg>
  ),
  "comp-fullscreen-image": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="0" y="0" width="200" height="50" rx="2" fill="currentColor" opacity="0.12" />
      <rect x="60" y="40" width="80" height="4" rx="1" fill="currentColor" opacity="0.2" />
    </svg>
  ),
  "comp-single-blog": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="50" y="4" width="100" height="8" rx="1" fill="currentColor" opacity="0.35" />
      <rect x="40" y="16" width="120" height="30" rx="3" fill="currentColor" opacity="0.12" />
      <rect x="48" y="20" width="50" height="12" rx="2" fill="currentColor" opacity="0.15" />
      <rect x="48" y="35" width="70" height="4" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="48" y="41" width="40" height="3" rx="1" fill="currentColor" opacity="0.12" />
    </svg>
  ),
  "comp-single-portfolio": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="50" y="4" width="100" height="8" rx="1" fill="currentColor" opacity="0.35" />
      <rect x="30" y="16" width="140" height="30" rx="3" fill="currentColor" opacity="0.12" />
      <rect x="36" y="20" width="60" height="22" rx="2" fill="currentColor" opacity="0.15" />
      <rect x="102" y="22" width="50" height="5" rx="1" fill="currentColor" opacity="0.25" />
      <rect x="102" y="30" width="60" height="3" rx="1" fill="currentColor" opacity="0.12" />
    </svg>
  ),
}

// ---- Component count per category ----

function getCategoryCounts(): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const c of COMPONENT_LIBRARY) {
    counts[c.category] = (counts[c.category] || 0) + 1
  }
  return counts
}

export function ComponentsPanel() {
  const { pushHistory, applyTemplate, insertComponentInstance, deleteComponent } = useEditorStore()
  const savedComponents = useEditorStore((s) => s.savedComponents)
  const [activeCategory, setActiveCategory] = useState<ComponentCategory | "all">("all")
  const [activeTab, setActiveTab] = useState<"library" | "saved">("library")
  const [searchQuery, setSearchQuery] = useState("")
  const searchInputRef = useRef<HTMLInputElement>(null)

  const categoryCounts = useMemo(getCategoryCounts, [])

  const filtered = useMemo(() => {
    let list = COMPONENT_LIBRARY

    // Category filter
    if (activeCategory !== "all") {
      list = list.filter((c) => c.category === activeCategory)
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q)
      )
    }

    return list
  }, [activeCategory, searchQuery])

  const handleInsert = useCallback(
    (componentId: string) => {
      const component = COMPONENT_LIBRARY.find((c) => c.id === componentId)
      if (!component) return

      const { nodes: newNodes, rootNodeIds: newRootIds } = buildComponentNodes(component)

      pushHistory()

      const store = useEditorStore.getState()
      const mergedNodes: Record<string, EditorNode> = { ...store.nodes, ...newNodes }
      const mergedRootIds = [...store.rootNodeIds, ...newRootIds]

      const doc: PageDocument = {
        version: 2,
        rootNodeIds: mergedRootIds,
        nodes: mergedNodes,
      }
      applyTemplate(doc)
    },
    [pushHistory, applyTemplate]
  )

  return (
    <div className="flex h-full flex-col">
      {/* Top tabs: Library / Saved */}
      <div className="border-b border-border/30 p-2 space-y-2">
        <div className="flex gap-1">
          <button
            onClick={() => setActiveTab("library")}
            className={cn(
              "px-3 py-1.5 rounded-md text-[11px] font-medium transition-colors",
              activeTab === "library"
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            )}
          >
            Library
            <span className="ml-1 text-[9px] opacity-60">{COMPONENT_LIBRARY.length}</span>
          </button>
          <button
            onClick={() => setActiveTab("saved")}
            className={cn(
              "px-3 py-1.5 rounded-md text-[11px] font-medium transition-colors",
              activeTab === "saved"
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            )}
          >
            Saved
            {savedComponents.length > 0 && (
              <span className="ml-1 text-[9px] opacity-60">{savedComponents.length}</span>
            )}
          </button>
        </div>

        {/* Search + Category pills — only in library tab */}
        {activeTab === "library" && (
          <>
            {/* Search input */}
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground/50" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search components..."
                className="w-full h-7 pl-7 pr-7 rounded-md border border-border/40 bg-background text-[11px] placeholder:text-muted-foreground/40 focus:border-primary/50 focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => { setSearchQuery(""); searchInputRef.current?.focus() }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground/50 hover:text-foreground"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {/* Category pills with counts */}
            <div className="flex flex-wrap gap-1">
              {COMPONENT_CATEGORIES.map((cat) => {
                const count = cat.key === "all" ? COMPONENT_LIBRARY.length : (categoryCounts[cat.key] || 0)
                return (
                  <button
                    key={cat.key}
                    onClick={() => setActiveCategory(cat.key)}
                    className={cn(
                      "px-2 py-0.5 rounded-md text-[10px] font-medium transition-colors inline-flex items-center gap-1",
                      activeCategory === cat.key
                        ? "bg-foreground text-background"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    )}
                  >
                    {cat.label}
                    <span className={cn(
                      "text-[8px]",
                      activeCategory === cat.key ? "opacity-60" : "opacity-40"
                    )}>
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>
          </>
        )}
      </div>

      {activeTab === "library" ? (
        /* Component grid */
        <ScrollArea className="flex-1">
          <div className="p-3 grid grid-cols-1 gap-2">
            {filtered.length === 0 ? (
              <div className="py-8 text-center text-[11px] text-muted-foreground/60">
                No components match &ldquo;{searchQuery}&rdquo;
              </div>
            ) : (
              filtered.map((component) => (
                <button
                  key={component.id}
                  onClick={() => handleInsert(component.id)}
                  className={cn(
                    "group flex flex-col rounded-lg border border-border/40 bg-card/50 overflow-hidden transition-all",
                    "hover:border-border hover:bg-card hover:shadow-sm",
                    "active:scale-[0.98]"
                  )}
                >
                  {/* Wireframe preview */}
                  <div className="h-14 px-2 pt-2 text-muted-foreground/60 group-hover:text-muted-foreground/80 transition-colors">
                    {WIREFRAMES[component.id] || (
                      <div className="h-full flex items-center justify-center">
                        <svg viewBox="0 0 200 50" className="w-full h-full">
                          <rect x="10" y="5" width="180" height="40" rx="4" fill="currentColor" opacity="0.06" />
                          <rect x="30" y="15" width="60" height="6" rx="1" fill="currentColor" opacity="0.15" />
                          <rect x="30" y="25" width="80" height="4" rx="1" fill="currentColor" opacity="0.1" />
                          <rect x="30" y="33" width="40" height="8" rx="3" fill="currentColor" opacity="0.2" />
                        </svg>
                      </div>
                    )}
                  </div>
                  {/* Name + description + category badge */}
                  <div className="px-3 pb-2.5 pt-1 text-left">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-medium text-foreground/90">
                        {component.name}
                      </span>
                      <span className="text-[8px] px-1.5 py-0.5 rounded bg-muted/50 text-muted-foreground/60 capitalize">
                        {component.category}
                      </span>
                    </div>
                    <div className="text-[9px] text-muted-foreground mt-0.5">
                      {component.description}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </ScrollArea>
      ) : (
        /* Saved components */
        <ScrollArea className="flex-1">
          <div className="p-3 space-y-2">
            {savedComponents.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <Component className="h-8 w-8 mx-auto text-muted-foreground/30" />
                <div className="text-[11px] text-muted-foreground/60">
                  No saved components yet
                </div>
                <div className="text-[9px] text-muted-foreground/40 max-w-[180px] mx-auto">
                  Save your own components by right-clicking an element and selecting &ldquo;Save as Component&rdquo;
                </div>
              </div>
            ) : (
              savedComponents.map((comp) => (
                <div
                  key={comp.id}
                  className={cn(
                    "group flex items-center gap-2.5 rounded-lg border border-border/40 bg-card/50 px-3 py-2.5 transition-all",
                    "hover:border-border hover:bg-card hover:shadow-sm"
                  )}
                >
                  {/* Icon */}
                  <div className="flex-shrink-0 h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center">
                    <Component className="h-4 w-4 text-primary/70" />
                  </div>
                  {/* Info + insert button */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-medium text-foreground/90 truncate">
                        {comp.name}
                      </span>
                      {comp.category && (
                        <span className="text-[8px] px-1.5 py-0.5 rounded bg-muted/50 text-muted-foreground/60 capitalize flex-shrink-0">
                          {comp.category}
                        </span>
                      )}
                    </div>
                    {comp.description && (
                      <div className="text-[9px] text-muted-foreground/60 mt-0.5 truncate">
                        {comp.description}
                      </div>
                    )}
                    <div className="text-[8px] text-muted-foreground/40 mt-0.5">
                      {Object.keys(comp.nodes).length} node{Object.keys(comp.nodes).length !== 1 ? "s" : ""}
                    </div>
                  </div>
                  {/* Actions */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => insertComponentInstance(comp.id, null)}
                      className="px-2 py-1 rounded text-[10px] font-medium bg-foreground text-background hover:bg-foreground/90 transition-colors"
                    >
                      Insert
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete component "${comp.name}"?`)) {
                          deleteComponent(comp.id)
                        }
                      }}
                      className="p-1 rounded text-muted-foreground/50 hover:text-destructive hover:bg-destructive/10 transition-colors"
                      title="Delete component"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      )}
    </div>
  )
}
