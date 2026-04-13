"use client"

import { usePathname, useParams } from "next/navigation"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { FileText, Settings, ImageIcon, Inbox, BarChart3, Database } from "lucide-react"

const siteNavItems = [
  { title: "Pages", href: "pages", icon: FileText },
  { title: "Content", href: "content", icon: Database, matchPaths: ["content", "blog", "portfolio", "services", "testimonials", "faq", "navigation"] },
  { title: "Medias", href: "media", icon: ImageIcon },
  { title: "Forms", href: "forms", icon: Inbox },
  { title: "Analytics", href: "analytics", icon: BarChart3 },
  { title: "Settings", href: "settings", icon: Settings, matchPaths: ["settings", "translations"] },
]

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const params = useParams()
  const siteId = params.siteId as string

  return (
    <div className="space-y-6">
      {/* Site Sub-Navigation */}
      <nav className="flex gap-1.5 border-b border-border/40 pb-3 overflow-x-auto scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
        {siteNavItems.map((item) => {
          const href = `/sites/${siteId}/${item.href}`
          const matchPaths = (item as { matchPaths?: string[] }).matchPaths
          const isActive = matchPaths
            ? matchPaths.some((p) => pathname.includes(`/sites/${siteId}/${p}`))
            : pathname.startsWith(href)
          return (
            <Link
              key={item.href}
              href={href}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm transition-colors shrink-0 whitworkspace-nowrap",
                isActive
                  ? "bg-foreground text-background font-medium"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span>{item.title}</span>
            </Link>
          )
        })}
      </nav>

      {/* Content */}
      {children}
    </div>
  )
}
