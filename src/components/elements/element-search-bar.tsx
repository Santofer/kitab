"use client"

import type { EditorNode } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import { Search, X, Loader2, FileText, Newspaper, Briefcase, Wrench } from "lucide-react"
import { useState, useEffect, useRef } from "react"

interface ElementSearchBarProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

interface SearchResult {
  title: string
  slug: string
  type: "page" | "blog" | "portfolio" | "service"
  excerpt?: string
}

const resultTypeConfig: Record<SearchResult["type"], { icon: typeof FileText; label: string; href: (slug: string) => string }> = {
  page: { icon: FileText, label: "page", href: (slug) => `/${slug}` },
  blog: { icon: Newspaper, label: "blog", href: (slug) => `/blog/${slug}` },
  portfolio: { icon: Briefcase, label: "portfolio", href: (slug) => `/portfolio/${slug}` },
  service: { icon: Wrench, label: "service", href: (slug) => `/services/${slug}` },
}

export function ElementSearchBar({ node, isEditor }: ElementSearchBarProps) {
  const placeholder = (node.props.searchPlaceholder as string) || "Search..."
  const scope = (node.props.searchScope as string) || "all"

  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(null)

  const wrapperStyle: React.CSSProperties = {
    ...(node.styles as React.CSSProperties),
    position: "relative",
    width: node.styles.width || "100%",
    maxWidth: node.styles.maxWidth || "480px",
  }

  // Close on click outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowResults(false)
      }
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  // Debounced search
  useEffect(() => {
    if (!query.trim() || isEditor) {
      setResults([])
      setShowResults(false)
      return
    }

    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(async () => {
      setLoading(true)
      try {
        // Search pages
        const params = new URLSearchParams({ q: query, scope })
        const res = await fetch(`/api/search?${params}`)
        if (res.ok) {
          const data = await res.json()
          setResults(data.results || [])
          setShowResults(true)
        }
      } catch {
        // Fallback: no results
        setResults([])
      } finally {
        setLoading(false)
      }
    }, 300)

    return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current) }
  }, [query, scope, isEditor])

  return (
    <div
      ref={wrapperRef}
      style={wrapperStyle}
      className={cn("relative", node.className)}
      data-node-id={node.id}
    >
      {/* Search input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setShowResults(true)}
          placeholder={placeholder}
          disabled={isEditor}
          className={cn(
            "w-full pl-10 pr-10 py-2.5 rounded-lg border border-border bg-background text-sm",
            "placeholder:text-muted-foreground",
            "focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-ring",
            "transition-all"
          )}
        />
        {query && (
          <button
            onClick={() => { setQuery(""); setResults([]); setShowResults(false) }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        {loading && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
        )}
      </div>

      {/* Results dropdown */}
      {showResults && results.length > 0 && (
        <div className="absolute top-full mt-1 left-0 right-0 z-50 rounded-lg border border-border bg-background shadow-lg max-h-[300px] overflow-y-auto">
          {results.map((result) => {
            const config = resultTypeConfig[result.type] || resultTypeConfig.page
            const Icon = config.icon
            return (
              <a
                key={`${result.type}-${result.slug}`}
                href={config.href(result.slug)}
                className="block px-4 py-3 hover:bg-muted transition-colors border-b border-border/50 last:border-0"
              >
                <div className="flex items-center gap-2">
                  <Icon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <span className="text-sm font-medium">{result.title}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground">
                    {config.label}
                  </span>
                </div>
                {result.excerpt && (
                  <p className="text-xs text-muted-foreground mt-0.5 ml-[22px] line-clamp-1">{result.excerpt}</p>
                )}
              </a>
            )
          })}
        </div>
      )}

      {showResults && results.length === 0 && query.trim() && !loading && (
        <div className="absolute top-full mt-1 left-0 right-0 z-50 rounded-lg border border-border bg-background shadow-lg py-6 text-center text-sm text-muted-foreground">
          No results found
        </div>
      )}

      {/* Editor placeholder */}
      {isEditor && (
        <div className="mt-1 text-[10px] text-muted-foreground text-center">
          Search bar — queries {scope === "all" ? "pages, blog, portfolio & services" : scope}
        </div>
      )}
    </div>
  )
}
