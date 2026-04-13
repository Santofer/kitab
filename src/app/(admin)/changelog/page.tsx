"use client"

import { Badge } from "@/components/ui/badge"

interface ChangelogEntry {
  version: string
  date: string
  type: "feature" | "fix" | "improvement" | "breaking"
  title: string
  description: string
}

const CHANGELOG: ChangelogEntry[] = [
  {
    version: "2.8.0",
    date: "2026-02-25",
    type: "feature",
    title: "Lottie Animation Element",
    description: "New element type for embedding Lottie JSON animations with loop, autoplay, and speed controls. Full HTML export support.",
  },
  {
    version: "2.8.0",
    date: "2026-02-25",
    type: "feature",
    title: "Gallery Slideshow Mode",
    description: "Grid/flex containers can display children as an auto-advancing slideshow with prev/next arrows and dot indicators.",
  },
  {
    version: "2.8.0",
    date: "2026-02-25",
    type: "feature",
    title: "Accordion & Tabs Editors",
    description: "Edit accordion items and tab items directly in the props panel. Add, remove, and configure interactive elements inline.",
  },
  {
    version: "2.8.0",
    date: "2026-02-25",
    type: "feature",
    title: "Search Bar Expanded Scope",
    description: "Search bar element now searches portfolio projects and services alongside pages and blog posts.",
  },
  {
    version: "2.8.0",
    date: "2026-02-25",
    type: "feature",
    title: "Query Loop Documentation",
    description: "In-panel help dialog with collections reference, field listing, variable binding syntax, and step-by-step examples.",
  },
  {
    version: "2.8.0",
    date: "2026-02-25",
    type: "improvement",
    title: "Admin UX Overhaul",
    description: "All admin list pages now feature zoom sliders, client-side search, scrollable content areas, and compact card grids.",
  },
  {
    version: "2.8.0",
    date: "2026-02-25",
    type: "improvement",
    title: "ACSS Variable Enrichment",
    description: "Added missing transparency variants (trans-40/60/80) and color variants (light-trans, ultra-light-trans, dark-trans, ultra-dark-trans) across all color groups.",
  },
  {
    version: "2.8.0",
    date: "2026-02-25",
    type: "fix",
    title: "GSAP Text Reveal Fix",
    description: "Fixed timing issue causing scroll animations to not trigger. Added DOM readiness check and 5-second fallback visibility.",
  },
  {
    version: "2.8.0",
    date: "2026-02-25",
    type: "fix",
    title: "Feature Alternating Mobile Layout",
    description: "Text column now correctly takes full width on mobile. Fixed flexShrink not resetting in responsive override.",
  },
  {
    version: "2.8.0",
    date: "2026-02-25",
    type: "fix",
    title: "Navigator Auto-Scroll & Media Thumbnails",
    description: "Canvas selection now auto-scrolls the navigator. Media thumbnails use object-contain instead of cropped object-cover.",
  },
  {
    version: "2.7.0",
    date: "2026-02-24",
    type: "feature",
    title: "Navbar CTA Button",
    description: "Toggle a CTA button on the navbar element with customizable text, link, and style (Fill, Outline, Ghost). Appears in desktop and all mobile menu variants.",
  },
  {
    version: "2.7.0",
    date: "2026-02-24",
    type: "feature",
    title: "ACSS Variable Context Menu",
    description: "Right-click on any style input in the editor to insert Automatic CSS variables. Categorized by Typography, Colors, Spacing, Width, Radius, and more.",
  },
  {
    version: "2.7.0",
    date: "2026-02-24",
    type: "feature",
    title: "Dark/Light Mode Toggle",
    description: "Admin panel now supports dark and light mode switching via the topbar toggle button. Default theme is dark.",
  },
  {
    version: "2.7.0",
    date: "2026-02-24",
    type: "improvement",
    title: "Media Library Upgrade",
    description: "Added file rename (inline edit), folder management with pills filter, move-to-folder dialog, copy URL button, and file type icons for PDF/SVG.",
  },
  {
    version: "2.7.0",
    date: "2026-02-24",
    type: "improvement",
    title: "Admin Responsive Fixes",
    description: "Site sub-navigation now scrolls horizontally on mobile. Pages table has horizontal scroll. Header rows wrap properly on small screens.",
  },
  {
    version: "2.7.0",
    date: "2026-02-24",
    type: "fix",
    title: "Ctrl+S Template Save Bug",
    description: "Fixed critical bug where Ctrl+S in the template editor saved to the wrong endpoint. All three save paths (auto-save, toolbar, keyboard shortcut) now correctly use the custom template endpoint.",
  },
  {
    version: "2.7.0",
    date: "2026-02-24",
    type: "feature",
    title: "Dynamic Data Sources",
    description: "New DataSource type system and useDynamicData hook. Components can now switch between static and dynamic data from Blog, Portfolio, or Services CMS.",
  },
  {
    version: "2.7.0",
    date: "2026-02-24",
    type: "improvement",
    title: "Bricks Converter Expanded",
    description: "Added 40+ CSS properties to the Bricks converter: backdrop-filter, text-shadow, animation properties, grid-auto-flow, flex-grow/shrink/basis, clip-path, writing-mode, and more.",
  },
  {
    version: "2.6.0",
    date: "2026-02-22",
    type: "feature",
    title: "Template System V2",
    description: "Blog, Portfolio, and Service detail page templates with content slot elements. Navbar and footer auto-populated from site pages.",
  },
  {
    version: "2.6.0",
    date: "2026-02-22",
    type: "feature",
    title: "Scheduled Publishing",
    description: "Blog posts can be scheduled for future publication with automatic publishing via cron endpoint.",
  },
  {
    version: "2.6.0",
    date: "2026-02-22",
    type: "feature",
    title: "Content Slot Elements",
    description: "Three new element types: blog-content, portfolio-content, service-content. Each with toggleable sections for title, image, meta, content, tags, gallery, etc.",
  },
  {
    version: "2.5.0",
    date: "2026-02-20",
    type: "feature",
    title: "Navigation CMS",
    description: "Full navigation management system with drag-reorder, nested dropdowns, page linking, and open-in-new-tab support.",
  },
  {
    version: "2.5.0",
    date: "2026-02-20",
    type: "feature",
    title: "Cookie Banner Element",
    description: "GDPR-compliant cookie consent banner with customizable message, buttons, position, and privacy policy link.",
  },
  {
    version: "2.4.0",
    date: "2026-02-18",
    type: "feature",
    title: "Bricks Builder Import",
    description: "Import Bricks Builder JSON files with 80+ element type conversions, ACSS variable mapping, responsive breakpoints, and interaction CSS.",
  },
  {
    version: "2.3.0",
    date: "2026-02-17",
    type: "feature",
    title: "Component Library",
    description: "9 pre-built composite blocks: Navbar, Logo Ticker, Stats Bar, Feature Cards, Testimonial, CTA Banner, Image+Text Split, Gallery Grid, Footer.",
  },
  {
    version: "2.2.0",
    date: "2026-02-15",
    type: "feature",
    title: "Draw-to-Insert (F key)",
    description: "Press F to enter draw mode and create positioned elements by drawing rectangles directly on the canvas.",
  },
  {
    version: "2.1.0",
    date: "2026-02-14",
    type: "feature",
    title: "Gradient Picker",
    description: "Full gradient editor with Linear/Radial/Conic tabs, angle wheel, color stop bar, and mini color picker.",
  },
  {
    version: "2.0.0",
    date: "2026-02-12",
    type: "breaking",
    title: "V2 Node Tree Architecture",
    description: "Complete rewrite from block-based to composable node tree editor. Flat node map with 30+ element types, undo/redo, drag reorder, and full responsive system.",
  },
]

