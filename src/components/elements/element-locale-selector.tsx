"use client"

import type { EditorNode } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import { Globe, ChevronDown } from "lucide-react"
import { useState } from "react"

interface ElementLocaleSelectorProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

const DEFAULT_LANGUAGES = [
  { code: "fr", label: "French" },
  { code: "en", label: "English" },
  { code: "ar", label: "\u0627\u0644\u0639\u0631\u0628\u064a\u0629" },
]

export function ElementLocaleSelector({ node, isEditor }: ElementLocaleSelectorProps) {
  const languages = (node.props.localeLanguages as { code: string; label: string }[]) || DEFAULT_LANGUAGES
  const style = node.props.localeStyle || "dropdown"
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(languages[0]?.code || "en")
  const [hoveredItem, setHoveredItem] = useState<string | null>(null)

  const wrapperStyle: React.CSSProperties = {
    ...(node.styles as React.CSSProperties),
    position: "relative",
    display: "inline-flex",
  }

  const selectedLang = languages.find((l) => l.code === selected) || languages[0]

  if (style === "pills") {
    return (
      <div
        style={wrapperStyle}
        className={cn("flex items-center gap-1", node.className)}
        data-node-id={node.id}
      >
        {languages.map((lang) => (
          <button
            key={lang.code}
            onClick={() => {
              if (isEditor) return
              setSelected(lang.code)
              window.location.href = `/${lang.code}`
            }}
            className="px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
            style={
              selected === lang.code
                ? { backgroundColor: 'var(--foreground)', color: 'var(--background)' }
                : { backgroundColor: 'color-mix(in srgb, var(--foreground) 8%, transparent)', color: 'color-mix(in srgb, var(--foreground) 55%, transparent)' }
            }
          >
            {lang.label}
          </button>
        ))}
      </div>
    )
  }

  if (style === "flags") {
    return (
      <div
        style={wrapperStyle}
        className={cn("flex items-center gap-2", node.className)}
        data-node-id={node.id}
      >
        {languages.map((lang) => (
          <button
            key={lang.code}
            onClick={() => {
              if (isEditor) return
              setSelected(lang.code)
              window.location.href = `/${lang.code}`
            }}
            className="px-2 py-1 rounded text-xs font-medium uppercase transition-colors"
            style={
              selected === lang.code
                ? { borderWidth: '1px', borderStyle: 'solid', borderColor: 'color-mix(in srgb, var(--foreground) 30%, transparent)', backgroundColor: 'color-mix(in srgb, var(--foreground) 5%, transparent)', color: 'var(--foreground)' }
                : { borderWidth: '1px', borderStyle: 'solid', borderColor: 'transparent', color: 'color-mix(in srgb, var(--foreground) 55%, transparent)' }
            }
          >
            {lang.code}
          </button>
        ))}
      </div>
    )
  }

  // Default: dropdown
  return (
    <div
      style={wrapperStyle}
      className={cn("relative", node.className)}
      data-node-id={node.id}
    >
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors"
        style={{
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: 'color-mix(in srgb, var(--foreground) 12%, transparent)',
          backgroundColor: 'var(--background)',
          color: 'var(--foreground)',
        }}
      >
        <Globe className="h-4 w-4" style={{ color: 'color-mix(in srgb, var(--foreground) 50%, transparent)' }} />
        <span>{selectedLang?.label}</span>
        <ChevronDown
          className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")}
          style={{ color: 'color-mix(in srgb, var(--foreground) 50%, transparent)' }}
        />
      </button>
      {open && (
        <div
          className="absolute top-full mt-1 left-0 z-50 min-w-[140px] rounded-lg shadow-lg py-1"
          style={{
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: 'color-mix(in srgb, var(--foreground) 12%, transparent)',
            backgroundColor: 'var(--background)',
          }}
        >
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => {
                setSelected(lang.code)
                setOpen(false)
                if (!isEditor) {
                  window.location.href = `/${lang.code}`
                }
              }}
              onMouseEnter={() => setHoveredItem(lang.code)}
              onMouseLeave={() => setHoveredItem(null)}
              className="w-full text-left px-3 py-1.5 text-sm transition-colors"
              style={{
                backgroundColor:
                  selected === lang.code
                    ? 'color-mix(in srgb, var(--foreground) 6%, transparent)'
                    : hoveredItem === lang.code
                      ? 'color-mix(in srgb, var(--foreground) 6%, transparent)'
                      : 'transparent',
                fontWeight: selected === lang.code ? 500 : 400,
                color: 'var(--foreground)',
              }}
            >
              {lang.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
