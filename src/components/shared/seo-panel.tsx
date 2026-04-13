"use client"

import { useState, useMemo } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Globe, Search, CheckCircle2, AlertTriangle, XCircle, Sparkles, Loader2 } from "lucide-react"
import { ImagePickerField } from "@/components/editor/shared/image-picker"
import { auditSeo, type SeoAuditResult } from "@/lib/seo-audit"
import { cn } from "@/lib/utils"

export type SeoFields = {
  seoTitle: string
  seoDescription: string
  focusKeyword: string
  slug: string
  canonicalUrl: string
  ogImage: string
  robotsIndex: boolean
  robotsFollow: boolean
}

interface SeoPanelProps {
  fields: SeoFields
  onChange: (fields: SeoFields) => void
  siteUrl?: string
  content?: string | null
  pageTitle?: string
}

function AIGenerateSeoButton({
  field,
  pageTitle,
  content,
  onGenerate,
}: {
  field: "title" | "description"
  pageTitle?: string
  content?: string | null
  onGenerate: (text: string) => void
}) {
  const [loading, setLoading] = useState(false)

  const handleGenerate = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/ai/generate-seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pageTitle, pageContent: content, field }),
      })
      if (res.ok) {
        const data = await res.json()
        if (data.text) onGenerate(data.text)
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleGenerate}
      disabled={loading}
      className="inline-flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
      title={`Generate with AI`}
    >
      {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
      IA
    </button>
  )
}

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

function SerpPreview({
  title,
  url,
  description,
}: {
  title: string
  url: string
  description: string
}) {
  return (
    <div className="rounded-lg border bg-white p-4 space-y-1">
      <p className="text-xs text-muted-foreground flex items-center gap-1">
        <Globe className="h-3 w-3" />
        Preview Google
      </p>
      <p className="text-[#1a0dab] text-lg leading-tight truncate">
        {title || "Titre of the page"}
      </p>
      <p className="text-[#006621] text-sm truncate">
        {url || "https://example.com/page"}
      </p>
      <p className="text-[#545454] text-sm line-clamp-2">
        {description || "Add a meta description to see the preview here..."}
      </p>
    </div>
  )
}

