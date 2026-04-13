"use client"

import { useState, useEffect, useRef } from "react"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { X, ChevronDown } from "lucide-react"

// ---- CategorySelect ----
// Dropdown that shows existing categories with option to type a new one.

interface CategorySelectProps {
  value: string
  onChange: (value: string) => void
  suggestions: string[]
  placeholder?: string
}

export function CategorySelect({ value, onChange, suggestions, placeholder = "Select or type..." }: CategorySelectProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const containerRef = useRef<HTMLDivElement>(null)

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

  const filtered = suggestions.filter((s) =>
    s.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div ref={containerRef} className="relative">
      <div
        className="flex items-center gap-1 h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm cursor-pointer hover:bg-accent/30 transition-colors"
        onClick={() => setOpen(!open)}
      >
        <span className={`flex-1 truncate ${value ? "" : "text-muted-foreground"}`}>
          {value || placeholder}
        </span>
        {value && (
          <button
            onClick={(e) => { e.stopPropagation(); onChange("") }}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-3 w-3" />
          </button>
        )}
        <ChevronDown className="h-3 w-3 text-muted-foreground shrink-0" />
      </div>

      {open && (
        <div className="absolute z-50 top-full left-0 mt-1 w-full bg-background border rounded-lg shadow-xl overflow-hidden">
          <div className="p-1.5 border-b">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search or create..."
              className="h-7 text-xs"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter" && search.trim()) {
                  onChange(search.trim())
                  setOpen(false)
                  setSearch("")
                }
              }}
            />
          </div>
          <div className="max-h-40 overflow-y-auto">
            {filtered.map((cat) => (
              <button
                key={cat}
                onClick={() => { onChange(cat); setOpen(false); setSearch("") }}
                className={`w-full text-left px-3 py-1.5 text-xs hover:bg-accent transition-colors ${
                  value === cat ? "bg-accent font-medium" : ""
                }`}
              >
                {cat}
              </button>
            ))}
            {search.trim() && !filtered.includes(search.trim()) && (
              <button
                onClick={() => { onChange(search.trim()); setOpen(false); setSearch("") }}
                className="w-full text-left px-3 py-1.5 text-xs text-primary hover:bg-accent transition-colors"
              >
                + Create &quot;{search.trim()}&quot;
              </button>
            )}
            {filtered.length === 0 && !search.trim() && (
              <p className="px-3 py-2 text-xs text-muted-foreground">Aucune category</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ---- TagsInput ----
// Shows existing tags as suggestions, allows adding/removing tags.

interface TagsInputProps {
  value: string // comma-separated
  onChange: (value: string) => void
  suggestions: string[]
  placeholder?: string
}

export function TagsInput({ value, onChange, suggestions, placeholder = "Add tags..." }: TagsInputProps) {
  const [inputValue, setInputValue] = useState("")
  const [showSuggestions, setShowSuggestions] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const currentTags = value
    ? value.split(",").map((t) => t.trim()).filter(Boolean)
    : []

  useEffect(() => {
    if (!showSuggestions) return
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [showSuggestions])

  const addTag = (tag: string) => {
    const t = tag.trim()
    if (!t || currentTags.includes(t)) return
    const updated = [...currentTags, t]
    onChange(updated.join(", "))
    setInputValue("")
  }

  const removeTag = (tag: string) => {
    const updated = currentTags.filter((t) => t !== tag)
    onChange(updated.join(", "))
  }

  const filteredSuggestions = suggestions.filter(
    (s) =>
      !currentTags.includes(s) &&
      s.toLowerCase().includes(inputValue.toLowerCase())
  )

  return (
    <div ref={containerRef} className="relative">
      <div className="flex flex-wrap items-center gap-1 min-h-[36px] w-full rounded-md border border-input bg-background px-2 py-1">
        {currentTags.map((tag) => (
          <Badge key={tag} variant="secondary" className="text-[10px] px-1.5 py-0 gap-1">
            {tag}
            <button onClick={() => removeTag(tag)} className="hover:text-destructive">
              <X className="h-2.5 w-2.5" />
            </button>
          </Badge>
        ))}
        <input
          value={inputValue}
          onChange={(e) => { setInputValue(e.target.value); setShowSuggestions(true) }}
          onFocus={() => setShowSuggestions(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault()
              addTag(inputValue)
            }
            if (e.key === "Backspace" && !inputValue && currentTags.length > 0) {
              removeTag(currentTags[currentTags.length - 1])
            }
          }}
          placeholder={currentTags.length === 0 ? placeholder : ""}
          className="flex-1 min-w-[80px] bg-transparent text-xs outline-none placeholder:text-muted-foreground"
        />
      </div>

      {showSuggestions && filteredSuggestions.length > 0 && (
        <div className="absolute z-50 top-full left-0 mt-1 w-full bg-background border rounded-lg shadow-xl overflow-hidden max-h-32 overflow-y-auto">
          {filteredSuggestions.slice(0, 15).map((tag) => (
            <button
              key={tag}
              onClick={() => { addTag(tag); setShowSuggestions(false) }}
              className="w-full text-left px-3 py-1.5 text-xs hover:bg-accent transition-colors"
            >
              {tag}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
