"use client"

import { useState } from "react"
import type { EditorNode } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import { ChevronDown, ListCollapse, Plus, Minus } from "lucide-react"

interface AccordionItem {
  id: string
  title: string
  content: string
}

interface ElementAccordionProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

type AccordionStyle = "divider" | "bordered" | "separated" | "flush" | "highlight"

export function ElementAccordion({ node, isEditor }: ElementAccordionProps) {
  const items = (node.props.accordionItems as AccordionItem[]) || []
  const allowMultiple = node.props.accordionMultiple !== false
  const accordionStyle = ((node.props.accordionStyle as string) || "divider") as AccordionStyle
  const [openIds, setOpenIds] = useState<Set<string>>(new Set())

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(allowMultiple ? prev : [])
      if (prev.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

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
          <ListCollapse className="h-8 w-8 mx-auto text-muted-foreground/40 mb-2" />
          <p className="text-sm text-muted-foreground">Accordion</p>
          <p className="text-xs text-muted-foreground/60 mt-1">Add items in the props panel</p>
        </div>
      </div>
    )
  }

  // Choose icon based on style
  const usePlusMinus = accordionStyle === "bordered" || accordionStyle === "separated"

  return (
    <div style={wrapperStyle} className={cn("w-full", node.className)} data-node-id={node.id}>
      {accordionStyle === "divider" && (
        <DividerAccordion items={items} openIds={openIds} toggle={toggle} isEditor={isEditor} />
      )}
      {accordionStyle === "bordered" && (
        <BorderedAccordion items={items} openIds={openIds} toggle={toggle} isEditor={isEditor} usePlusMinus={usePlusMinus} />
      )}
      {accordionStyle === "separated" && (
        <SeparatedAccordion items={items} openIds={openIds} toggle={toggle} isEditor={isEditor} usePlusMinus={usePlusMinus} />
      )}
      {accordionStyle === "flush" && (
        <FlushAccordion items={items} openIds={openIds} toggle={toggle} isEditor={isEditor} />
      )}
      {accordionStyle === "highlight" && (
        <HighlightAccordion items={items} openIds={openIds} toggle={toggle} isEditor={isEditor} />
      )}
    </div>
  )
}

// ── Shared icon component ──

function AccordionIcon({ isOpen, usePlusMinus }: { isOpen: boolean; usePlusMinus?: boolean }) {
  if (usePlusMinus) {
    return isOpen ? (
      <Minus className="h-4 w-4 flex-shrink-0 transition-transform" style={{ color: "color-mix(in srgb, var(--foreground, #0a0a0a) 40%, transparent)" }} />
    ) : (
      <Plus className="h-4 w-4 flex-shrink-0 transition-transform" style={{ color: "color-mix(in srgb, var(--foreground, #0a0a0a) 40%, transparent)" }} />
    )
  }
  return (
    <ChevronDown
      className={cn("h-4 w-4 transition-transform duration-200 flex-shrink-0", isOpen && "rotate-180")}
      style={{ color: "color-mix(in srgb, var(--foreground, #0a0a0a) 40%, transparent)" }}
    />
  )
}

// ── Shared content block ──

function AccordionContent({ isOpen, isEditor, content }: { isOpen: boolean; isEditor: boolean; content: string }) {
  if (!isOpen && !isEditor) return null
  return (
    <div
      className="pb-4 text-sm leading-relaxed"
      style={{
        color: "color-mix(in srgb, var(--foreground, #0a0a0a) 60%, transparent)",
        display: isEditor ? "block" : isOpen ? "block" : "none",
        opacity: isEditor && !isOpen ? 0.5 : 1,
      }}
    >
      {content}
    </div>
  )
}

// ── Divider Style (default) ──

function DividerAccordion({ items, openIds, toggle, isEditor }: { items: AccordionItem[]; openIds: Set<string>; toggle: (id: string) => void; isEditor: boolean }) {
  return (
    <div className="divide-y" style={{ borderColor: "var(--muted, #e5e5e5)" }}>
      {items.map((item) => {
        const isOpen = openIds.has(item.id)
        return (
          <div key={item.id}>
            <button
              onClick={() => !isEditor && toggle(item.id)}
              className="w-full flex items-center justify-between py-4 text-left"
              style={{ color: "var(--foreground, #0a0a0a)" }}
            >
              <span className="font-medium text-base" style={{ fontFamily: "var(--gs-font-heading, inherit)" }}>
                {item.title}
              </span>
              <AccordionIcon isOpen={isOpen} />
            </button>
            <AccordionContent isOpen={isOpen} isEditor={isEditor} content={item.content} />
          </div>
        )
      })}
    </div>
  )
}

// ── Bordered Style ──

