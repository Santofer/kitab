"use client"

import { useState, useEffect, useCallback } from "react"
import { useSession } from "next-auth/react"
import { signOut } from "next-auth/react"
import { usePathname } from "next/navigation"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { LogOut, Settings, User, Search, ChevronRight, Command } from "lucide-react"
import Link from "next/link"
import { CommandPalette } from "@/components/shared/command-palette"

// Breadcrumb label mapping
const BREADCRUMB_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  sites: "Sites",
  media: "Media Library",
  settings: "Settings",
  builder: "Editor",
  pages: "Pages",
  editor: "Editor",
  forms: "Formulaires",
  blog: "Blog",
  portfolio: "Portfolio",
  services: "Services",
  translations: "Translations",
  analytics: "Analytics",
}

// Check if a string looks like a CUID / database ID
function looksLikeId(s: string): boolean {
  return /^[a-z0-9]{20,}$/i.test(s)
}

export function AdminTopbar({ children }: { children?: React.ReactNode }) {
  const { data: session } = useSession()
  const pathname = usePathname()
  const [siteNames, setSiteNames] = useState<Record<string, string>>({})

  const initials = session?.user?.name
    ? session.user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U"

  // Extract siteId from path like /sites/<siteId>/...
  const pathParts = pathname.split("/").filter(Boolean)
  const siteIdIndex = pathParts.indexOf("sites") + 1
  const siteId = siteIdIndex > 0 && siteIdIndex < pathParts.length && looksLikeId(pathParts[siteIdIndex])
    ? pathParts[siteIdIndex]
    : null

  // Command palette state
  const [commandOpen, setCommandOpen] = useState(false)

  // Keyboard shortcut: Cmd+K / Ctrl+K
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "k") {
      e.preventDefault()
      setCommandOpen((prev) => !prev)
    }
  }, [])

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [handleKeyDown])

  // Fetch site name when we detect a siteId in the URL
  useEffect(() => {
    if (!siteId || siteNames[siteId]) return
    fetch(`/api/sites/${siteId}`)
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data?.name) {
          setSiteNames((prev) => ({ ...prev, [siteId]: data.name }))
        }
      })
      .catch(() => {})
  }, [siteId, siteNames])

  // Build breadcrumb segments
  const segments = pathname
    .split("/")
    .filter(Boolean)
    .slice(0, 3) // Max 3 levels deep
    .map((segment, index, arr) => ({
      label: BREADCRUMB_LABELS[segment] || siteNames[segment] || (looksLikeId(segment) ? "..." : decodeURIComponent(segment)),
      href: "/" + arr.slice(0, index + 1).join("/"),
      isLast: index === arr.length - 1,
    }))

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b border-border/30 bg-background/80 backdrop-blur-xl px-6">
      {children}

      {/* Breadcrumb */}
      <nav className="hidden md:flex items-center gap-1.5 text-sm">
        {segments.map((seg, i) => (
          <span key={seg.href} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="h-3 w-3 text-muted-foreground/40" />}
            {seg.isLast ? (
              <span className="font-semibold text-foreground">{seg.label}</span>
            ) : (
              <Link
                href={seg.href}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                {seg.label}
              </Link>
            )}
          </span>
        ))}
      </nav>

      <div className="flex-1" />

      {/* Search bar */}
      <button
        onClick={() => setCommandOpen(true)}
        className="hidden md:flex items-center gap-2 h-8 px-3 rounded-lg bg-muted/50 border border-border/50 text-muted-foreground hover:border-border hover:bg-muted transition-colors text-xs"
      >
        <Search className="h-3.5 w-3.5" />
        <span>Rechercher...</span>
        <kbd className="ml-4 flex items-center gap-0.5 rounded border border-border/50 bg-background/80 px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground/60">
          <Command className="h-2.5 w-2.5" />K
        </kbd>
      </button>

      {/* Mobile search */}
      <button
        onClick={() => setCommandOpen(true)}
        className="flex md:hidden h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
      >
        <Search className="h-4 w-4" />
      </button>

      {/* Theme toggle */}
      <ThemeToggle />

      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-2.5 outline-none rounded-lg px-2 py-1.5 hover:bg-accent/50 transition-colors">
          <Avatar className="h-7 w-7 ring-2 ring-border">
            <AvatarFallback className="bg-foreground text-white text-[10px] font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm font-medium hidden md:inline-block">
            {session?.user?.name || "Utilisateur"}
          </span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-semibold">
                {session?.user?.name || "Utilisateur"}
              </p>
              <p className="text-xs text-muted-foreground">
                {session?.user?.email}
              </p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/settings" className="gap-2">
              <User className="h-4 w-4" />
              Mon Profil
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/settings" className="gap-2">
              <Settings className="h-4 w-4" />
              Settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="text-red-400 focus:text-red-400 gap-2"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} siteId={siteId} />
    </header>
  )
}
