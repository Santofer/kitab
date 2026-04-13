"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, Save, Bell, X, ExternalLink, Link2, Trash2, Plus, Check, Palette, BookOpen, FolderOpen, Wrench, PanelTop, PanelBottom } from "lucide-react"
import { toast } from "sonner"
import type { GlobalStyles, ThemePreset } from "@/types"
import { FontPicker } from "@/components/editor/font-picker"
import { getCustomFonts } from "@/components/editor/custom-font-upload"
import { ColorSwatch } from "@/components/editor/panels/style-panel/shared"

const BUILT_IN_PRESETS: ThemePreset[] = [
  {
    id: "preset-minimal",
    name: "Minimal",
    colors: { primary: "#18181b", secondary: "#71717a", accent: "#3b82f6", background: "#ffffff", foreground: "#09090b", muted: "#f4f4f5" },
    fonts: { heading: "Inter", body: "Inter" },
  },
  {
    id: "preset-midnight",
    name: "Midnight",
    colors: { primary: "#6366f1", secondary: "#818cf8", accent: "#a78bfa", background: "#0f172a", foreground: "#f8fafc", muted: "#1e293b" },
    fonts: { heading: "Inter", body: "Inter" },
  },
  {
    id: "preset-forest",
    name: "Forest",
    colors: { primary: "#16a34a", secondary: "#4ade80", accent: "#22d3ee", background: "#fafaf9", foreground: "#1c1917", muted: "#f5f5f4" },
    fonts: { heading: "DM Sans", body: "DM Sans" },
  },
  {
    id: "preset-sunset",
    name: "Sunset",
    colors: { primary: "#ea580c", secondary: "#f97316", accent: "#eab308", background: "#fffbeb", foreground: "#1c1917", muted: "#fef3c7" },
    fonts: { heading: "Poppins", body: "Inter" },
  },
  {
    id: "preset-ocean",
    name: "Ocean",
    colors: { primary: "#0284c7", secondary: "#0ea5e9", accent: "#06b6d4", background: "#f0f9ff", foreground: "#0c4a6e", muted: "#e0f2fe" },
    fonts: { heading: "Plus Jakarta Sans", body: "Inter" },
  },
  {
    id: "preset-rose",
    name: "Rose",
    colors: { primary: "#e11d48", secondary: "#fb7185", accent: "#f472b6", background: "#fff1f2", foreground: "#1c1917", muted: "#ffe4e6" },
    fonts: { heading: "Playfair Display", body: "Lato" },
  },
  {
    id: "preset-noir",
    name: "Noir",
    colors: { primary: "#ffffff", secondary: "#a1a1aa", accent: "#fafafa", background: "#09090b", foreground: "#fafafa", muted: "#18181b" },
    fonts: { heading: "Space Grotesk", body: "Inter" },
  },
  {
    id: "preset-lavender",
    name: "Lavender",
    colors: { primary: "#7c3aed", secondary: "#8b5cf6", accent: "#c084fc", background: "#faf5ff", foreground: "#1e1b4b", muted: "#f3e8ff" },
    fonts: { heading: "Outfit", body: "Inter" },
  },
]

const LANGUAGE_LABELS: Record<string, string> = {
  fr: "French",
  en: "English",
  ar: "العربية",
  es: "Español",
  de: "Deutsch",
  it: "Italiano",
  pt: "Portuguese",
  nl: "Nederlands",
  ja: "日本語",
  zh: "中文",
  ko: "한국어",
  ru: "Русский",
  tr: "Turkish",
  pl: "Polski",
  sv: "Svenska",
  da: "Dansk",
  no: "Norsk",
  fi: "Suomi",
  el: "Ελληνικά",
  cs: "Čeština",
  ro: "Romanian",
  hu: "Magyar",
  uk: "Українська",
  vi: "Tiếng Việt",
  th: "ไทย",
  id: "Bahasa Indonesia",
  ms: "Bahasa Melayu",
  hi: "हिन्दी",
  bn: "বাংলা",
  he: "עברית",
}

