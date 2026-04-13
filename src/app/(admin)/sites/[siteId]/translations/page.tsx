"use client"

import { useState, useEffect, useCallback } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Loader2, Languages, Plus, Pencil, X } from "lucide-react"
import { toast } from "sonner"

const LANGUAGE_LABELS: Record<string, string> = {
  fr: "French",
  en: "English",
  ar: "العربية",
  es: "Español",
  de: "Deutsch",
  it: "Italiano",
  pt: "Portuguese",
  nl: "Nederlands",
  tr: "Turkish",
  zh: "中文",
  ja: "日本語",
}

type Page = {
  id: string
  title: string
  slug: string
  pageType: string
  isPublished: boolean
  languageCode: string
  updatedAt: string
}

type Site = {
  id: string
  name: string
  defaultLanguage: string
  availableLanguages: string
}

type SlugGroup = {
  slug: string
  pageType: string
  pages: Page[]
  languages: string[]
}

export default function TranslationsPage() {
  const params = useParams()
  const siteId = params.siteId as string

  const [pages, setPages] = useState<Page[]>([])
  const [site, setSite] = useState<Site | null>(null)
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedPage, setSelectedPage] = useState<Page | null>(null)
  const [targetLanguage, setTargetLanguage] = useState("")
  const [translating, setTranslating] = useState(false)

  const fetchData = useCallback(async () => {
    try {
      const [pagesRes, siteRes] = await Promise.all([
        fetch(`/api/pages?siteId=${siteId}`),
        fetch(`/api/sites/${siteId}`),
      ])
      if (pagesRes.ok) {
        const pagesData = await pagesRes.json()
        setPages(pagesData)
      }
      if (siteRes.ok) {
        const siteData = await siteRes.json()
        setSite(siteData)
      }
    } catch (error) {
      console.error("Failed to fetch data:", error)
    } finally {
      setLoading(false)
    }
  }, [siteId])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const availableLanguages = site?.availableLanguages
    ? site.availableLanguages.split(",").map((l) => l.trim()).filter(Boolean)
    : ["en"]

  // Group pages by slug
  const slugGroups: SlugGroup[] = []
  const slugMap = new Map<string, Page[]>()

  for (const page of pages) {
    const existing = slugMap.get(page.slug)
    if (existing) {
      existing.push(page)
    } else {
      slugMap.set(page.slug, [page])
    }
  }

  for (const [slug, groupPages] of slugMap) {
    slugGroups.push({
      slug,
      pageType: groupPages[0].pageType,
      pages: groupPages,
      languages: groupPages.map((p) => p.languageCode),
    })
  }

  slugGroups.sort((a, b) => a.slug.localeCompare(b.slug))

  function openTranslateDialog(page: Page) {
    setSelectedPage(page)
    setTargetLanguage("")
    setDialogOpen(true)
  }

  async function handleTranslate() {
    if (!selectedPage || !targetLanguage) return

    setTranslating(true)
    try {
      const res = await fetch(`/api/pages/${selectedPage.id}/translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetLanguage }),
      })

      if (res.ok) {
        toast.success("Translation created successfully")
        setDialogOpen(false)
        fetchData()
      } else if (res.status === 409) {
        toast.error("A translation already exists for this language")
      } else {
        const data = await res.json()
        toast.error(data.error || "Error creating")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setTranslating(false)
    }
  }

  async function handleDeleteTranslation(pageId: string, pageLang: string, pageSlug: string) {
    const langLabel = LANGUAGE_LABELS[pageLang] || pageLang.toUpperCase()
    if (!confirm(`Supprimer la translation ${langLabel} de /${pageSlug} ?`)) return
    try {
      const res = await fetch(`/api/pages/${pageId}`, { method: "DELETE" })
      if (res.ok) {
        toast.success(`Translation ${langLabel} deletede`)
        fetchData()
      } else {
        toast.error("Error deleting")
      }
    } catch {
      toast.error("Connection error")
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  // Languages that can be added as a translation for the selected page
  const selectedGroup = selectedPage
    ? slugGroups.find((g) => g.slug === selectedPage.slug)
    : null
  const existingLanguages = selectedGroup?.languages || []
  const missingLanguages = availableLanguages.filter(
    (lang) => !existingLanguages.includes(lang)
  )

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Translations</h2>
        <p className="text-muted-foreground">
          Manage translations of your pages in available languages
        </p>
      </div>

      {availableLanguages.length <= 1 && (
        <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed rounded-lg">
          <Languages className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No additional language available</h3>
          <p className="text-muted-foreground mb-4">
            Add languages in site settings to enable translations.
          </p>
        </div>
      )}

      {availableLanguages.length > 1 && slugGroups.length === 0 && (
        <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed rounded-lg">
          <Languages className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No pages</h3>
          <p className="text-muted-foreground">
            Create pages to be able to translate them.
          </p>
        </div>
      )}

      {availableLanguages.length > 1 && slugGroups.length > 0 && (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Slug</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Langues</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {slugGroups.map((group) => {
                const groupMissingLangs = availableLanguages.filter(
                  (lang) => !group.languages.includes(lang)
                )
                return (
                  <TableRow key={group.slug}>
                    <TableCell className="font-medium">/{group.slug}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{group.pageType}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {availableLanguages.map((lang) => {
                          const exists = group.languages.includes(lang)
                          const langPage = exists ? group.pages.find((p) => p.languageCode === lang) : null
                          if (exists && langPage) {
                            const isDefault = lang === site?.defaultLanguage
                            return (
                              <span key={lang} className="inline-flex items-center gap-0.5">
                                <a
                                  href={`/sites/${siteId}/editor/${langPage.id}`}
                                  className="no-underline"
                                >
                                  <Badge
                                    variant="outline"
                                    className="bg-green-500/10 text-green-600 border-green-500/20 cursor-pointer hover:bg-green-500/20 transition-colors"
                                  >
                                    {LANGUAGE_LABELS[lang] || lang.toUpperCase()}
                                    {isDefault && " *"}
                                    <Pencil className="h-3 w-3 ml-1" />
                                  </Badge>
                                </a>
                                {!isDefault && (
                                  <button
                                    onClick={() => handleDeleteTranslation(langPage.id, lang, group.slug)}
                                    className="inline-flex items-center justify-center h-5 w-5 rounded-full text-red-400 hover:text-red-600 hover:bg-red-500/10 transition-colors"
                                    title={`Supprimer la translation ${LANGUAGE_LABELS[lang] || lang}`}
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                )}
                              </span>
                            )
                          }
                          return (
                            <Badge
                              key={lang}
                              variant="outline"
                              className="bg-muted text-muted-foreground border-dashed"
                            >
                              {LANGUAGE_LABELS[lang] || lang.toUpperCase()}
                              {lang === site?.defaultLanguage && " *"}
                            </Badge>
                          )
                        })}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {groupMissingLangs.length > 0 && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openTranslateDialog(group.pages[0])}
                        >
                          <Plus className="mr-1.5 h-3.5 w-3.5" />
                          Ajouter translation
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a translation</DialogTitle>
            <DialogDescription>
              Create une translation of the page{" "}
              <span className="font-medium">/{selectedPage?.slug}</span> dans
              une new language. Le content will be copied from the source page.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Langue cible</Label>
              <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a language" />
                </SelectTrigger>
                <SelectContent>
                  {missingLanguages.map((lang) => (
                    <SelectItem key={lang} value={lang}>
                      {LANGUAGE_LABELS[lang] || lang.toUpperCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Annuler
            </Button>
            <Button
              onClick={handleTranslate}
              disabled={translating || !targetLanguage}
            >
              {translating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Languages className="mr-2 h-4 w-4" />
                  Create la translation
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
