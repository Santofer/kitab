"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from "@/components/ui/command"
import { FileText, Wrench, BookOpen, Images, Navigation2, Loader2, MessageCircle, HelpCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"

type SearchResults = {
  pages: Array<{ id: string; title: string; slug: string; pageType: string; isPublished: boolean }>
  services: Array<{ id: string; title: string; slug: string; isPublished: boolean }>
  blog: Array<{ id: string; title: string; slug: string; isPublished: boolean }>
  portfolio: Array<{ id: string; title: string; slug: string; isPublished: boolean }>
  testimonials: Array<{ id: string; personName: string; personRole: string | null; isPublished: boolean }>
  faq: Array<{ id: string; question: string; category: string | null; isPublished: boolean }>
  navigation: Array<{ id: string; label: string; url: string | null }>
}

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  siteId: string | null
}

export function CommandPalette({ open, onOpenChange, siteId }: CommandPaletteProps) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResults | null>(null)
  const [loading, setLoading] = useState(false)

  const search = useCallback(async (q: string) => {
    if (!q || q.length < 2 || !siteId) {
      setResults(null)
      return
    }
    setLoading(true)
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}&siteId=${siteId}&scope=admin`)
      if (res.ok) {
        setResults(await res.json())
      }
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }, [siteId])

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => search(query), 300)
    return () => clearTimeout(timer)
  }, [query, search])

  // Reset on close
  useEffect(() => {
    if (!open) {
      setQuery("")
      setResults(null)
    }
  }, [open])

  function navigate(path: string) {
    router.push(path)
    onOpenChange(false)
  }

  const hasResults = results && (
    results.pages.length > 0 ||
    results.services.length > 0 ||
    results.blog.length > 0 ||
    results.portfolio.length > 0 ||
    (results.testimonials?.length || 0) > 0 ||
    (results.faq?.length || 0) > 0 ||
    results.navigation.length > 0
  )

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} shouldFilter={false}>
      <CommandInput
        placeholder="Rechercher des pages, services, articles..."
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        {loading && (
          <div className="flex items-center justify-center py-6">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          </div>
        )}
        {!loading && query.length >= 2 && !hasResults && (
          <CommandEmpty>No resultat pour &quot;{query}&quot;</CommandEmpty>
        )}
        {!loading && query.length < 2 && (
          <CommandEmpty>Tapez au moins 2 caracteres pour rechercher...</CommandEmpty>
        )}

        {results?.pages && results.pages.length > 0 && (
          <CommandGroup heading="Pages">
            {results.pages.map((page) => (
              <CommandItem
                key={page.id}
                onSelect={() => navigate(`/sites/${siteId}/editor/${page.id}`)}
              >
                <FileText className="mr-2 h-4 w-4 text-muted-foreground" />
                <span className="flex-1">{page.title}</span>
                <span className="text-xs text-muted-foreground">/{page.slug}</span>
                {!page.isPublished && (
                  <Badge variant="outline" className="ml-2 text-[10px]">Brouillon</Badge>
                )}
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {results?.services && results.services.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Services">
              {results.services.map((service) => (
                <CommandItem
                  key={service.id}
                  onSelect={() => navigate(`/sites/${siteId}/services/${service.id}`)}
                >
                  <Wrench className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span className="flex-1">{service.title}</span>
                  {!service.isPublished && (
                    <Badge variant="outline" className="ml-2 text-[10px]">Brouillon</Badge>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        {results?.blog && results.blog.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Blog">
              {results.blog.map((post) => (
                <CommandItem
                  key={post.id}
                  onSelect={() => navigate(`/sites/${siteId}/blog/${post.id}/edit`)}
                >
                  <BookOpen className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span className="flex-1">{post.title}</span>
                  {!post.isPublished && (
                    <Badge variant="outline" className="ml-2 text-[10px]">Brouillon</Badge>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        {results?.portfolio && results.portfolio.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Portfolio">
              {results.portfolio.map((project) => (
                <CommandItem
                  key={project.id}
                  onSelect={() => navigate(`/sites/${siteId}/portfolio/${project.id}`)}
                >
                  <Images className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span className="flex-1">{project.title}</span>
                  {!project.isPublished && (
                    <Badge variant="outline" className="ml-2 text-[10px]">Brouillon</Badge>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        {results?.testimonials && results.testimonials.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Testimonials">
              {results.testimonials.map((t) => (
                <CommandItem
                  key={t.id}
                  onSelect={() => navigate(`/sites/${siteId}/testimonials/${t.id}`)}
                >
                  <MessageCircle className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span className="flex-1">{t.personName}</span>
                  {t.personRole && <span className="text-xs text-muted-foreground">{t.personRole}</span>}
                  {!t.isPublished && (
                    <Badge variant="outline" className="ml-2 text-[10px]">Brouillon</Badge>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        {results?.faq && results.faq.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="FAQ">
              {results.faq.map((f) => (
                <CommandItem
                  key={f.id}
                  onSelect={() => navigate(`/sites/${siteId}/faq/${f.id}`)}
                >
                  <HelpCircle className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span className="flex-1 truncate">{f.question}</span>
                  {f.category && <span className="text-xs text-muted-foreground">{f.category}</span>}
                  {!f.isPublished && (
                    <Badge variant="outline" className="ml-2 text-[10px]">Brouillon</Badge>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        {results?.navigation && results.navigation.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Navigation">
              {results.navigation.map((nav) => (
                <CommandItem
                  key={nav.id}
                  onSelect={() => navigate(`/sites/${siteId}/navigation`)}
                >
                  <Navigation2 className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span className="flex-1">{nav.label}</span>
                  {nav.url && <span className="text-xs text-muted-foreground">{nav.url}</span>}
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}
      </CommandList>
    </CommandDialog>
  )
}
