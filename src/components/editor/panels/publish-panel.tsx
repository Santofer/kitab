"use client"

import { useState, useEffect, useCallback } from "react"
import { useEditorStore } from "@/stores/editor-store"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { SeoPreviewCard } from "./seo-preview-card"
import {
  Globe,
  Code,
  Search,
  FileText,
  Loader2,
  Check,
  ChevronDown,
  ChevronRight,
  AlertCircle,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

interface PublishPanelProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface PageData {
  id: string
  title: string
  slug: string
  description: string | null
  isPublished: boolean
  publishedAt: string | null
  seoTitle: string | null
  seoDescription: string | null
  ogImage: string | null
  headCode: string | null
  bodyCode: string | null
  site?: {
    id: string
    name: string
    slug: string
  }
}

type PublishStatus = "draft" | "published" | "pending"

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // remove diacritics
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
}

function CharCount({ value, max }: { value: string; max: number }) {
  const len = value.length
  return (
    <span
      className={cn(
        "text-[11px] tabular-nums",
        len === 0
          ? "text-muted-foreground"
          : len <= max * 0.8
            ? "text-emerald-600"
            : len <= max
              ? "text-amber-500"
              : "text-red-500"
      )}
    >
      {len}/{max}
    </span>
  )
}

function CollapsibleSection({
  title,
  icon: Icon,
  defaultOpen = false,
  children,
}: {
  title: string
  icon: React.ComponentType<{ className?: string }>
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="border border-border/50 rounded-lg overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 w-full px-4 py-3 text-sm font-medium hover:bg-muted/30 transition-colors"
      >
        <Icon className="h-4 w-4 text-muted-foreground" />
        <span className="flex-1 text-left">{title}</span>
        {open ? (
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
        )}
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-4 border-t border-border/30">
          <div className="pt-4">{children}</div>
        </div>
      )}
    </div>
  )
}

