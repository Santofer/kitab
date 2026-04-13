"use client"

import { useState, useMemo, useRef, useEffect } from "react"
import { ACSS_CATEGORIES, ALL_ACSS_VARIABLES, type AcssVariable } from "@/lib/acss-variable-categories"
import { cn } from "@/lib/utils"
import { ChevronRight, Search, X } from "lucide-react"

interface AcssVariableMenuProps {
  x: number
  y: number
  onSelect: (cssValue: string) => void
  onClose: () => void
}

export function AcssVariableMenu({ x, y, onSelect, onClose }: AcssVariableMenuProps) {
  const [search, setSearch] = useState("")
  const [expandedCats, setExpandedCats] = useState<Set<string>>(new Set(["typography", "spacing"]))
  const menuRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  // Focus search on mount
  useEffect(() => {
    searchRef.current?.focus()
  }, [])

  // Close on click outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("mousedown", handleClick)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClick)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [onClose])

  // Compute position to keep menu in viewport
  const position = useMemo(() => {
    const menuW = 240
    const menuH = 420
    let left = x
    let top = y
    if (typeof window !== "undefined") {
      if (left + menuW > window.innerWidth - 8) left = window.innerWidth - menuW - 8
      if (top + menuH > window.innerHeight - 8) top = window.innerHeight - menuH - 8
      if (left < 8) left = 8
      if (top < 8) top = 8
    }
    return { left, top }
  }, [x, y])

  const filtered = useMemo(() => {
    if (!search.trim()) return null
    const q = search.toLowerCase()
    return ALL_ACSS_VARIABLES.filter(
      (v) =>
        v.label.toLowerCase().includes(q) ||
        v.name.toLowerCase().includes(q)
    )
  }, [search])

  const toggleCategory = (catId: string) => {
    setExpandedCats((prev) => {
      const next = new Set(prev)
      if (next.has(catId)) next.delete(catId)
      else next.add(catId)
      return next
    })
  }

  const handleSelect = (variable: AcssVariable) => {
    onSelect(variable.cssValue)
    onClose()
  }

  return (
    <div
      ref={menuRef}
      className="fixed z-[9999] w-[240px] max-h-[420px] flex flex-col rounded-lg border border-border bg-popover shadow-xl"
      style={{ left: position.left, top: position.top }}
    >
      {/* Header */}
      <div className="flex items-center gap-1.5 px-2 pt-2 pb-1.5 border-b border-border/50">
        <Search className="h-3 w-3 text-muted-foreground shrink-0" />
        <input
          ref={searchRef}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search ACSS variables..."
          className="flex-1 bg-transparent text-[11px] outline-none placeholder:text-muted-foreground/60"
        />
        {search && (
          <button onClick={() => setSearch("")} className="text-muted-foreground hover:text-foreground">
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {/* Variable list */}
      <div className="flex-1 overflow-y-auto custom-scrollbar py-1">
        {filtered ? (
          // Search results
          filtered.length === 0 ? (
            <div className="px-3 py-4 text-center text-[10px] text-muted-foreground">
              No variables found
            </div>
          ) : (
            <div className="px-1">
              {filtered.map((variable) => (
                <VariableItem
                  key={variable.name}
                  variable={variable}
                  onSelect={handleSelect}
                />
              ))}
            </div>
          )
        ) : (
          // Category accordion
          ACSS_CATEGORIES.map((cat) => (
            <div key={cat.id}>
              <button
                type="button"
                onClick={() => toggleCategory(cat.id)}
                className="flex w-full items-center gap-1.5 px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
              >
                <ChevronRight
                  className={cn(
                    "h-3 w-3 transition-transform duration-150",
                    expandedCats.has(cat.id) && "rotate-90"
                  )}
                />
                <span>{cat.label}</span>
                <span className="ml-auto text-[9px] text-muted-foreground/60">{cat.variables.length}</span>
              </button>
              {expandedCats.has(cat.id) && (
                <div className="px-1 pb-1">
                  {cat.variables.map((variable) => (
                    <VariableItem
                      key={variable.name}
                      variable={variable}
                      onSelect={handleSelect}
                    />
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

function VariableItem({
  variable,
  onSelect,
}: {
  variable: AcssVariable
  onSelect: (v: AcssVariable) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(variable)}
      className="flex w-full items-center gap-2 px-2 py-1 rounded-md text-left hover:bg-accent/60 transition-colors group"
    >
      <span className="text-[10px] text-foreground group-hover:text-foreground truncate flex-1">
        {variable.label}
      </span>
      <span className="text-[9px] font-mono text-muted-foreground/60 group-hover:text-muted-foreground truncate max-w-[100px]">
        {variable.name}
      </span>
    </button>
  )
}