const ALL_LANGUAGE_CODES = Object.keys(LANGUAGE_LABELS)

function CharCounter({ value, max }: { value: string; max: number }) {
  const len = value.length
  const color =
    len === 0
      ? "text-muted-foreground"
      : len <= max * 0.8
        ? "text-green-600"
        : len <= max
          ? "text-orange-500"
          : "text-red-500"
  return (
    <span className={`text-xs ${color}`}>
      {len}/{max}
    </span>
  )
}

type Site = {
  id: string
  name: string
  slug: string
  status: string
  subdomain: string | null
  customDomain: string | null
  defaultLanguage: string
  availableLanguages: string
  seoTitle: string | null
  seoDescription: string | null
  seoTitlePattern: string | null
  favicon: string | null
  ogImage: string | null
  googleVerification: string | null
  schemaType: string | null
  designPreset: string | null
  gaId: string | null
  metaPixelId: string | null
  gtmId: string | null
  customHeadScripts: string | null
  customBodyScripts: string | null
  globalStyles: string | null
  notificationEmail: string | null
  notificationWebhook: string | null
}

export default function SiteSettingsPage() {
  const params = useParams()
  const router = useRouter()
  const siteId = params.siteId as string
  const [site, setSite] = useState<Site | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // Controlled SEO fields for character counters
  const [seoTitle, setSeoTitle] = useState("")
  const [seoDescription, setSeoDescription] = useState("")

  // Available languages state
  const [availableLanguages, setAvailableLanguages] = useState<string[]>([])

  // Design state
  const [globalStyles, setGlobalStyles] = useState<GlobalStyles>({})

  // Site-level domain fields
  const [siteSubdomain, setSiteSubdomain] = useState("")
  const [siteCustomDomain, setSiteCustomDomain] = useState("")

  useEffect(() => {
    async function fetchSite() {
      try {
        const res = await fetch(`/api/sites/${siteId}`)
        if (res.ok) {
          const data = await res.json()
          setSite(data)
          setSeoTitle(data.seoTitle || "")
          setSeoDescription(data.seoDescription || "")
          setSiteSubdomain(data.subdomain || "")
          setSiteCustomDomain(data.customDomain || "")
          setAvailableLanguages(
            data.availableLanguages
              ? data.availableLanguages.split(",").filter(Boolean)
              : [data.defaultLanguage || "en"]
          )
          try {
            setGlobalStyles(data.globalStyles ? JSON.parse(data.globalStyles) : {})
          } catch {
            setGlobalStyles({})
          }
        }
      } catch (error) {
        console.error("Failed to fetch site:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchSite()
  }, [siteId])

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!site) return
    setSaving(true)

    const formData = new FormData(e.currentTarget)
    const data: Record<string, string | null> = {}
    formData.forEach((value, key) => {
      data[key] = (value as string) || null
    })
    // Sync custom fonts: if any selected font is a custom upload, include its config
    const customFonts = getCustomFonts()
    const selectedFontNames = [
      globalStyles.fonts?.heading,
      globalStyles.fonts?.body,
      globalStyles.fonts?.accent,
    ].filter(Boolean)
    const usedCustomFonts = customFonts
      .filter((f) => selectedFontNames.includes(f.family) && f.url)
      .map((f) => ({ family: f.family, url: f.url! }))
    const stylesToSave: GlobalStyles = {
      ...globalStyles,
      customFonts: usedCustomFonts.length > 0 ? usedCustomFonts : undefined,
    }

    data.globalStyles = JSON.stringify(stylesToSave)
    data.subdomain = siteSubdomain || null
    data.customDomain = siteCustomDomain || null

    try {
      const res = await fetch(`/api/sites/${siteId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (res.ok) {
        const updated = await res.json()
        setSite(updated)
        toast.success("Settings saved")
      } else {
        toast.error("Error saving settings")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteSite() {
    if (!site) return
    if (!confirm(`Delete site "${site.name}"? This action is irreversible and will delete all pages, posts, and associated data.`))
      return
    setDeleting(true)
    try {
      const res = await fetch(`/api/sites/${siteId}`, { method: "DELETE" })
      if (res.ok) {
        toast.success("Site deleted")
        router.push("/sites")
      } else {
        const data = await res.json()
        toast.error(data.error || "Error deleting site")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setDeleting(false)
    }
  }

  if (loading || !site) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
        <p className="text-muted-foreground">
          Configure settings for {site.name}
        </p>
      </div>

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="design">Design</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="seo">SEO</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
        </TabsList>

        <form onSubmit={handleSave} className="mt-6 space-y-6">
          {/* ===== GENERAL TAB ===== */}
          <TabsContent value="general" className="space-y-6">
            {/* Domains card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Link2 className="h-5 w-5" />
                  Domains
                </CardTitle>
                <CardDescription>
                  Configure the public URLs for this site
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="subdomain">Subdomain</Label>
                  <div className="flex items-center gap-0">
                    <Input
                      id="subdomain"
                      value={siteSubdomain}
                      onChange={(e) => setSiteSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                      placeholder="my-site"
                      className="rounded-r-none h-9 text-sm"
                    />
                    <span className="inline-flex items-center rounded-r-md border border-l-0 border-input bg-muted px-3 h-9 text-sm text-muted-foreground whitworkspace-nowrap">
                      .{process.env.NEXT_PUBLIC_SITE_DOMAIN || "localhost"}
                    </span>
                  </div>
                  {siteSubdomain && (
                    <div className="flex items-center gap-2 mt-1">
                      <code className="text-xs text-muted-foreground">
                        https://{siteSubdomain}.{process.env.NEXT_PUBLIC_SITE_DOMAIN || "localhost"}
                      </code>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-6 px-1.5"
                        onClick={() => window.open(`https://${siteSubdomain}.${process.env.NEXT_PUBLIC_SITE_DOMAIN || "localhost"}`, "_blank")}
                      >
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">
                    3-63 characters, lowercase letters, numbers, and hyphens only
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="customDomain">Custom domain</Label>
                  <Input
                    id="customDomain"
                    value={siteCustomDomain}
                    onChange={(e) => setSiteCustomDomain(e.target.value.toLowerCase())}
                    placeholder="www.mysite.com"
                    className="h-9 text-sm"
                  />
                  {siteCustomDomain && (
                    <div className="flex items-center gap-2 mt-1">
                      <code className="text-xs text-muted-foreground">
                        https://{siteCustomDomain}
                      </code>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-6 px-1.5"
                        onClick={() => window.open(`https://${siteCustomDomain}`, "_blank")}
                      >
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                  <div className="rounded-md bg-muted/50 border p-3 mt-2">
                    <p className="text-xs font-medium mb-1">DNS Configuration Required</p>
                    <p className="text-xs text-muted-foreground">
                      Add a <code className="bg-muted px-1 rounded">CNAME</code> record pointing to your Kitab instance domain.
                    </p>
                    {siteCustomDomain && (
                      <div className="mt-2 rounded bg-muted px-2.5 py-1.5 font-mono text-xs">
                        {siteCustomDomain} CNAME {process.env.NEXT_PUBLIC_SITE_DOMAIN || "your-kitab-instance.com"}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>General information</CardTitle>
                <CardDescription>
                  Basic information about your site
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Site name</Label>
                  <Input
                    id="name"
                    name="name"
                    defaultValue={site.name}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="slug">Slug</Label>
                  <Input
                    id="slug"
                    name="slug"
                    defaultValue={site.slug}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select name="status" defaultValue={site.status}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="published">Published</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="defaultLanguage">Default language</Label>
                  <Select
                    name="defaultLanguage"
                    defaultValue={site.defaultLanguage}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ALL_LANGUAGE_CODES.map((code) => (
                        <SelectItem key={code} value={code}>
                          {LANGUAGE_LABELS[code]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Available languages</Label>
                  <div className="flex flex-wrap gap-2">
                    {availableLanguages.map((code) => (
                      <span
                        key={code}
                        className="inline-flex items-center gap-1 rounded-md border bg-muted px-2.5 py-0.5 text-sm font-medium"
                      >
                        {LANGUAGE_LABELS[code] || code}
                        {code !== site.defaultLanguage && (
                          <button
                            type="button"
                            onClick={() =>
                              setAvailableLanguages((prev) =>
                                prev.filter((l) => l !== code)
                              )
                            }
                            className="ml-0.5 rounded-sm hover:bg-accent hover:text-accent-foreground p-0.5"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                  <Select
                    value=""
                    onValueChange={(code) => {
                      if (code && !availableLanguages.includes(code)) {
                        setAvailableLanguages((prev) => [...prev, code])
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Add a language..." />
                    </SelectTrigger>
                    <SelectContent>
                      {ALL_LANGUAGE_CODES.filter(
                        (code) => !availableLanguages.includes(code)
                      ).map((code) => (
                        <SelectItem key={code} value={code}>
                          {LANGUAGE_LABELS[code]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <input
                    type="hidden"
                    name="availableLanguages"
                    value={availableLanguages.join(",")}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ===== DESIGN TAB ===== */}
          <TabsContent value="design" className="space-y-6">
            {/* Theme Presets */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  Theme presets
                </CardTitle>
                <CardDescription>Apply a theme or save your own</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-4 gap-2">
                  {[...BUILT_IN_PRESETS, ...(globalStyles.customPresets || [])].map((preset) => {
                    const isActive =
                      globalStyles.colors?.primary === preset.colors?.primary &&
                      globalStyles.colors?.background === preset.colors?.background &&
                      globalStyles.colors?.foreground === preset.colors?.foreground
                    const isCustom = !BUILT_IN_PRESETS.find((p) => p.id === preset.id)
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          setGlobalStyles((gs) => ({
                            ...gs,
                            colors: { ...preset.colors },
                            ...(preset.fonts ? { fonts: { ...gs.fonts, ...preset.fonts } } : {}),
                          }))
                        }
                        className={`group relative rounded-lg border p-2.5 text-left transition-colors ${
                          isActive
                            ? "border-primary ring-1 ring-primary"
                            : "border-border hover:border-primary/40"
                        }`}
                      >
                        <div className="flex gap-1 mb-1.5">
                          {[preset.colors?.primary, preset.colors?.secondary, preset.colors?.accent, preset.colors?.background].filter(Boolean).map((c, i) => (
                            <div
                              key={i}
                              className="h-4 w-4 rounded-full border border-black/10"
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                        <p className="text-xs font-medium truncate">{preset.name}</p>
                        {isActive && (
                          <div className="absolute top-1 right-1">
                            <Check className="h-3.5 w-3.5 text-primary" />
                          </div>
                        )}
                        {isCustom && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setGlobalStyles((gs) => ({
                                ...gs,
                                customPresets: (gs.customPresets || []).filter((p) => p.id !== preset.id),
                              }))
                              toast.success(`Theme "${preset.name}" deleted`)
                            }}
                            className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-destructive/10"
                          >
                            <X className="h-3 w-3 text-destructive" />
                          </button>
                        )}
                      </button>
                    )
                  })}
                  {/* Save current as preset */}
                  <button
                    type="button"
                    onClick={() => {
                      const name = prompt("Theme name :")
                      if (!name) return
                      const newPreset: ThemePreset = {
                        id: `custom-${Date.now()}`,
                        name,
                        colors: { ...globalStyles.colors },
                        fonts: globalStyles.fonts ? { ...globalStyles.fonts } : undefined,
                      }
                      setGlobalStyles((gs) => ({
                        ...gs,
                        customPresets: [...(gs.customPresets || []), newPreset],
                      }))
                      toast.success(`Theme "${name}" saved`)
                    }}
                    className="rounded-lg border border-dashed border-border p-2.5 text-left hover:border-primary/40 transition-colors flex flex-col items-center justify-center gap-1"
                  >
                    <Plus className="h-4 w-4 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">Save</p>
                  </button>
                </div>
              </CardContent>
            </Card>

            {/* Colors */}
            <Card>
              <CardHeader>
                <CardTitle>Colors</CardTitle>
                <CardDescription>Customize the color palette</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {([
                  ["primary", "Primary color"],
                  ["secondary", "Secondary color"],
                  ["accent", "Accent color"],
                  ["base", "Base color"],
                  ["neutral", "Neutral color"],
                  ["background", "Background"],
                  ["foreground", "Foreground"],
                  ["muted", "Muted background"],
                ] as const).map(([key, label]) => (
                  <div key={key} className="flex items-center gap-3">
                    <ColorSwatch
                      value={globalStyles.colors?.[key] || "#000000"}
                      onChange={(c) =>
                        setGlobalStyles((gs) => ({
                          ...gs,
                          colors: { ...gs.colors, [key]: c },
                        }))
                      }
                    />
                    <div className="flex-1">
                      <Label className="text-sm">{label}</Label>
                    </div>
                    <Input
                      value={globalStyles.colors?.[key] || ""}
                      onChange={(e) =>
                        setGlobalStyles((gs) => ({
                          ...gs,
                          colors: { ...gs.colors, [key]: e.target.value },
                        }))
                      }
                      className="h-8 w-28 text-xs font-mono"
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Fonts */}
            <Card>
              <CardHeader>
                <CardTitle>Typography</CardTitle>
                <CardDescription>Google Fonts or custom fonts</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {([
                  ["heading", "Headings"],
                  ["body", "Body text"],
                  ["accent", "Accent"],
                ] as const).map(([key, label]) => (
                  <div key={key} className="space-y-1.5">
                    <Label className="text-sm">{label}</Label>
                    <FontPicker
                      value={globalStyles.fonts?.[key] || ""}
                      onChange={(family) =>
                        setGlobalStyles((gs) => ({
                          ...gs,
                          fonts: { ...gs.fonts, [key]: family },
                        }))
                      }
                    />
                  </div>
                ))}
                <p className="text-xs text-muted-foreground">
                  Select from Google Fonts or upload your own fonts in the "Custom" tab
                </p>
              </CardContent>
            </Card>

            {/* Spacing */}
            <Card>
              <CardHeader>
                <CardTitle>Spacing</CardTitle>
                <CardDescription>Section padding and max width</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-sm">Section padding</Label>
                  <Input
                    value={globalStyles.spacing?.sectionPadding || ""}
                    onChange={(e) =>
                      setGlobalStyles((gs) => ({
                        ...gs,
                        spacing: { ...gs.spacing, sectionPadding: e.target.value },
                      }))
                    }
                    placeholder="80px"
                    className="h-8 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm">Max width</Label>
                  <Input
                    value={globalStyles.spacing?.maxWidth || ""}
                    onChange={(e) =>
                      setGlobalStyles((gs) => ({
                        ...gs,
                        spacing: { ...gs.spacing, maxWidth: e.target.value },
                      }))
                    }
                    placeholder="1280px"
                    className="h-8 text-sm"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Layout Mode */}
            <Card>
              <CardHeader>
                <CardTitle>Layout mode</CardTitle>
                <CardDescription>Full screen or centered canvas style</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {([
                    ["fullscreen", "Full screen", "Content extends to the full width of the screen"],
                    ["canvas", "Canvas", "Content is centered in a frame with a max width"],
                  ] as const).map(([mode, label, desc]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() =>
                        setGlobalStyles((gs) => ({
                          ...gs,
                          layout: { ...gs.layout, mode },
                        }))
                      }
                      className={`rounded-lg border p-3 text-left transition-colors ${
                        (globalStyles.layout?.mode || "fullscreen") === mode
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "border-border hover:border-primary/40"
                      }`}
                    >
                      <p className="text-sm font-medium">{label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                    </button>
                  ))}
                </div>
                {globalStyles.layout?.mode === "canvas" && (
                  <>
                    <div className="space-y-1.5">
                      <Label className="text-sm">Canvas max width</Label>
                      <Input
                        value={globalStyles.layout?.canvasMaxWidth || ""}
                        onChange={(e) =>
                          setGlobalStyles((gs) => ({
                            ...gs,
                            layout: { ...gs.layout, canvasMaxWidth: e.target.value },
                          }))
                        }
                        placeholder="1280px"
                        className="h-8 text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm">Background color (outer)</Label>
                      <div className="flex items-center gap-2">
                        <ColorSwatch
                          value={globalStyles.layout?.canvasBackground || "#f5f5f5"}
                          onChange={(c) =>
                            setGlobalStyles((gs) => ({
                              ...gs,
                              layout: { ...gs.layout, canvasBackground: c },
                            }))
                          }
                        />
                        <Input
                          value={globalStyles.layout?.canvasBackground || ""}
                          onChange={(e) =>
                            setGlobalStyles((gs) => ({
                              ...gs,
                              layout: { ...gs.layout, canvasBackground: e.target.value },
                            }))
                          }
                          placeholder="#f5f5f5"
                          className="h-8 w-28 text-xs font-mono"
                        />
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ===== TEMPLATES TAB ===== */}
          <TabsContent value="templates" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Detail page templates</CardTitle>
                <CardDescription>
                  Customize the layout of individual pages (blog post, portfolio project, service).
                  Add navbars, heroes, CTA and other elements around the dynamic content.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {([
                  { type: "blog", label: "Blog post", desc: "Layout for /blog/[slug]", icon: BookOpen },
                  { type: "portfolio", label: "Portfolio project", desc: "Layout for /portfolio/[slug]", icon: FolderOpen },
                  { type: "service", label: "Service page", desc: "Layout for /services/[slug]", icon: Wrench },
                ] as const).map(({ type, label, desc, icon: Icon }) => (
                  <div
                    key={type}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{label}</p>
                        <p className="text-xs text-muted-foreground">{desc}</p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => window.location.href = `/sites/${siteId}/template-editor/${type}`}
                    >
                      Edit template
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Site Header & Footer</CardTitle>
                <CardDescription>
                  Create dedicated templates for your site header and footer. They will be used on all pages (blog, portfolio, services) instead of reusing those from the home page.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {([
                  { type: "header" as const, label: "Header (Navigation)", desc: "Navbar, logo, menu — displayed at the top of each page", icon: PanelTop },
                  { type: "footer" as const, label: "Footer", desc: "Links, contact, copyright — displayed at the bottom of each page", icon: PanelBottom },
                ] as const).map(({ type, label, desc, icon: Icon }) => (
                  <div
                    key={type}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{label}</p>
                        <p className="text-xs text-muted-foreground">{desc}</p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        // Check if a dedicated page exists, create if not, then redirect
                        try {
                          const res = await fetch(`/api/pages?siteId=${siteId}&pageType=${type}`)
                          const pages = await res.json()
                          const existing = Array.isArray(pages) ? pages.find((p: { pageType: string }) => p.pageType === type) : null
                          if (existing) {
                            window.location.href = `/sites/${siteId}/editor/${existing.id}`
                          } else {
                            // Create a new header/footer page
                            const createRes = await fetch("/api/pages", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                siteId,
                                title: type === "header" ? "Site Header" : "Site Footer",
                                slug: `__${type}__`,
                                pageType: type,
                              }),
                            })
                            if (createRes.ok) {
                              const newPage = await createRes.json()
                              window.location.href = `/sites/${siteId}/editor/${newPage.id}`
                            } else {
                              toast.error("Unable to create the page")
                            }
                          }
                        } catch {
                          toast.error("Connection error")
                        }
                      }}
                    >
                      Edit template
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ===== SEO TAB ===== */}
          <TabsContent value="seo" className="space-y-6">
            {/* SEO Global */}
            <Card>
              <CardHeader>
                <CardTitle>SEO Global</CardTitle>
                <CardDescription>
                  Default SEO settings for your site
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="seoTitle">SEO Title</Label>
                    <CharCounter value={seoTitle} max={60} />
                  </div>
                  <Input
                    id="seoTitle"
                    name="seoTitle"
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder="My Site | Kitab"
                    maxLength={70}
                  />
                  <p className="text-xs text-muted-foreground">
                    Ideal: 30-60 characters
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="seoDescription">Meta Description</Label>
                    <CharCounter value={seoDescription} max={160} />
                  </div>
                  <Textarea
                    id="seoDescription"
                    name="seoDescription"
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    placeholder="Description of your site for search engines"
                    maxLength={200}
                    rows={3}
                  />
                  <p className="text-xs text-muted-foreground">
                    Ideal: 120-160 characters
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="seoTitlePattern">Title pattern</Label>
                  <Input
                    id="seoTitlePattern"
                    name="seoTitlePattern"
                    defaultValue={
                      site.seoTitlePattern || "{page_title} | {site_title}"
                    }
                    placeholder="{page_title} | {site_title}"
                  />
                  <p className="text-xs text-muted-foreground">
                    Variables : {"{page_title}"}, {"{site_title}"}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Images & Identity */}
            <Card>
              <CardHeader>
                <CardTitle>Images & Identity</CardTitle>
                <CardDescription>
                  Favicon and default Open Graph image
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="favicon">Favicon (URL)</Label>
                  <Input
                    id="favicon"
                    name="favicon"
                    defaultValue={site.favicon || ""}
                    placeholder="https://example.com/favicon.ico"
                  />
                  {site.favicon && (
                    <div className="flex items-center gap-2 mt-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={site.favicon}
                        alt="Favicon"
                        className="w-6 h-6 rounded"
                      />
                      <span className="text-xs text-muted-foreground">
                        Preview
                      </span>
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ogImage">Image Open Graph (URL)</Label>
                  <Input
                    id="ogImage"
                    name="ogImage"
                    defaultValue={site.ogImage || ""}
                    placeholder="https://example.com/og-image.jpg"
                  />
                  <p className="text-xs text-muted-foreground">
                    Recommended : 1200x630px
                  </p>
                  {site.ogImage && (
                    <div className="mt-2 rounded-lg overflow-hidden border max-w-sm">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={site.ogImage}
                        alt="OG Image"
                        className="w-full h-auto"
                      />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Schema.org & Verification */}
            <Card>
              <CardHeader>
                <CardTitle>Schema.org & Verification</CardTitle>
                <CardDescription>
                  Structured data type and Google verification
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="schemaType">Type Schema.org</Label>
                  <Select
                    name="schemaType"
                    defaultValue={site.schemaType || "Organization"}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Organization">Organization</SelectItem>
                      <SelectItem value="LocalBusiness">
                        Local Business
                      </SelectItem>
                      <SelectItem value="WebSite">Website</SelectItem>
                      <SelectItem value="Person">Person</SelectItem>
                      <SelectItem value="Restaurant">Restaurant</SelectItem>
                      <SelectItem value="Store">Store</SelectItem>
                      <SelectItem value="ProfessionalService">
                        Professional Service
                      </SelectItem>
                      <SelectItem value="MedicalBusiness">
                        Medical Business
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="googleVerification">
                    Google Search Console
                  </Label>
                  <Input
                    id="googleVerification"
                    name="googleVerification"
                    defaultValue={site.googleVerification || ""}
                    placeholder="Google verification code"
                  />
                  <p className="text-xs text-muted-foreground">
                    Content of the google-site-verification meta tag
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ===== ANALYTICS TAB ===== */}
          <TabsContent value="analytics">
            <Card>
              <CardHeader>
                <CardTitle>Analytics & Tracking</CardTitle>
                <CardDescription>
                  Connect your analytics tools
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="gaId">Google Analytics ID</Label>
                  <Input
                    id="gaId"
                    name="gaId"
                    defaultValue={site.gaId || ""}
                    placeholder="G-XXXXXXXXXX"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="metaPixelId">Meta Pixel ID</Label>
                  <Input
                    id="metaPixelId"
                    name="metaPixelId"
                    defaultValue={site.metaPixelId || ""}
                    placeholder="1234567890"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gtmId">Google Tag Manager ID</Label>
                  <Input
                    id="gtmId"
                    name="gtmId"
                    defaultValue={site.gtmId || ""}
                    placeholder="GTM-XXXXXXX"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ===== NOTIFICATIONS TAB ===== */}
          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Email notification
                </CardTitle>
                <CardDescription>
                  Receive an email for each new form submission
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="notificationEmail">Email address</Label>
                  <Input
                    id="notificationEmail"
                    name="notificationEmail"
                    type="email"
                    defaultValue={site.notificationEmail || ""}
                    placeholder="notifications@example.com"
                  />
                  <p className="text-xs text-muted-foreground">
                    Leave empty to disable email notifications
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Webhook</CardTitle>
                <CardDescription>
                  Send submission data to an external URL (Zapier, Make, n8n, etc.)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="notificationWebhook">Webhook URL</Label>
                  <Input
                    id="notificationWebhook"
                    name="notificationWebhook"
                    type="url"
                    defaultValue={site.notificationWebhook || ""}
                    placeholder="https://hooks.zapier.com/..."
                  />
                  <p className="text-xs text-muted-foreground">
                    Leave empty to disable the webhook. The payload will be sent as POST (JSON).
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ===== ADVANCED TAB ===== */}
          <TabsContent value="advanced" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Custom scripts</CardTitle>
                <CardDescription>
                  Add code to the &lt;head&gt; or &lt;body&gt; of your
                  site
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="customHeadScripts">
                    Scripts &lt;head&gt;
                  </Label>
                  <Textarea
                    id="customHeadScripts"
                    name="customHeadScripts"
                    defaultValue={site.customHeadScripts || ""}
                    placeholder="<!-- Scripts injected into <head> -->"
                    rows={5}
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground">
                    Injected before closing &lt;/head&gt;
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customBodyScripts">
                    Scripts &lt;body&gt;
                  </Label>
                  <Textarea
                    id="customBodyScripts"
                    name="customBodyScripts"
                    defaultValue={site.customBodyScripts || ""}
                    placeholder="<!-- Scripts injected into <body> -->"
                    rows={5}
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground">
                    Injected before closing &lt;/body&gt;
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Danger Zone */}
            <Card className="border-red-500/30">
              <CardHeader>
                <CardTitle className="text-red-500">Danger zone</CardTitle>
                <CardDescription>
                  Irreversible actions — proceed with caution
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Delete this site</p>
                    <p className="text-xs text-muted-foreground">
                      Permanently deletes the site and all its pages, posts, and data.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={handleDeleteSite}
                    disabled={deleting}
                  >
                    {deleting ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4 mr-2" />
                    )}
                    Delete site
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <div className="flex justify-end">
            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save
                </>
              )}
            </Button>
          </div>
        </form>
      </Tabs>
    </div>
  )
}
