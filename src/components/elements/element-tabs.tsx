"use client"

import { useState } from "react"
import type { EditorNode } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import { SquareKanban } from "lucide-react"

interface TabItem {
  id: string
  label: string
  content: string
}

interface ElementTabsProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

type TabStyle = "underline" | "pill" | "boxed" | "line" | "minimal"

export function ElementTabs({ node, isEditor }: ElementTabsProps) {
  const items = (node.props.tabItems as TabItem[]) || []
  const [activeId, setActiveId] = useState<string>(items[0]?.id || "")
  const tabStyle = ((node.props.tabStyle as string) || "underline") as TabStyle

  const s = node.styles
  const wrapperStyle: React.CSSProperties = {
    width: s.width || "100%",
    maxWidth: s.maxWidth,
    paddingTop: s.paddingTop,
    paddingRight: s.paddingRight,
    paddingBottom: s.paddingBottom,
    paddingLeft: s.paddingLeft,
    marginTop: s.marginTop,
    marginBottom: s.marginBottom,
    fontFamily: "var(--gs-font-body, inherit)",
    opacity: s.opacity,
    boxShadow: s.boxShadow,
    transform: s.transform,
    filter: s.filter,
    zIndex: s.zIndex,
  }

  if (isEditor && items.length === 0) {
    return (
      <div style={wrapperStyle} className={cn("w-full", node.className)} data-node-id={node.id}>
        <div className="border-2 border-dashed border-muted-foreground/20 rounded-lg p-6 text-center">
          <SquareKanban className="h-8 w-8 mx-auto text-muted-foreground/40 mb-2" />
          <p className="text-sm text-muted-foreground">Tabs</p>
          <p className="text-xs text-muted-foreground/60 mt-1">Add tabs in the props panel</p>
        </div>
      </div>
    )
  }

  const activeTab = items.find((t) => t.id === activeId) || items[0]

  return (
    <div style={wrapperStyle} className={cn("w-full", node.className)} data-node-id={node.id}>
      {/* Tab headers */}
      <TabHeaders
        items={items}
        activeId={activeId}
        onSelect={setActiveId}
        tabStyle={tabStyle}
      />

      {/* Tab content */}
      {activeTab && (
        <div
          className="py-4 text-sm leading-relaxed"
          style={{
            color: "color-mix(in srgb, var(--foreground, #0a0a0a) 75%, transparent)",
          }}
        >
          {activeTab.content}
        </div>
      )}
    </div>
  )
}

// ── Tab Header Styles ──

function TabHeaders({
  items,
  activeId,
  onSelect,
  tabStyle,
}: {
  items: TabItem[]
  activeId: string
  onSelect: (id: string) => void
  tabStyle: TabStyle
}) {
  switch (tabStyle) {
    case "pill":
      return (
        <div
          className="flex gap-1 p-1 rounded-xl"
          style={{ backgroundColor: "color-mix(in srgb, var(--muted, #f5f5f5) 80%, transparent)" }}
        >
          {items.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onSelect(tab.id)}
              className="px-4 py-2 text-sm font-medium rounded-lg transition-all"
              style={{
                backgroundColor: tab.id === activeId
                  ? "var(--background, #ffffff)"
                  : "transparent",
                color: tab.id === activeId
                  ? "var(--foreground, #0a0a0a)"
                  : "color-mix(in srgb, var(--foreground, #0a0a0a) 50%, transparent)",
                boxShadow: tab.id === activeId
                  ? "0 1px 3px rgba(0,0,0,0.08)"
                  : "none",
                fontFamily: "var(--gs-font-heading, inherit)",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )

    case "boxed":
      return (
        <div
          className="flex"
          style={{ borderBottom: "1px solid var(--muted, #e5e5e5)" }}
        >
          {items.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onSelect(tab.id)}
              className="px-4 py-2.5 text-sm font-medium transition-colors -mb-px"
              style={{
                border: "1px solid",
                borderColor: tab.id === activeId
                  ? "var(--muted, #e5e5e5)"
                  : "transparent",
                borderBottomColor: tab.id === activeId
                  ? "var(--background, #ffffff)"
                  : "transparent",
                backgroundColor: tab.id === activeId
                  ? "var(--background, #ffffff)"
                  : "transparent",
                color: tab.id === activeId
                  ? "var(--foreground, #0a0a0a)"
                  : "color-mix(in srgb, var(--foreground, #0a0a0a) 50%, transparent)",
                borderRadius: tab.id === activeId
                  ? "6px 6px 0 0"
                  : "0",
                fontFamily: "var(--gs-font-heading, inherit)",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )

    case "line":
      return (
        <div
          className="flex gap-0"
          style={{ borderTop: "2px solid var(--muted, #e5e5e5)" }}
        >
          {items.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onSelect(tab.id)}
              className="px-4 py-2.5 text-sm font-medium transition-colors border-t-2 -mt-[2px]"
              style={{
                borderColor: tab.id === activeId
                  ? "var(--primary, #0a0a0a)"
                  : "transparent",
                color: tab.id === activeId
                  ? "var(--foreground, #0a0a0a)"
                  : "color-mix(in srgb, var(--foreground, #0a0a0a) 50%, transparent)",
                fontFamily: "var(--gs-font-heading, inherit)",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )

    case "minimal":
      return (
        <div className="flex gap-4">
          {items.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onSelect(tab.id)}
              className="px-1 py-2.5 text-sm transition-colors"
              style={{
                fontWeight: tab.id === activeId ? 600 : 400,
                color: tab.id === activeId
                  ? "var(--foreground, #0a0a0a)"
                  : "color-mix(in srgb, var(--foreground, #0a0a0a) 40%, transparent)",
                fontFamily: "var(--gs-font-heading, inherit)",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )

    // underline (default)
    default:
      return (
        <div
          className="flex gap-0 border-b"
          style={{ borderColor: "var(--muted, #e5e5e5)" }}
        >
          {items.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onSelect(tab.id)}
              className="px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px"
              style={{
                borderColor: tab.id === activeId
                  ? "var(--primary, #0a0a0a)"
                  : "transparent",
                color: tab.id === activeId
                  ? "var(--foreground, #0a0a0a)"
                  : "color-mix(in srgb, var(--foreground, #0a0a0a) 50%, transparent)",
                fontFamily: "var(--gs-font-heading, inherit)",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )
  }
}
