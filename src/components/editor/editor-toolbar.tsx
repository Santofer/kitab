"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useEditorStore } from "@/stores/editor-store"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { EditorThemeToggle } from "./editor-theme-toggle"
import { toast } from "sonner"
import {
  ArrowLeft,
  PanelLeft,
  PanelRight,
  ChevronRight,
  Globe,
  GlobeLock,
  Eye,
  ExternalLink,
  Loader2,
  Share2,
  Check,
  Settings,
} from "lucide-react"
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { PublishPanel } from "./panels/publish-panel"
import { PageSettingsDialog } from "./page-settings-dialog"

interface EditorToolbarProps {
  siteName: string
}

export function EditorToolbar({ siteName }: EditorToolbarProps) {
  const router = useRouter()
  const {
    siteId,
    pageId,
    pageName,
    languageCode,
    toggleLeftPanel,
    toggleRightPanel,
    leftPanelOpen,
    rightPanelOpen,
  } = useEditorStore()

  const [isPublished, setIsPublished] = useState<boolean | null>(null)
  const [publishing, setPublishing] = useState(false)
  const [previewing, setPreviewing] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [shared, setShared] = useState(false)
  const [siteStatus, setSiteStatus] = useState<string | null>(null)
  const [siteSubdomain, setSiteSubdomain] = useState<string | null>(null)
  const [siteCustomDomain, setSiteCustomDomain] = useState<string | null>(null)
  const [pageSlug, setPageSlug] = useState<string | null>(null)
  const [publishPanelOpen, setPublishPanelOpen] = useState(false)
  const [pageSettingsOpen, setPageSettingsOpen] = useState(false)

  // Fetch initial publish state + site status + site domains + SEO
  useState(() => {
    if (!pageId) return
    fetch(`/api/pages/${pageId}`)
      .then((r) => r.json())
      .then((data) => {
        if (typeof data.isPublished === "boolean") setIsPublished(data.isPublished)
        if (data.slug) setPageSlug(data.slug)
      })
      .catch(() => {})
    if (siteId) {
      fetch(`/api/sites/${siteId}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.status) setSiteStatus(data.status)
          if (data.subdomain) setSiteSubdomain(data.subdomain)
          if (data.customDomain) setSiteCustomDomain(data.customDomain)
        })
        .catch(() => {})
    }
  })

  const handleBack = () => {
    router.push(`/sites/${siteId}/editor`)
  }

  const getPublicUrl = useCallback(() => {
    if (!pageSlug) return null
    const slug = pageSlug === "index" ? "" : pageSlug
    // Prefer custom domain, then site subdomain
    if (siteCustomDomain) return `https://${siteCustomDomain}/${slug}`
    const siteDomain = process.env.NEXT_PUBLIC_SITE_DOMAIN || window.location.hostname
    if (siteSubdomain) return `https://${siteSubdomain}.${siteDomain}/${slug}`
    return null
  }, [siteSubdomain, siteCustomDomain, pageSlug])

  const handleTogglePublish = useCallback(async () => {
    if (!pageId || publishing) return
    setPublishing(true)
    const newState = !isPublished
    try {
      const res = await fetch(`/api/pages/${pageId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: newState }),
      })
      if (res.ok) {
        const updated = await res.json()
        // Use server response instead of optimistic update
        setIsPublished(typeof updated.isPublished === "boolean" ? updated.isPublished : newState)

        // Auto-publish site if it was in draft
        if (newState && siteStatus === "draft" && siteId) {
          try {
            const siteRes = await fetch(`/api/sites/${siteId}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ status: "published" }),
            })
            if (siteRes.ok) setSiteStatus("published")
          } catch {}
        }
        // Show public URL toast when publishing
        const publicUrl = getPublicUrl()
        if (newState && publicUrl) {
          toast.success("Page published!", {
            description: publicUrl,
            action: { label: "Open", onClick: () => window.open(publicUrl, "_blank") },
            duration: 8000,
          })
        } else {
          toast.success(newState ? "Page published" : "Page unpublished")
        }
      } else {
        const data = await res.json().catch(() => null)
        toast.error(data?.error || "Error publishing page")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setPublishing(false)
    }
  }, [pageId, isPublished, publishing, siteStatus, siteId, getPublicUrl])

  // Returns the preview URL using path-based routing on the main domain.
  // Preview uses path-based routing on the main domain.
  // Only "View Live" uses subdomain/custom domain.
  const getPreviewUrl = useCallback((previewToken: string): string => {
    const slug = pageSlug || "index"
    const origin = window.location.origin
    return `${origin}/site/${slug}?preview=${previewToken}`
  }, [pageSlug])

  const handlePreview = useCallback(async () => {
    if (!pageId || previewing) return
    setPreviewing(true)
    try {
      // Auto-save before preview so the latest content is always shown
      try {
        const document = useEditorStore.getState().getPageDocument()
        const saveRes = await fetch(`/api/pages/${pageId}/save`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ document }),
        })
        if (saveRes.ok) {
          useEditorStore.getState().setSaveStatus("saved")
          useEditorStore.getState().setLastSavedAt(new Date())
        }
      } catch (saveErr) {
        console.warn("Auto-save before preview failed:", saveErr)
        // Continue with preview even if save fails
      }

      const res = await fetch(`/api/pages/${pageId}/preview`, { method: "POST" })
      if (res.ok) {
        const data = await res.json()
        const publicUrl = getPreviewUrl(data.token)
        window.open(publicUrl, "_blank")
      } else if (res.status === 401) {
        toast.error("Session expired — please refresh the page")
      } else {
        const data = await res.json().catch(() => null)
        toast.error(data?.error || "Error generating preview link")
      }
    } catch (err) {
      console.error("Preview error:", err)
      toast.error("Network error — check your connection")
    } finally {
      setPreviewing(false)
    }
  }, [pageId, previewing, getPreviewUrl])

  const handleSharePreview = useCallback(async () => {
    if (!pageId || sharing) return
    setSharing(true)
    try {
      // Auto-save before generating share link
      try {
        const document = useEditorStore.getState().getPageDocument()
        const saveRes = await fetch(`/api/pages/${pageId}/save`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ document }),
        })
        if (saveRes.ok) {
          useEditorStore.getState().setSaveStatus("saved")
          useEditorStore.getState().setLastSavedAt(new Date())
        }
      } catch (saveErr) {
        console.warn("Auto-save before share failed:", saveErr)
      }

      const res = await fetch(`/api/pages/${pageId}/preview`, { method: "POST" })
      if (res.ok) {
        const data = await res.json()
        const publicUrl = getPreviewUrl(data.token)

        // Copy to clipboard with fallback
        try {
          await navigator.clipboard.writeText(publicUrl)
        } catch {
          // Fallback for insecure contexts or when document is not focused
          const textarea = document.createElement("textarea")
          textarea.value = publicUrl
          textarea.style.position = "fixed"
          textarea.style.opacity = "0"
          document.body.appendChild(textarea)
          textarea.select()
          document.execCommand("copy")
          document.body.removeChild(textarea)
        }

        setShared(true)
        setTimeout(() => setShared(false), 2000)
        toast.success("Preview link copied (valid 1h)", {
          description: publicUrl,
          duration: 5000,
        })
      } else if (res.status === 401) {
        toast.error("Session expired — please refresh the page")
      } else {
        const data = await res.json().catch(() => null)
        toast.error(data?.error || "Error generating share link")
      }
    } catch (err) {
      console.error("Share error:", err)
      toast.error("Network error — check your connection")
    } finally {
      setSharing(false)
    }
  }, [pageId, sharing, getPreviewUrl])

  return (
    <div className="grid grid-cols-[auto_1fr_auto] h-14 items-center border-b border-border/60 bg-background px-4 gap-4">
      {/* Left: Back + Page breadcrumb */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={handleBack} className="h-9 w-9">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground">{siteName}</span>
          <ChevronRight className="h-3 w-3 text-muted-foreground/40" />
          <span className="text-sm font-semibold truncate max-w-[200px]">
            {pageName}
          </span>
          {isPublished !== null && (
            <Badge
              variant="outline"
              className={
                isPublished
                  ? "text-[10px] py-0.5 px-2 bg-emerald-500/10 text-emerald-400 border-emerald-500/20 gap-1.5"
                  : "text-[10px] py-0.5 px-2 bg-amber-500/10 text-amber-400 border-amber-500/20 gap-1.5"
              }
            >
              {isPublished ? (
                <><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />Published</>
              ) : (
                <><span className="h-1.5 w-1.5 rounded-full bg-amber-400" />Draft</>
              )}
            </Badge>
          )}
          {languageCode && (
            <Badge
              variant="outline"
              className="text-[9px] py-0 px-1.5 bg-blue-500/10 text-blue-500 border-blue-500/20 uppercase"
            >
              {languageCode}
            </Badge>
          )}
        </div>
      </div>

      {/* Center: Actions */}
      <div className="flex items-center justify-center gap-1">
        {/* Action buttons with tooltips */}
        <div className="flex items-center gap-0.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={handlePreview}
                disabled={previewing}
                className="h-9 w-9"
              >
                {previewing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={8}>Preview</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleSharePreview}
                disabled={sharing}
                className={`h-9 w-9 ${shared ? "text-green-500" : ""}`}
              >
                {sharing ? <Loader2 className="h-4 w-4 animate-spin" /> : shared ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={8}>{shared ? "Copied!" : "Share link"}</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setPageSettingsOpen(true)}
                className="h-9 w-9"
              >
                <Settings className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={8}>Page Settings</TooltipContent>
          </Tooltip>

          {isPublished && (siteSubdomain || siteCustomDomain) && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    const url = getPublicUrl()
                    if (url) window.open(url, "_blank")
                  }}
                  className="h-9 w-9"
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" sideOffset={8}>View live</TooltipContent>
            </Tooltip>
          )}
        </div>

        <Separator orientation="vertical" className="mx-2 h-5" />

        {/* Prominent Publish button — opens the PublishPanel sheet */}
        <Button
          size="sm"
          onClick={() => setPublishPanelOpen(true)}
          className={cn(
            "h-9 px-5 text-sm font-medium gap-1.5 rounded-lg border-0 shadow-md transition-all",
            isPublished
              ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/20"
              : "bg-foreground text-background hover:bg-foreground/90 shadow-sm"
          )}
        >
          {isPublished ? (
            <GlobeLock className="h-3.5 w-3.5" />
          ) : (
            <Globe className="h-3.5 w-3.5" />
          )}
          {isPublished ? "Published" : "Publish"}
        </Button>
      </div>

      {/* Right: Theme + Panel toggles */}
      <div className="flex items-center justify-end gap-2">
        <EditorThemeToggle />

        <Button
          variant={leftPanelOpen ? "secondary" : "ghost"}
          size="icon"
          onClick={toggleLeftPanel}
          className="h-9 w-9"
          title="Elements panel"
        >
          <PanelLeft className="h-4 w-4" />
        </Button>
        <Button
          variant={rightPanelOpen ? "secondary" : "ghost"}
          size="icon"
          onClick={toggleRightPanel}
          className="h-9 w-9"
          title="Style panel"
        >
          <PanelRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Publish Panel Sheet */}
      <PublishPanel open={publishPanelOpen} onOpenChange={setPublishPanelOpen} />

      {/* Page Settings Dialog */}
      <PageSettingsDialog open={pageSettingsOpen} onOpenChange={setPageSettingsOpen} />
    </div>
  )
}
