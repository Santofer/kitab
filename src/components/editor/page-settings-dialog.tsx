"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { useEditorStore } from "@/stores/editor-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { toast } from "sonner"
import {
  Settings,
  Globe,
  Search,
  Share2,
  Code,
  Save,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Image as ImageIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { ImagePickerField } from "@/components/editor/shared/image-picker"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type SettingsTab = "general" | "seo" | "social" | "advanced"

interface PageSettingsData {
  // General
  title: string
  slug: string
  pageType: string
  languageCode: string
  isPublished: boolean
  description: string
  ogImage: string
  // SEO
  seoTitle: string
  seoDescription: string
  focusKeyword: string
  canonicalUrl: string
  robotsIndex: boolean
  robotsFollow: boolean
  // Social / OG
  ogTitle: string
  ogDescription: string
  ogImageSocial: string
  twitterCard: string
  // Advanced
  headCode: string
  bodyCode: string
  customCSS: string
  pagePassword: string
  redirectUrl: string
  cacheTTL: string
}

const DEFAULT_SETTINGS: PageSettingsData = {
  title: "",
  slug: "",
  pageType: "custom",
  languageCode: "fr",
  isPublished: false,
  description: "",
  ogImage: "",
  seoTitle: "",
  seoDescription: "",
  focusKeyword: "",
  canonicalUrl: "",
  robotsIndex: true,
  robotsFollow: true,
  ogTitle: "",
  ogDescription: "",
  ogImageSocial: "",
  twitterCard: "summary_large_image",
  headCode: "",
  bodyCode: "",
  customCSS: "",
  pagePassword: "",
  redirectUrl: "",
  cacheTTL: "",
}

const PAGE_TYPES = [
  { value: "home", label: "Home" },
  { value: "service", label: "Service" },
  { value: "blog", label: "Blog Post" },
  { value: "portfolio", label: "Portfolio" },
  { value: "contact", label: "Contact" },
  { value: "about", label: "About" },
  { value: "custom", label: "Custom Page" },
]

const LANGUAGES = [
  { value: "fr", label: "Francais" },
  { value: "en", label: "English" },
  { value: "ar", label: "Arabic" },
  { value: "es", label: "Espanol" },
  { value: "de", label: "Deutsch" },
  { value: "pt", label: "Portugues" },
  { value: "nl", label: "Nederlands" },
]

const TABS: { id: SettingsTab; label: string; icon: React.ElementType }[] = [
  { id: "general", label: "General", icon: Settings },
  { id: "seo", label: "SEO", icon: Search },
  { id: "social", label: "Social", icon: Share2 },
  { id: "advanced", label: "Advanced", icon: Code },
]

// ---------------------------------------------------------------------------
// Helper: Character counter
// ---------------------------------------------------------------------------

function CharCount({ value, max }: { value: string; max: number }) {
  const len = value.length
  const color =
    len === 0
      ? "text-muted-foreground"
      : len <= max * 0.8
        ? "text-emerald-600"
        : len <= max
          ? "text-orange-500"
          : "text-red-500"
  return (
    <span className={cn("text-xs tabular-nums", color)}>
      {len}/{max}
    </span>
  )
}

// ---------------------------------------------------------------------------
// Helper: Input group wrapper
// ---------------------------------------------------------------------------

function FieldGroup({
  label,
  description,
  trailing,
  children,
}: {
  label: string
  description?: string
  trailing?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">{label}</Label>
        {trailing}
      </div>
      {children}
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Helper: SEO score badge
// ---------------------------------------------------------------------------

function SeoScoreBadge({ fields }: { fields: PageSettingsData }) {
  const score = useMemo(() => {
    let s = 0
    if (fields.seoTitle && fields.seoTitle.length > 10 && fields.seoTitle.length <= 60) s += 20
    else if (fields.seoTitle) s += 10
    if (fields.seoDescription && fields.seoDescription.length > 50 && fields.seoDescription.length <= 160) s += 20
    else if (fields.seoDescription) s += 10
    if (fields.focusKeyword) s += 15
    if (fields.slug) s += 10
    if (fields.ogImage || fields.ogImageSocial) s += 10
    if (fields.canonicalUrl) s += 5
    if (fields.robotsIndex) s += 10
    if (fields.robotsFollow) s += 10
    return Math.min(s, 100)
  }, [fields])

  const color =
    score >= 70
      ? "text-emerald-600 border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-800"
      : score >= 40
        ? "text-orange-600 border-orange-300 bg-orange-50 dark:bg-orange-950/30 dark:border-orange-800"
        : "text-red-600 border-red-300 bg-red-50 dark:bg-red-950/30 dark:border-red-800"

  const Icon = score >= 70 ? CheckCircle2 : score >= 40 ? AlertTriangle : XCircle

  return (
    <div className={cn("flex items-center gap-2 rounded-lg border px-3 py-2", color)}>
      <Icon className="h-4 w-4 shrink-0" />
      <div className="min-w-0">
        <p className="text-sm font-semibold">{score}/100</p>
        <p className="text-xs opacity-80">
          {score >= 70 ? "Good SEO" : score >= 40 ? "Needs improvement" : "Poor SEO"}
        </p>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Social preview card mockup
// ---------------------------------------------------------------------------

function SocialPreviewCard({
  title,
  description,
  image,
  url,
}: {
  title: string
  description: string
  image: string
  url: string
}) {
  return (
    <div className="rounded-lg border bg-muted/30 overflow-hidden">
      <p className="px-3 pt-2 pb-1 text-xs text-muted-foreground font-medium">
        Social media preview
      </p>
      {/* Card mockup */}
      <div className="mx-3 mb-3 rounded-md border bg-background overflow-hidden">
        {/* Image area */}
        <div className="h-[140px] bg-muted/50 flex items-center justify-center border-b">
          {image ? (
            <img
              src={image}
              alt="OG Preview"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-1 text-muted-foreground">
              <ImageIcon className="h-8 w-8" />
              <span className="text-xs">No image set</span>
            </div>
          )}
        </div>
        {/* Text area */}
        <div className="p-3 space-y-1">
          <p className="text-xs text-muted-foreground truncate">
            {url || "example.com"}
          </p>
          <p className="text-sm font-semibold truncate">
            {title || "Page title"}
          </p>
          <p className="text-xs text-muted-foreground line-clamp-2">
            {description || "Page description will appear here..."}
          </p>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

interface PageSettingsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PageSettingsDialog({ open, onOpenChange }: PageSettingsDialogProps) {
  const pageId = useEditorStore((s) => s.pageId)
  const pageName = useEditorStore((s) => s.pageName)
  const siteId = useEditorStore((s) => s.siteId)

  const [activeTab, setActiveTab] = useState<SettingsTab>("general")
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [fields, setFields] = useState<PageSettingsData>({ ...DEFAULT_SETTINGS })
  const [siteSubdomain, setSiteSubdomain] = useState<string | null>(null)
  const [siteCustomDomain, setSiteCustomDomain] = useState<string | null>(null)

  // Fetch page data when dialog opens
  useEffect(() => {
    if (!open || !pageId) return
    setLoading(true)
    Promise.all([
      fetch(`/api/pages/${pageId}`).then((r) => r.json()),
      siteId ? fetch(`/api/sites/${siteId}`).then((r) => r.json()) : Promise.resolve(null),
    ])
      .then(([page, site]) => {
        setFields({
          title: page.title || "",
          slug: page.slug || "",
          pageType: page.pageType || "custom",
          languageCode: page.languageCode || "en",
          isPublished: page.isPublished || false,
          description: page.description || "",
          ogImage: page.ogImage || "",
          seoTitle: page.seoTitle || "",
          seoDescription: page.seoDescription || "",
          focusKeyword: page.focusKeyword || "",
          canonicalUrl: page.canonicalUrl || "",
          robotsIndex: page.robotsIndex !== false,
          robotsFollow: page.robotsFollow !== false,
          // Social fields - reuse OG fields or separate if stored
          ogTitle: page.seoTitle || "",
          ogDescription: page.seoDescription || "",
          ogImageSocial: page.ogImage || "",
          twitterCard: "summary_large_image",
          // Advanced
          headCode: page.headCode || "",
          bodyCode: page.bodyCode || "",
          customCSS: "",
          pagePassword: "",
          redirectUrl: "",
          cacheTTL: "",
        })
        if (site) {
          setSiteSubdomain(site.subdomain || null)
          setSiteCustomDomain(site.customDomain || null)
        }
      })
      .catch(() => {
        toast.error("Failed to load page settings")
      })
      .finally(() => setLoading(false))
  }, [open, pageId, siteId])

  const update = useCallback(
    <K extends keyof PageSettingsData>(key: K, value: PageSettingsData[K]) => {
      setFields((prev) => ({ ...prev, [key]: value }))
    },
    []
  )

  const previewUrl = useMemo(() => {
    const slug = fields.slug === "index" ? "" : fields.slug
    if (siteCustomDomain) return `https://${siteCustomDomain}/${slug}`
    const siteDomain = process.env.NEXT_PUBLIC_SITE_DOMAIN || "localhost"
    if (siteSubdomain) return `https://${siteSubdomain}.${siteDomain}/${slug}`
    return `https://example.com/${slug}`
  }, [fields.slug, siteSubdomain, siteCustomDomain])

  const handleSave = useCallback(async () => {
    if (!pageId || saving) return
    setSaving(true)
    try {
      const payload: Record<string, unknown> = {
        title: fields.title || undefined,
        slug: fields.slug || undefined,
        pageType: fields.pageType || undefined,
        languageCode: fields.languageCode || undefined,
        isPublished: fields.isPublished,
        description: fields.description || null,
        seoTitle: fields.seoTitle || null,
        seoDescription: fields.seoDescription || null,
        focusKeyword: fields.focusKeyword || null,
        canonicalUrl: fields.canonicalUrl || null,
        ogImage: fields.ogImageSocial || fields.ogImage || null,
        robotsIndex: fields.robotsIndex,
        robotsFollow: fields.robotsFollow,
        headCode: fields.headCode || null,
        bodyCode: fields.bodyCode || null,
      }

      const res = await fetch(`/api/pages/${pageId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (res.ok) {
        toast.success("Page settings saved")
        onOpenChange(false)
      } else {
        const data = await res.json().catch(() => null)
        toast.error(data?.error || "Failed to save settings")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setSaving(false)
    }
  }, [pageId, saving, fields, onOpenChange])

  // -----------------------------------------------------------------------
  // Tab content renderers
  // -----------------------------------------------------------------------

  const renderGeneral = () => (
    <div className="space-y-5">
      <FieldGroup label="Page name">
        <Input
          value={fields.title}
          onChange={(e) => update("title", e.target.value)}
          placeholder="My awesome page"
          className="h-9"
        />
      </FieldGroup>

      <FieldGroup
        label="Slug"
        description={previewUrl}
      >
        <Input
          value={fields.slug}
          onChange={(e) =>
            update(
              "slug",
              e.target.value
                .toLowerCase()
                .replace(/[^a-z0-9-]/g, "-")
                .replace(/-+/g, "-")
            )
          }
          placeholder="my-page"
          className="h-9"
        />
      </FieldGroup>

      <FieldGroup label="Page type">
        <Select
          value={fields.pageType}
          onValueChange={(v) => update("pageType", v)}
        >
          <SelectTrigger className="w-full h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_TYPES.map((pt) => (
              <SelectItem key={pt.value} value={pt.value}>
                {pt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FieldGroup>

      <FieldGroup label="Language">
        <Select
          value={fields.languageCode}
          onValueChange={(v) => update("languageCode", v)}
        >
          <SelectTrigger className="w-full h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LANGUAGES.map((lang) => (
              <SelectItem key={lang.value} value={lang.value}>
                {lang.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FieldGroup>

      <div className="flex items-center justify-between py-1">
        <FieldGroup label="Published">
          <p className="text-xs text-muted-foreground">
            {fields.isPublished ? "This page is live" : "This page is a draft"}
          </p>
        </FieldGroup>
        <Switch
          checked={fields.isPublished}
          onCheckedChange={(v) => update("isPublished", v)}
        />
      </div>

      <FieldGroup
        label="Description"
        description="Short description for internal use"
      >
        <Textarea
          value={fields.description}
          onChange={(e) => update("description", e.target.value)}
          placeholder="Brief page description..."
          rows={2}
          className="text-sm"
        />
      </FieldGroup>

      <FieldGroup label="Featured image">
        <ImagePickerField
          value={fields.ogImage}
          onChange={(url) => update("ogImage", url)}
          placeholder="Select or upload an image"
        />
      </FieldGroup>
    </div>
  )

  const renderSeo = () => (
    <div className="space-y-5">
      {/* Score badge */}
      <SeoScoreBadge fields={fields} />

      {/* SERP Preview */}
      <div className="rounded-lg border bg-white dark:bg-background p-4 space-y-1">
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Globe className="h-3 w-3" />
          Google preview
        </p>
        <p className="text-[#1a0dab] dark:text-blue-400 text-lg leading-tight truncate">
          {fields.seoTitle || fields.title || "Page title"}
        </p>
        <p className="text-[#006621] dark:text-emerald-400 text-sm truncate">
          {previewUrl}
        </p>
        <p className="text-[#545454] dark:text-muted-foreground text-sm line-clamp-2">
          {fields.seoDescription || "Add a meta description to see the preview here..."}
        </p>
      </div>

      <FieldGroup
        label="SEO Title"
        trailing={<CharCount value={fields.seoTitle} max={60} />}
      >
        <Input
          value={fields.seoTitle}
          onChange={(e) => update("seoTitle", e.target.value)}
          placeholder="SEO-optimized page title"
          className="h-9"
          maxLength={70}
        />
      </FieldGroup>

      <FieldGroup
        label="Meta Description"
        trailing={<CharCount value={fields.seoDescription} max={160} />}
      >
        <Textarea
          value={fields.seoDescription}
          onChange={(e) => update("seoDescription", e.target.value)}
          placeholder="Compelling description for search results..."
          rows={3}
          maxLength={200}
          className="text-sm"
        />
      </FieldGroup>

      <FieldGroup
        label="Focus keyword"
        description="Primary keyword or phrase this page targets"
      >
        <Input
          value={fields.focusKeyword}
          onChange={(e) => update("focusKeyword", e.target.value)}
          placeholder="e.g. web agency morocco"
          className="h-9"
        />
      </FieldGroup>

      <FieldGroup
        label="Canonical URL"
        description="Leave empty to use the default URL"
      >
        <Input
          value={fields.canonicalUrl}
          onChange={(e) => update("canonicalUrl", e.target.value)}
          placeholder="https://..."
          className="h-9"
        />
      </FieldGroup>

      {/* Robots toggles */}
      <div className="space-y-3 pt-3 border-t">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          Search engine indexing
        </p>
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-sm">Allow indexing</Label>
            <p className="text-xs text-muted-foreground">Let search engines index this page</p>
          </div>
          <Switch
            checked={fields.robotsIndex}
            onCheckedChange={(v) => update("robotsIndex", v)}
          />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-sm">Follow links</Label>
            <p className="text-xs text-muted-foreground">Let search engines follow links on this page</p>
          </div>
          <Switch
            checked={fields.robotsFollow}
            onCheckedChange={(v) => update("robotsFollow", v)}
          />
        </div>
      </div>

      <FieldGroup label="OG Image">
        <ImagePickerField
          value={fields.ogImage}
          onChange={(url) => update("ogImage", url)}
          placeholder="Select or upload an image"
        />
      </FieldGroup>
    </div>
  )

  const renderSocial = () => (
    <div className="space-y-5">
      {/* Social preview */}
      <SocialPreviewCard
        title={fields.ogTitle || fields.seoTitle || fields.title}
        description={fields.ogDescription || fields.seoDescription || fields.description}
        image={fields.ogImageSocial || fields.ogImage}
        url={previewUrl}
      />

      <FieldGroup
        label="OG Title"
        description="Title shown when shared on social media. Falls back to SEO title."
        trailing={<CharCount value={fields.ogTitle} max={60} />}
      >
        <Input
          value={fields.ogTitle}
          onChange={(e) => update("ogTitle", e.target.value)}
          placeholder={fields.seoTitle || fields.title || "Page title"}
          className="h-9"
        />
      </FieldGroup>

      <FieldGroup
        label="OG Description"
        description="Description shown when shared on social media. Falls back to meta description."
        trailing={<CharCount value={fields.ogDescription} max={160} />}
      >
        <Textarea
          value={fields.ogDescription}
          onChange={(e) => update("ogDescription", e.target.value)}
          placeholder={fields.seoDescription || "Social media description..."}
          rows={3}
          className="text-sm"
        />
      </FieldGroup>

      <FieldGroup label="OG Image">
        <ImagePickerField
          value={fields.ogImageSocial}
          onChange={(url) => update("ogImageSocial", url)}
          placeholder="1200x630px recommended"
        />
      </FieldGroup>

      <FieldGroup
        label="Twitter Card type"
        description="How the card looks on Twitter/X"
      >
        <Select
          value={fields.twitterCard}
          onValueChange={(v) => update("twitterCard", v)}
        >
          <SelectTrigger className="w-full h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="summary">Summary</SelectItem>
            <SelectItem value="summary_large_image">Summary with large image</SelectItem>
          </SelectContent>
        </Select>
      </FieldGroup>
    </div>
  )

  const renderAdvanced = () => (
    <div className="space-y-5">
      <FieldGroup
        label="Custom CSS"
        description="Injected into a <style> tag in the page head"
      >
        <Textarea
          value={fields.customCSS}
          onChange={(e) => update("customCSS", e.target.value)}
          placeholder={`/* Custom styles */\nbody { }`}
          rows={5}
          className="font-mono text-xs leading-relaxed"
        />
      </FieldGroup>

      <FieldGroup
        label="Head scripts"
        description="Custom scripts or meta tags injected before </head>"
      >
        <Textarea
          value={fields.headCode}
          onChange={(e) => update("headCode", e.target.value)}
          placeholder={`<!-- Analytics, meta tags, etc. -->`}
          rows={5}
          className="font-mono text-xs leading-relaxed"
        />
      </FieldGroup>

      <FieldGroup
        label="Body scripts"
        description="Custom scripts injected before </body>"
      >
        <Textarea
          value={fields.bodyCode}
          onChange={(e) => update("bodyCode", e.target.value)}
          placeholder={`<!-- Chat widgets, tracking scripts, etc. -->`}
          rows={5}
          className="font-mono text-xs leading-relaxed"
        />
      </FieldGroup>

      <div className="pt-3 border-t space-y-5">
        <FieldGroup
          label="Page password"
          description="Visitors must enter this password to view the page. Leave empty for no protection."
        >
          <Input
            type="text"
            value={fields.pagePassword}
            onChange={(e) => update("pagePassword", e.target.value)}
            placeholder="Enter a password..."
            className="h-9"
          />
        </FieldGroup>

        <FieldGroup
          label="Redirect URL"
          description="Redirect visitors to this URL instead of showing the page"
        >
          <Input
            value={fields.redirectUrl}
            onChange={(e) => update("redirectUrl", e.target.value)}
            placeholder="https://..."
            className="h-9"
          />
        </FieldGroup>

        <FieldGroup
          label="Cache TTL (seconds)"
          description="How long the page is cached. Leave empty for default."
        >
          <Input
            type="number"
            value={fields.cacheTTL}
            onChange={(e) => update("cacheTTL", e.target.value)}
            placeholder="3600"
            className="h-9"
            min={0}
          />
        </FieldGroup>
      </div>
    </div>
  )

  const TAB_RENDERERS: Record<SettingsTab, () => React.ReactNode> = {
    general: renderGeneral,
    seo: renderSeo,
    social: renderSocial,
    advanced: renderAdvanced,
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col gap-0 p-0 w-[95vw] sm:w-full overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-6 pb-0 space-y-1.5">
          <DialogHeader>
            <DialogTitle className="text-lg">Page Settings</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {pageName || "Untitled page"}
            </DialogDescription>
          </DialogHeader>

          {/* Tab navigation */}
          <div className="flex gap-1 border-b -mx-6 px-6">
            {TABS.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium transition-colors relative",
                    isActive
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-foreground rounded-t-full" />
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Scrollable content */}
        <ScrollArea className="flex-1 min-h-0">
          <div className="px-6 py-5">
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              TAB_RENDERERS[activeTab]()
            )}
          </div>
        </ScrollArea>

        {/* Footer with save */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t bg-muted/30">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving || loading}>
            {saving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Save changes
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
