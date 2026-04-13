"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Search, ChevronDown, Check, Type } from "lucide-react"
import { fetchGoogleFontsList, searchFonts, filterFontsByCategory } from "@/lib/google-fonts"
import type { GoogleFont } from "@/types/fonts"
import { CustomFontUpload, getCustomFonts, loadAllCustomFonts } from "./custom-font-upload"

const CATEGORIES = [
  { key: "all", label: "All" },
  { key: "sans-serif", label: "Sans Serif" },
  { key: "serif", label: "Serif" },
  { key: "display", label: "Display" },
  { key: "monospace", label: "Mono" },
  { key: "handwriting", label: "Handwriting" },
  { key: "custom", label: "Custom" },
]

interface FontPickerProps {
  value: string
  onChange: (family: string) => void
}

export function FontPicker({ value, onChange }: FontPickerProps) {
  const [open, setOpen] = useState(false)
  const [fonts, setFonts] = useState<GoogleFont[]>([])
  const [filteredFonts, setFilteredFonts] = useState<GoogleFont[]>([])
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("all")
  const [loading, setLoading] = useState(false)
  const [loadedFonts, setLoadedFonts] = useState<Set<string>>(new Set())
  const searchRef = useRef<HTMLInputElement>(null)

  // Load custom fonts CSS on mount
  useEffect(() => {
    loadAllCustomFonts()
  }, [])

  // Load fonts list when dialog opens
  useEffect(() => {
    if (!open) return
    setLoading(true)
    fetchGoogleFontsList().then((list) => {
      setFonts(list)
      setLoading(false)
    })
  }, [open])

  // Filter fonts on search/category change
  useEffect(() => {
    if (category === "custom") {
      setFilteredFonts([]) // Custom tab handled separately
      return
    }

    let result = fonts
    if (category !== "all") {
      result = filterFontsByCategory(result, category)
    }
    if (search) {
      result = searchFonts(result, search)
    } else {
      result = result.slice(0, 60)
    }

    // Prepend custom fonts when viewing "all" and not searching
    if (category === "all" && !search) {
      const customFonts = getCustomFonts()
      const customEntries: GoogleFont[] = customFonts.map((f) => ({
        family: f.family,
        variants: ["regular"],
        category: "custom",
      }))
      result = [...customEntries, ...result]
    }

    setFilteredFonts(result)
  }, [fonts, search, category])

  // Load font preview CSS on demand
  const loadFontPreview = useCallback((family: string) => {
    if (loadedFonts.has(family)) return
    setLoadedFonts((prev) => new Set(prev).add(family))

    // Don't load from Google for custom fonts
    const custom = getCustomFonts()
    if (custom.some((f) => f.family === family)) return

    const link = document.createElement("link")
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@400&display=swap`
    link.rel = "stylesheet"
    document.head.appendChild(link)
  }, [loadedFonts])

  const handleSelect = (family: string) => {
    onChange(family)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="flex items-center gap-1.5 h-7 w-full px-2 rounded-md border border-border bg-background text-xs hover:bg-muted transition-colors text-left">
          <Type className="h-3 w-3 text-muted-foreground shrink-0" />
          <span className="truncate flex-1" style={{ fontFamily: value }}>
            {value || "Select font"}
          </span>
          <ChevronDown className="h-3 w-3 text-muted-foreground shrink-0" />
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[420px] p-0">
        <DialogHeader className="px-4 pt-4 pb-2">
          <DialogTitle className="text-sm font-medium">Choose a font</DialogTitle>
        </DialogHeader>

        {/* Search — hidden on custom tab */}
        {category !== "custom" && (
          <div className="px-4 pb-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                ref={searchRef}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search fonts..."
                className="pl-8 h-8 text-xs"
                autoFocus
              />
            </div>
          </div>
        )}

        {/* Category filters */}
        <div className="flex gap-1 px-4 pb-2 overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <Button
              key={cat.key}
              variant={category === cat.key ? "default" : "ghost"}
              size="sm"
              className={`h-6 text-[10px] rounded-full px-2.5 shrink-0 ${
                category === cat.key ? "bg-foreground text-background" : ""
              }`}
              onClick={() => setCategory(cat.key)}
            >
              {cat.label}
            </Button>
          ))}
        </div>

        {/* Custom fonts tab */}
        {category === "custom" ? (
          <ScrollArea className="h-[320px]">
            <CustomFontUpload onSelect={handleSelect} />
          </ScrollArea>
        ) : (
          /* Font list */
          <ScrollArea className="h-[320px] px-2">
            {loading ? (
              <div className="flex items-center justify-center py-12 text-xs text-muted-foreground">
                Loading fonts...
              </div>
            ) : filteredFonts.length === 0 ? (
              <div className="flex items-center justify-center py-12 text-xs text-muted-foreground">
                No fonts found
              </div>
            ) : (
              <div className="space-y-0.5 pb-2">
                {filteredFonts.map((font) => {
                  const isSelected = font.family === value
                  const isCustom = font.category === "custom"
                  return (
                    <button
                      key={font.family}
                      className={`flex items-center gap-2 w-full px-3 py-2 rounded-md text-left transition-colors ${
                        isSelected
                          ? "bg-foreground/10 text-foreground"
                          : "text-foreground hover:bg-muted"
                      }`}
                      onClick={() => handleSelect(font.family)}
                      onMouseEnter={() => loadFontPreview(font.family)}
                    >
                      <span
                        className="flex-1 text-sm truncate"
                        style={{ fontFamily: `"${font.family}", ${isCustom ? "sans-serif" : font.category}` }}
                      >
                        {font.family}
                      </span>
                      {isCustom ? (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-foreground/10 text-muted-foreground shrink-0">
                          Custom
                        </span>
                      ) : (
                        <span className="text-[10px] text-muted-foreground shrink-0">{font.category}</span>
                      )}
                      {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                  )
                })}
              </div>
            )}
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  )
}