export function PublishPanel({ open, onOpenChange }: PublishPanelProps) {
  const pageId = useEditorStore((s) => s.pageId)
  const siteId = useEditorStore((s) => s.siteId)
  const saveStatus = useEditorStore((s) => s.saveStatus)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  // Form state
  const [title, setTitle] = useState("")
  const [slug, setSlug] = useState("")
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false)
  const [description, setDescription] = useState("")
  const [isPublished, setIsPublished] = useState(false)
  const [publishedAt, setPublishedAt] = useState<string | null>(null)

  // SEO state
  const [seoTitle, setSeoTitle] = useState("")
  const [seoDescription, setSeoDescription] = useState("")
  const [ogImage, setOgImage] = useState("")

  // Custom code state
  const [headCode, setHeadCode] = useState("")
  const [bodyCode, setBodyCode] = useState("")

  // Site info for URL building
  const [siteDomain, setSiteDomain] = useState("")

  // Derived publish status
  const publishStatus: PublishStatus = !isPublished
    ? "draft"
    : saveStatus === "unsaved"
      ? "pending"
      : "published"

  // Fetch page data on mount
  useEffect(() => {
    if (!open || !pageId) return

    setLoading(true)
    fetch(`/api/pages/${pageId}`)
      .then((r) => {
        if (!r.ok) throw new Error("Failed to fetch page")
        return r.json()
      })
      .then((data: PageData) => {
        setTitle(data.title || "")
        setSlug(data.slug || "")
        setDescription(data.description || "")
        setIsPublished(data.isPublished || false)
        setPublishedAt(data.publishedAt || null)
        setSeoTitle(data.seoTitle || "")
        setSeoDescription(data.seoDescription || "")
        setOgImage(data.ogImage || "")
        setHeadCode(data.headCode || "")
        setBodyCode(data.bodyCode || "")
        setSlugManuallyEdited(true) // don't auto-generate after load

        if (data.site?.slug) {
          const baseDomain = process.env.NEXT_PUBLIC_SITE_DOMAIN || "localhost"
          setSiteDomain(`${data.site.slug}.${baseDomain}`)
        }
      })
      .catch((err) => {
        console.error("PublishPanel: fetch error", err)
        toast.error("Error loading page information")
      })
      .finally(() => setLoading(false))
  }, [open, pageId])

  // Auto-generate slug from title
  const handleTitleChange = useCallback(
    (newTitle: string) => {
      setTitle(newTitle)
      if (!slugManuallyEdited) {
        setSlug(slugify(newTitle))
      }
    },
    [slugManuallyEdited]
  )

  const handleSlugChange = useCallback((newSlug: string) => {
    setSlugManuallyEdited(true)
    setSlug(slugify(newSlug))
  }, [])

  // Build preview URL
  const previewUrl = siteDomain
    ? `https://${siteDomain}/${slug === "index" ? "" : slug}`
    : `https://example.com/${slug}`

  // Save handler
  const handleSave = useCallback(async () => {
    if (!pageId || saving) return
    setSaving(true)

    try {
      const body: Record<string, unknown> = {
        title: title || undefined,
        slug: slug || undefined,
        description: description || null,
        isPublished,
        seoTitle: seoTitle || null,
        seoDescription: seoDescription || null,
        ogImage: ogImage || null,
        headCode: headCode || null,
        bodyCode: bodyCode || null,
      }

      const res = await fetch(`/api/pages/${pageId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      if (res.ok) {
        const data = await res.json()
        setPublishedAt(data.publishedAt || publishedAt)
        setIsPublished(data.isPublished)
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
        toast.success(
          isPublished
            ? "Page published and updated"
            : "Changes saved"
        )
      } else {
        const errData = await res.json().catch(() => null)
        toast.error(errData?.error || "Error saving")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setSaving(false)
    }
  }, [
    pageId,
    saving,
    title,
    slug,
    description,
    isPublished,
    seoTitle,
    seoDescription,
    ogImage,
    headCode,
    bodyCode,
    publishedAt,
  ])

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-[440px] p-0 flex flex-col"
      >
        {/* Header */}
        <SheetHeader className="px-6 pt-6 pb-0">
          <SheetTitle className="flex items-center gap-2 text-base">
            <Globe className="h-4.5 w-4.5" />
            Publish Settings
          </SheetTitle>
          <SheetDescription className="text-xs">
            Configure page details, SEO, and publish options.
          </SheetDescription>
        </SheetHeader>

        {/* Content */}
        <ScrollArea className="flex-1 px-6">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="space-y-4 py-4">
              {/* ===== Page Settings ===== */}
              <CollapsibleSection
                title="Page Settings"
                icon={FileText}
                defaultOpen={true}
              >
                {/* Title */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">
                    Page Title
                  </Label>
                  <Input
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="My Page"
                    className="h-9"
                  />
                </div>

                {/* Slug */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">
                    URL Slug
                  </Label>
                  <div className="flex items-center gap-0">
                    <span className="inline-flex items-center h-9 px-2.5 rounded-l-md border border-r-0 border-input bg-muted text-xs text-muted-foreground whitworkspace-nowrap">
                      /
                    </span>
                    <Input
                      value={slug}
                      onChange={(e) => handleSlugChange(e.target.value)}
                      placeholder="my-page"
                      className="h-9 rounded-l-none"
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {previewUrl}
                  </p>
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">
                    Page Description
                  </Label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="A brief description of this page..."
                    rows={3}
                    className="resize-none"
                  />
                </div>

                {/* Published toggle */}
                <div className="flex items-center justify-between pt-1">
                  <div className="space-y-0.5">
                    <Label className="text-xs font-medium">Published</Label>
                    <p className="text-[11px] text-muted-foreground">
                      Make this page visible to visitors
                    </p>
                  </div>
                  <Switch
                    checked={isPublished}
                    onCheckedChange={setIsPublished}
                  />
                </div>
              </CollapsibleSection>

              {/* ===== SEO ===== */}
              <CollapsibleSection title="SEO" icon={Search} defaultOpen={false}>
                {/* Meta title */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs text-muted-foreground">
                      Meta Title
                    </Label>
                    <CharCount value={seoTitle} max={60} />
                  </div>
                  <Input
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder="SEO title (defaults to page title)"
                    maxLength={70}
                    className="h-9"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Recommended: 50-60 characters
                  </p>
                </div>

                {/* Meta description */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs text-muted-foreground">
                      Meta Description
                    </Label>
                    <CharCount value={seoDescription} max={160} />
                  </div>
                  <Textarea
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    placeholder="Describe this page for search engines..."
                    maxLength={200}
                    rows={3}
                    className="resize-none"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Recommended: 120-160 characters
                  </p>
                </div>

                {/* OG Image */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">
                    Open Graph Image URL
                  </Label>
                  <Input
                    value={ogImage}
                    onChange={(e) => setOgImage(e.target.value)}
                    placeholder="https://example.com/og-image.jpg"
                    className="h-9"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Recommended size: 1200 x 630 pixels
                  </p>
                </div>

                {/* Previews */}
                <Separator className="my-2" />
                <SeoPreviewCard
                  title={seoTitle || title}
                  description={seoDescription || description}
                  url={previewUrl}
                  ogImage={ogImage || undefined}
                />
              </CollapsibleSection>

              {/* ===== Custom Code ===== */}
              <CollapsibleSection
                title="Custom Code"
                icon={Code}
                defaultOpen={false}
              >
                {/* Head code */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">
                    Head Code
                  </Label>
                  <Textarea
                    value={headCode}
                    onChange={(e) => setHeadCode(e.target.value)}
                    placeholder={"<!-- Custom CSS, JS, or meta tags -->\n<style>\n  /* your styles */\n</style>"}
                    rows={5}
                    className="resize-none font-mono text-xs"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Injected into the {"<head>"} section. Use for custom CSS,
                    analytics scripts, or meta tags.
                  </p>
                </div>

                {/* Body code */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">
                    Body Code
                  </Label>
                  <Textarea
                    value={bodyCode}
                    onChange={(e) => setBodyCode(e.target.value)}
                    placeholder={"<!-- Custom HTML before </body> -->\n<script>\n  // your script\n</script>"}
                    rows={5}
                    className="resize-none font-mono text-xs"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Injected before {"</body>"}. Use for tracking scripts or
                    custom widgets.
                  </p>
                </div>

                {/* Warning */}
                <div className="flex items-start gap-2 rounded-md bg-amber-500/10 border border-amber-500/20 p-3">
                  <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                  <p className="text-[11px] text-amber-600 dark:text-amber-400">
                    Custom code is injected as-is. Ensure it does not break the
                    page layout or introduce security vulnerabilities.
                  </p>
                </div>
              </CollapsibleSection>
            </div>
          )}
        </ScrollArea>

        {/* Footer */}
        <SheetFooter className="px-6 py-4 border-t border-border/50">
          <div className="flex flex-col gap-3 w-full">
            {/* Status indicator */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "inline-block h-2 w-2 rounded-full",
                    publishStatus === "published" && "bg-emerald-500",
                    publishStatus === "draft" && "bg-amber-500",
                    publishStatus === "pending" && "bg-blue-500"
                  )}
                />
                <span className="text-xs text-muted-foreground">
                  {publishStatus === "published" && "Published"}
                  {publishStatus === "draft" && "Draft"}
                  {publishStatus === "pending" && "Changes pending"}
                </span>
              </div>
              {publishedAt && (
                <span className="text-[11px] text-muted-foreground">
                  Last published:{" "}
                  {new Date(publishedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              )}
            </div>

            {/* Publish button */}
            <Button
              onClick={handleSave}
              disabled={saving || loading}
              className={cn(
                "w-full h-10 font-medium gap-2 rounded-lg shadow-md transition-all",
                isPublished
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/20"
                  : "bg-foreground text-background hover:bg-foreground/90"
              )}
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : saved ? (
                <Check className="h-4 w-4" />
              ) : (
                <Globe className="h-4 w-4" />
              )}
              {saving
                ? "Saving..."
                : saved
                  ? "Saved!"
                  : isPublished
                    ? "Publish Changes"
                    : "Save as Draft"}
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