const TYPE_COLORS: Record<string, string> = {
  feature: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  fix: "bg-red-500/10 text-red-500 border-red-500/20",
  improvement: "bg-green-500/10 text-green-500 border-green-500/20",
  breaking: "bg-orange-500/10 text-orange-500 border-orange-500/20",
}

const TYPE_LABELS: Record<string, string> = {
  feature: "Feature",
  fix: "Bug Fix",
  improvement: "Improvement",
  breaking: "Breaking",
}

export default function ChangelogPage() {
  // Group entries by version
  const grouped = CHANGELOG.reduce<Record<string, { date: string; entries: ChangelogEntry[] }>>((acc, entry) => {
    if (!acc[entry.version]) {
      acc[entry.version] = { date: entry.date, entries: [] }
    }
    acc[entry.version].entries.push(entry)
    return acc
  }, {})

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Changelog</h1>
        <p className="text-muted-foreground mt-1">
          Latest updates and improvements to Kitab
        </p>
      </div>

      <div className="space-y-10">
        {Object.entries(grouped).map(([version, { date, entries }]) => (
          <div key={version}>
            <div className="flex items-center gap-3 mb-4">
              <h2 className="text-xl font-bold">v{version}</h2>
              <span className="text-sm text-muted-foreground">
                {new Date(date).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
            <div className="space-y-3 border-l-2 border-border/50 pl-4 ml-1">
              {entries.map((entry, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={`text-[10px] ${TYPE_COLORS[entry.type] || ""}`}
                    >
                      {TYPE_LABELS[entry.type] || entry.type}
                    </Badge>
                    <span className="font-medium text-sm">{entry.title}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {entry.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
