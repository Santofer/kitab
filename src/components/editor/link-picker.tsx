"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import {
  Link2,
  FileText,
  Mail,
  Phone,
  Hash,
  ExternalLink,
} from "lucide-react"

// ─── Types ───────────────────────────────────────────────────────────

interface LinkPickerProps {
  value: string
  onChange: (href: string) => void
  siteId?: string
  showPagePicker?: boolean
}

type LinkType = "url" | "page" | "email" | "phone" | "anchor"

interface SitePage {
  id: string
  title: string
  slug: string
}

// ─── Helpers ─────────────────────────────────────────────────────────

function detectLinkType(value: string): LinkType {
  if (!value) return "url"
  if (value.startsWith("mailto:")) return "email"
  if (value.startsWith("tel:")) return "phone"
  if (value.startsWith("#")) return "anchor"
  if (value.startsWith("/") && !value.startsWith("//")) return "page"
  return "url"
}

function extractValue(value: string, type: LinkType): string {
  switch (type) {
    case "email":
      return value.replace(/^mailto:/, "")
    case "phone":
      return value.replace(/^tel:/, "")
    case "anchor":
      return value.replace(/^#/, "")
    case "page":
      return value
    default:
      return value
  }
}

function buildHref(raw: string, type: LinkType): string {
  if (!raw) return ""
  switch (type) {
    case "email":
      return "mailto:" + raw.replace(/^mailto:/, "")
    case "phone":
      return "tel:" + raw.replace(/^tel:/, "")
    case "anchor":
      return "#" + raw.replace(/^#/, "")
    case "page":
    case "url":
    default:
      return raw
  }
}

// ─── Tab icon map ────────────────────────────────────────────────────

const TAB_ICONS: Record<LinkType, typeof Link2> = {
  url: ExternalLink,
  page: FileText,
  email: Mail,
  phone: Phone,
  anchor: Hash,
}

// ─── Component ───────────────────────────────────────────────────────

export function LinkPicker({
  value,
  onChange,
  siteId,
  showPagePicker = false,
}: LinkPickerProps) {
  const [open, setOpen] = useState(false)
  const [pages, setPages] = useState<SitePage[]>([])
  const [loadingPages, setLoadingPages] = useState(false)

  const detectedType = useMemo(() => detectLinkType(value), [value])
  const [activeTab, setActiveTab] = useState<LinkType>(detectedType)

  // Local input states for each tab
  const [urlInput, setUrlInput] = useState("")
  const [emailInput, setEmailInput] = useState("")
  const [phoneInput, setPhoneInput] = useState("")
  const [anchorInput, setAnchorInput] = useState("")
  const [selectedPage, setSelectedPage] = useState("")

  // Sync local state when value changes externally
  useEffect(() => {
    const type = detectLinkType(value)
    setActiveTab(type)
    const raw = extractValue(value, type)

    switch (type) {
      case "url":
        setUrlInput(raw)
        break
      case "email":
        setEmailInput(raw)
        break
      case "phone":
        setPhoneInput(raw)
        break
      case "anchor":
        setAnchorInput(raw)
        break
      case "page":
        setSelectedPage(raw)
        break
    }
  }, [value])

  // Fetch pages list when siteId is provided
  useEffect(() => {
    if (!siteId || !showPagePicker) return

    let cancelled = false
    setLoadingPages(true)

    fetch("/api/pages?siteId=" + encodeURIComponent(siteId))
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch pages")
        return res.json()
      })
      .then((data: SitePage[]) => {
        if (!cancelled) setPages(data)
      })
      .catch(() => {
        // silently fail
      })
      .finally(() => {
        if (!cancelled) setLoadingPages(false)
      })

    return () => {
      cancelled = true
    }
  }, [siteId, showPagePicker])

  const commit = useCallback(
    (raw: string, type: LinkType) => {
      onChange(buildHref(raw, type))
    },
    [onChange]
  )

  const displayValue = value
    ? value.length > 32
      ? value.slice(0, 32) + "\u2026"
      : value
    : "No link"

  const tabs: LinkType[] = showPagePicker
    ? ["url", "page", "email", "phone", "anchor"]
    : ["url", "email", "phone", "anchor"]

  return (
    <div className="flex flex-col gap-1">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={cn(
              "flex items-center gap-1.5 h-6 rounded-md border px-2",
              "border-border/50 bg-muted/30 hover:bg-muted/60",
              "text-[10px] text-foreground transition-colors",
              "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring/30"
            )}
          >
            <Link2 className="size-3 shrink-0 text-muted-foreground" />
            <span className="truncate text-muted-foreground">
              {displayValue}
            </span>
          </button>
        </PopoverTrigger>

        <PopoverContent
          side="left"
          align="start"
          className="w-[300px] p-0"
          onCloseAutoFocus={(e) => e.preventDefault()}
        >
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as LinkType)}
            className="gap-0"
          >
            <TabsList className="h-8 w-full rounded-none border-b border-border/50 bg-muted/30 p-0">
              {tabs.map((tab) => {
                const Icon = TAB_ICONS[tab]
                return (
                  <TabsTrigger
                    key={tab}
                    value={tab}
                    className="h-full flex-1 rounded-none border-0 px-1 text-[10px] capitalize data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                  >
                    <Icon className="size-3" />
                    <span className="hidden sm:inline">{tab}</span>
                  </TabsTrigger>
                )
              })}
            </TabsList>

            {/* URL tab */}
            <TabsContent value="url" className="p-3 pt-2.5">
              <div className="flex flex-col gap-1.5">
                <Label className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  URL
                </Label>
                <Input
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onBlur={() => commit(urlInput, "url")}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      commit(urlInput, "url")
                      setOpen(false)
                    }
                  }}
                  placeholder="https://example.com"
                  className={cn(
                    "h-7 rounded-md border-border/50 bg-muted/50 px-2 text-[11px] shadow-none",
                    "focus-visible:ring-1 focus-visible:ring-ring/30 focus-visible:border-ring"
                  )}
                />
                <p className="text-[10px] text-muted-foreground">
                  Enter a full URL including https://
                </p>
              </div>
            </TabsContent>

            {/* Page tab */}
            {showPagePicker && (
              <TabsContent value="page" className="p-3 pt-2.5">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    Page
                  </Label>
                  {loadingPages ? (
                    <div className="flex h-7 items-center px-2 text-[10px] text-muted-foreground">
                      Loading pages...
                    </div>
                  ) : pages.length === 0 ? (
                    <div className="flex h-7 items-center px-2 text-[10px] text-muted-foreground">
                      No pages found
                    </div>
                  ) : (
                    <Select
                      value={selectedPage}
                      onValueChange={(slug) => {
                        setSelectedPage(slug)
                        commit(slug, "page")
                      }}
                    >
                      <SelectTrigger
                        className={cn(
                          "h-7 rounded-md border-border/50 bg-muted/50 px-2 text-[11px] shadow-none",
                          "focus:ring-1 focus:ring-ring/30"
                        )}
                      >
                        <SelectValue placeholder="Select a page" />
                      </SelectTrigger>
                      <SelectContent>
                        {pages.map((page) => (
                          <SelectItem
                            key={page.id}
                            value={"/" + page.slug}
                            className="text-[11px]"
                          >
                            <div className="flex items-center gap-2">
                              <FileText className="size-3 shrink-0 text-muted-foreground" />
                              <span>{page.title}</span>
                              <span className="text-[10px] text-muted-foreground">
                                /{page.slug}
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  <p className="text-[10px] text-muted-foreground">
                    Link to another page in this site
                  </p>
                </div>
              </TabsContent>
            )}

            {/* Email tab */}
            <TabsContent value="email" className="p-3 pt-2.5">
              <div className="flex flex-col gap-1.5">
                <Label className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Email address
                </Label>
                <Input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  onBlur={() => commit(emailInput, "email")}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      commit(emailInput, "email")
                      setOpen(false)
                    }
                  }}
                  placeholder="hello@example.com"
                  className={cn(
                    "h-7 rounded-md border-border/50 bg-muted/50 px-2 text-[11px] shadow-none",
                    "focus-visible:ring-1 focus-visible:ring-ring/30 focus-visible:border-ring"
                  )}
                />
                <p className="text-[10px] text-muted-foreground">
                  Opens the user&apos;s email client
                </p>
              </div>
            </TabsContent>

            {/* Phone tab */}
            <TabsContent value="phone" className="p-3 pt-2.5">
              <div className="flex flex-col gap-1.5">
                <Label className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Phone number
                </Label>
                <Input
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  onBlur={() => commit(phoneInput, "phone")}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      commit(phoneInput, "phone")
                      setOpen(false)
                    }
                  }}
                  placeholder="+1 (555) 123-4567"
                  className={cn(
                    "h-7 rounded-md border-border/50 bg-muted/50 px-2 text-[11px] shadow-none",
                    "focus-visible:ring-1 focus-visible:ring-ring/30 focus-visible:border-ring"
                  )}
                />
                <p className="text-[10px] text-muted-foreground">
                  Opens the user&apos;s phone dialer
                </p>
              </div>
            </TabsContent>

            {/* Anchor tab */}
            <TabsContent value="anchor" className="p-3 pt-2.5">
              <div className="flex flex-col gap-1.5">
                <Label className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Section ID
                </Label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-muted-foreground">
                    #
                  </span>
                  <Input
                    value={anchorInput}
                    onChange={(e) => setAnchorInput(e.target.value)}
                    onBlur={() => commit(anchorInput, "anchor")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        commit(anchorInput, "anchor")
                        setOpen(false)
                      }
                    }}
                    placeholder="section-id"
                    className={cn(
                      "h-7 rounded-md border-border/50 bg-muted/50 pl-5 pr-2 text-[11px] shadow-none",
                      "focus-visible:ring-1 focus-visible:ring-ring/30 focus-visible:border-ring"
                    )}
                  />
                </div>
                <p className="text-[10px] text-muted-foreground">
                  Scroll to a section on the same page
                </p>
              </div>
            </TabsContent>
          </Tabs>

          {/* Footer: clear button */}
          {value && (
            <div className="border-t border-border/50 px-3 py-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  onChange("")
                  setUrlInput("")
                  setEmailInput("")
                  setPhoneInput("")
                  setAnchorInput("")
                  setSelectedPage("")
                  setOpen(false)
                }}
                className="h-6 w-full text-[10px] text-muted-foreground hover:text-destructive"
              >
                Remove link
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>
    </div>
  )
}