function AuditSection({ audit }: { audit: SeoAuditResult }) {
  const scoreColor =
    audit.level === "good"
      ? "text-green-600 border-green-200 bg-green-50"
      : audit.level === "warning"
        ? "text-orange-600 border-orange-200 bg-orange-50"
        : "text-red-600 border-red-200 bg-red-50"

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "flex items-center justify-center w-12 h-12 rounded-full border-2 font-bold text-lg",
            scoreColor
          )}
        >
          {audit.score}
        </div>
        <div>
          <p className="text-sm font-medium">Score SEO</p>
          <p className="text-xs text-muted-foreground">
            {audit.level === "good"
              ? "Bon travail !"
              : audit.level === "warning"
                ? "Can be improved"
                : "Needs corrections"}
          </p>
        </div>
      </div>

      <div className="space-y-1.5">
        {audit.checks.map((check) => (
          <div key={check.id} className="flex items-start gap-2 text-sm">
            {check.status === "pass" ? (
              <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
            ) : check.status === "warning" ? (
              <AlertTriangle className="h-4 w-4 text-orange-500 mt-0.5 shrink-0" />
            ) : (
              <XCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
            )}
            <span className="text-muted-foreground">{check.message}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function SeoPanel({ fields, onChange, siteUrl, content, pageTitle }: SeoPanelProps) {
  const [activeTab, setActiveTab] = useState<"seo" | "audit">("seo")

  const update = (key: keyof SeoFields, value: string | boolean) => {
    onChange({ ...fields, [key]: value })
  }

  const audit = useMemo(
    () =>
      auditSeo({
        seoTitle: fields.seoTitle,
        seoDescription: fields.seoDescription,
        focusKeyword: fields.focusKeyword,
        content: content,
        slug: fields.slug,
        ogImage: fields.ogImage,
        canonicalUrl: fields.canonicalUrl,
      }),
    [fields.seoTitle, fields.seoDescription, fields.focusKeyword, content, fields.slug, fields.ogImage, fields.canonicalUrl]
  )

  const previewUrl = siteUrl
    ? `${siteUrl}/${fields.slug}`
    : `https://example.com/${fields.slug}`

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-lg bg-muted">
        <button
          type="button"
          onClick={() => setActiveTab("seo")}
          className={cn(
            "flex-1 text-sm font-medium py-1.5 rounded-md transition-colors",
            activeTab === "seo"
              ? "bg-background shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Search className="h-3.5 w-3.5 inline mr-1" />
          SEO
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("audit")}
          className={cn(
            "flex-1 text-sm font-medium py-1.5 rounded-md transition-colors",
            activeTab === "audit"
              ? "bg-background shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <span
            className={cn(
              "inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold mr-1",
              audit.level === "good"
                ? "bg-green-100 text-green-700"
                : audit.level === "warning"
                  ? "bg-orange-100 text-orange-700"
                  : "bg-red-100 text-red-700"
            )}
          >
            {audit.score}
          </span>
          Audit
        </button>
      </div>

      {activeTab === "seo" ? (
        <div className="space-y-4">
          {/* SERP Preview */}
          <SerpPreview
            title={fields.seoTitle}
            url={previewUrl}
            description={fields.seoDescription}
          />

          {/* SEO Title */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Label className="text-xs">Titre SEO</Label>
                <AIGenerateSeoButton
                  field="title"
                  pageTitle={pageTitle}
                  content={content}
                  onGenerate={(text) => update("seoTitle", text)}
                />
              </div>
              <CharCounter value={fields.seoTitle} max={60} />
            </div>
            <Input
              value={fields.seoTitle}
              onChange={(e) => update("seoTitle", e.target.value)}
              placeholder="Titre pour les moteurs de recherche"
              maxLength={70}
            />
          </div>

          {/* SEO Description */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Label className="text-xs">Meta Description</Label>
                <AIGenerateSeoButton
                  field="description"
                  pageTitle={pageTitle}
                  content={content}
                  onGenerate={(text) => update("seoDescription", text)}
                />
              </div>
              <CharCounter value={fields.seoDescription} max={160} />
            </div>
            <Textarea
              value={fields.seoDescription}
              onChange={(e) => update("seoDescription", e.target.value)}
              placeholder="Description pour les moteurs de recherche"
              maxLength={200}
              rows={3}
            />
          </div>

          {/* Focus Keyword */}
          <div className="space-y-1.5">
            <Label className="text-xs">Focus keyword</Label>
            <Input
              value={fields.focusKeyword}
              onChange={(e) => update("focusKeyword", e.target.value)}
              placeholder="ex: agence web maroc"
            />
          </div>

          {/* Slug */}
          <div className="space-y-1.5">
            <Label className="text-xs">Slug (URL)</Label>
            <Input
              value={fields.slug}
              onChange={(e) => update("slug", e.target.value)}
              placeholder="mon-article"
            />
          </div>

          {/* Canonical URL */}
          <div className="space-y-1.5">
            <Label className="text-xs">URL canonique</Label>
            <Input
              value={fields.canonicalUrl}
              onChange={(e) => update("canonicalUrl", e.target.value)}
              placeholder="https://..."
            />
            <p className="text-[11px] text-muted-foreground">
              Leave empty to use the default URL
            </p>
          </div>

          {/* OG Image */}
          <div className="space-y-1.5">
            <ImagePickerField
              value={fields.ogImage}
              onChange={(url) => update("ogImage", url)}
              label="Image Open Graph"
              placeholder="Upload or select an image"
            />
          </div>

          {/* Robots */}
          <div className="space-y-3 pt-2 border-t">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Indexation
            </p>
            <div className="flex items-center justify-between">
              <Label className="text-xs">Autoriser l&apos;indexation</Label>
              <Switch
                checked={fields.robotsIndex}
                onCheckedChange={(v) => update("robotsIndex", v)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label className="text-xs">Autoriser le suivi des liens</Label>
              <Switch
                checked={fields.robotsFollow}
                onCheckedChange={(v) => update("robotsFollow", v)}
              />
            </div>
          </div>
        </div>
      ) : (
        <AuditSection audit={audit} />
      )}
    </div>
  )
}