function BorderedAccordion({ items, openIds, toggle, isEditor, usePlusMinus }: { items: AccordionItem[]; openIds: Set<string>; toggle: (id: string) => void; isEditor: boolean; usePlusMinus: boolean }) {
  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ border: "1px solid var(--muted, #e5e5e5)" }}
    >
      {items.map((item, i) => {
        const isOpen = openIds.has(item.id)
        return (
          <div
            key={item.id}
            style={{ borderTop: i > 0 ? "1px solid var(--muted, #e5e5e5)" : undefined }}
          >
            <button
              onClick={() => !isEditor && toggle(item.id)}
              className="w-full flex items-center justify-between px-5 py-4 text-left"
              style={{ color: "var(--foreground, #0a0a0a)" }}
            >
              <span className="font-medium text-base" style={{ fontFamily: "var(--gs-font-heading, inherit)" }}>
                {item.title}
              </span>
              <AccordionIcon isOpen={isOpen} usePlusMinus={usePlusMinus} />
            </button>
            {(isOpen || isEditor) && (
              <div
                className="px-5 pb-4 text-sm leading-relaxed"
                style={{
                  color: "color-mix(in srgb, var(--foreground, #0a0a0a) 60%, transparent)",
                  display: isEditor ? "block" : isOpen ? "block" : "none",
                  opacity: isEditor && !isOpen ? 0.5 : 1,
                }}
              >
                {item.content}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── Separated Style ──

function SeparatedAccordion({ items, openIds, toggle, isEditor, usePlusMinus }: { items: AccordionItem[]; openIds: Set<string>; toggle: (id: string) => void; isEditor: boolean; usePlusMinus: boolean }) {
  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isOpen = openIds.has(item.id)
        return (
          <div
            key={item.id}
            className="rounded-xl overflow-hidden"
            style={{
              border: "1px solid var(--muted, #e5e5e5)",
              backgroundColor: isOpen
                ? "color-mix(in srgb, var(--muted, #f5f5f5) 30%, transparent)"
                : "transparent",
            }}
          >
            <button
              onClick={() => !isEditor && toggle(item.id)}
              className="w-full flex items-center justify-between px-5 py-4 text-left"
              style={{ color: "var(--foreground, #0a0a0a)" }}
            >
              <span className="font-medium text-base" style={{ fontFamily: "var(--gs-font-heading, inherit)" }}>
                {item.title}
              </span>
              <AccordionIcon isOpen={isOpen} usePlusMinus={usePlusMinus} />
            </button>
            {(isOpen || isEditor) && (
              <div
                className="px-5 pb-4 text-sm leading-relaxed"
                style={{
                  color: "color-mix(in srgb, var(--foreground, #0a0a0a) 60%, transparent)",
                  display: isEditor ? "block" : isOpen ? "block" : "none",
                  opacity: isEditor && !isOpen ? 0.5 : 1,
                }}
              >
                {item.content}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── Flush Style (no borders) ──

function FlushAccordion({ items, openIds, toggle, isEditor }: { items: AccordionItem[]; openIds: Set<string>; toggle: (id: string) => void; isEditor: boolean }) {
  return (
    <div>
      {items.map((item) => {
        const isOpen = openIds.has(item.id)
        return (
          <div key={item.id}>
            <button
              onClick={() => !isEditor && toggle(item.id)}
              className="w-full flex items-center justify-between py-3 text-left"
              style={{ color: "var(--foreground, #0a0a0a)" }}
            >
              <span className="font-medium text-base" style={{ fontFamily: "var(--gs-font-heading, inherit)" }}>
                {item.title}
              </span>
              <AccordionIcon isOpen={isOpen} />
            </button>
            {(isOpen || isEditor) && (
              <div
                className="pb-3 text-sm leading-relaxed"
                style={{
                  color: "color-mix(in srgb, var(--foreground, #0a0a0a) 60%, transparent)",
                  display: isEditor ? "block" : isOpen ? "block" : "none",
                  opacity: isEditor && !isOpen ? 0.5 : 1,
                }}
              >
                {item.content}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── Highlight Style ──

function HighlightAccordion({ items, openIds, toggle, isEditor }: { items: AccordionItem[]; openIds: Set<string>; toggle: (id: string) => void; isEditor: boolean }) {
  return (
    <div className="space-y-1">
      {items.map((item) => {
        const isOpen = openIds.has(item.id)
        return (
          <div
            key={item.id}
            className="rounded-lg transition-colors"
            style={{
              backgroundColor: isOpen
                ? "color-mix(in srgb, var(--primary, #0a0a0a) 5%, transparent)"
                : "transparent",
              padding: "0 12px",
            }}
          >
            <button
              onClick={() => !isEditor && toggle(item.id)}
              className="w-full flex items-center justify-between py-4 text-left"
              style={{ color: "var(--foreground, #0a0a0a)" }}
            >
              <span
                className="text-base"
                style={{
                  fontFamily: "var(--gs-font-heading, inherit)",
                  fontWeight: isOpen ? 600 : 500,
                  color: isOpen
                    ? "var(--primary, #0a0a0a)"
                    : "var(--foreground, #0a0a0a)",
                }}
              >
                {item.title}
              </span>
              <AccordionIcon isOpen={isOpen} />
            </button>
            {(isOpen || isEditor) && (
              <div
                className="pb-4 text-sm leading-relaxed"
                style={{
                  color: "color-mix(in srgb, var(--foreground, #0a0a0a) 60%, transparent)",
                  display: isEditor ? "block" : isOpen ? "block" : "none",
                  opacity: isEditor && !isOpen ? 0.5 : 1,
                }}
              >
                {item.content}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
