"use client"

import { Globe, ExternalLink } from "lucide-react"
import { cn } from "@/lib/utils"

interface SeoPreviewCardProps {
  title: string
  description: string
  url: string
  ogImage?: string
}

export function SeoPreviewCard({ title, description, url, ogImage }: SeoPreviewCardProps) {
  return (
    <div className="space-y-4">
      {/* Google Search Preview */}
      <div>
        <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
          <Globe className="h-3 w-3" />
          Google Search Preview
        </p>
        <div className="rounded-lg border border-border/60 bg-white dark:bg-zinc-950 p-4 space-y-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/30">
              <Globe className="h-3 w-3 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs text-muted-foreground truncate">{url || "https://example.com"}</span>
            </div>
          </div>
          <p
            className={cn(
              "text-lg leading-tight truncate",
              title
                ? "text-[#1a0dab] dark:text-blue-400"
                : "text-muted-foreground/50 italic"
            )}
          >
            {title || "Page Title"}
          </p>
          <p
            className={cn(
              "text-sm line-clamp-2",
              description
                ? "text-[#545454] dark:text-zinc-400"
                : "text-muted-foreground/40 italic"
            )}
          >
            {description || "Add a meta description to see a preview here..."}
          </p>
        </div>
      </div>

      {/* Social Media Card Preview */}
      <div>
        <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
          <ExternalLink className="h-3 w-3" />
          Social Media Preview
        </p>
        <div className="rounded-lg border border-border/60 overflow-hidden bg-white dark:bg-zinc-950">
          {/* OG Image area */}
          <div
            className={cn(
              "w-full h-[160px] flex items-center justify-center",
              ogImage ? "" : "bg-muted/50"
            )}
          >
            {ogImage ? (
              <img
                src={ogImage}
                alt="Open Graph preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center">
                <div className="w-12 h-12 rounded-lg bg-muted mx-auto mb-2 flex items-center justify-center">
                  <Globe className="h-5 w-5 text-muted-foreground/50" />
                </div>
                <p className="text-xs text-muted-foreground/50">No OG image set</p>
              </div>
            )}
          </div>

          {/* Card content */}
          <div className="p-3 space-y-1 border-t border-border/40">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider truncate">
              {url ? new URL(url.startsWith("http") ? url : `https://${url}`).hostname : "example.com"}
            </p>
            <p
              className={cn(
                "text-sm font-semibold truncate",
                title ? "text-foreground" : "text-muted-foreground/50 italic"
              )}
            >
              {title || "Page Title"}
            </p>
            <p
              className={cn(
                "text-xs line-clamp-2",
                description ? "text-muted-foreground" : "text-muted-foreground/40 italic"
              )}
            >
              {description || "Add a description to see the social preview..."}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
