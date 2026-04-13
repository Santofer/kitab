"use client"

import { useState, useMemo, useRef, useEffect } from "react"
import * as LucideIcons from "lucide-react"
import { Search, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

// Curated list of common icon names from Lucide
const ICON_NAMES: string[] = Object.keys(LucideIcons).filter(
  (key) =>
    key !== "default" &&
    key !== "createLucideIcon" &&
    key !== "icons" &&
    typeof (LucideIcons as Record<string, unknown>)[key] === "object" &&
    key[0] === key[0].toUpperCase() &&
    !key.startsWith("Lucide") &&
    key !== "Icon"
)

function toKebabCase(str: string): string {
  return str.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase()
}

function getIconComponent(name: string): LucideIcons.LucideIcon | null {
  // Support both kebab-case (palette) and PascalCase (Palette)
  const pascalName = name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")
  return (LucideIcons as unknown as Record<string, LucideIcons.LucideIcon>)[pascalName] || null
}

interface LucideIconPickerProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function LucideIconPicker({ value, onChange, placeholder = "Search icons..." }: LucideIconPickerProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const containerRef = useRef<HTMLDivElement>(null)

  // Close on click outside
  useEffect(() => {
    if (!open) return
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [open])

  const filteredIcons = useMemo(() => {
    const q = search.toLowerCase()
    if (!q) return ICON_NAMES.slice(0, 80)
    return ICON_NAMES.filter((name) => toKebabCase(name).includes(q) || name.toLowerCase().includes(q)).slice(0, 80)
  }, [search])

  const CurrentIcon = value ? getIconComponent(value) : null

  return (
    <div ref={containerRef} className="relative">
      <div
        className="flex items-center gap-2 h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm cursor-pointer hover:bg-accent/50 transition-colors"
        onClick={() => setOpen(!open)}
      >
        {CurrentIcon ? (
          <>
            <CurrentIcon className="h-4 w-4 shrink-0" />
            <span className="flex-1 truncate text-xs">{value}</span>
            <button
              onClick={(e) => { e.stopPropagation(); onChange(""); setOpen(false) }}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-3 w-3" />
            </button>
          </>
        ) : (
          <span className="text-muted-foreground text-xs">{placeholder}</span>
        )}
      </div>

      {open && (
        <div className="absolute z-50 top-full left-0 mt-1 w-72 bg-background border rounded-lg shadow-xl overflow-hidden">
          <div className="p-2 border-b">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search icons..."
                className="h-8 pl-7 text-xs"
                autoFocus
              />
            </div>
          </div>
          <div className="grid grid-cols-8 gap-0.5 p-2 max-h-48 overflow-y-auto">
            {filteredIcons.map((name) => {
              const IconComp = (LucideIcons as unknown as Record<string, LucideIcons.LucideIcon>)[name]
              if (!IconComp) return null
              const kebab = toKebabCase(name)
              const isSelected = value === kebab
              return (
                <button
                  key={name}
                  onClick={() => { onChange(kebab); setOpen(false); setSearch("") }}
                  title={kebab}
                  className={`flex items-center justify-center h-8 w-8 rounded transition-colors ${
                    isSelected
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-accent text-foreground"
                  }`}
                >
                  <IconComp className="h-4 w-4" />
                </button>
              )
            })}
            {filteredIcons.length === 0 && (
              <p className="col-span-8 text-center text-xs text-muted-foreground py-4">
                No icons found
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
