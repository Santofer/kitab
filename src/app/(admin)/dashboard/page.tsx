import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Globe,
  FileText,
  ImageIcon,
  MessageSquare,
  Plus,
  Clock,
  Settings,
  Layers,
  HardDrive,
  ArrowUpRight,
} from "lucide-react"
import Link from "next/link"

const STATUS_MAP: Record<string, { label: string; color: string; dot: string }> = {
  published: { label: "Published", color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20", dot: "bg-emerald-500" },
  draft: { label: "Draft", color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20", dot: "bg-amber-500" },
  maintenance: { label: "Maintenance", color: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20", dot: "bg-orange-500" },
}

const PLAN_STORAGE: Record<string, number> = {
  free: 500 * 1024 * 1024,
  starter: 2 * 1024 * 1024 * 1024,
  pro: 10 * 1024 * 1024 * 1024,
  enterprise: 50 * 1024 * 1024 * 1024,
}

function formatBytes(bytes: number) {
  if (bytes === 0) return "0 B"
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
}

function timeAgo(date: Date) {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return "Just now"
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return date.toLocaleDateString("en-US", { day: "numeric", month: "short" })
}

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user?.tenantId) redirect("/login")

  const tenantId = session.user.tenantId

  const [
    sitesCount,
    pagesCount,
    mediaCount,
    submissionsCount,
    tenant,
    recentPages,
    sites,
    storageAgg,
  ] = await Promise.all([
    prisma.site.count({ where: { tenantId } }),
    prisma.page.count({ where: { site: { tenantId } } }),
    prisma.mediaFile.count({ where: { tenantId } }),
    prisma.formSubmission.count({ where: { site: { tenantId } } }),
    prisma.tenant.findUnique({ where: { id: tenantId } }),
    prisma.page.findMany({
      where: { site: { tenantId } },
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: { site: { select: { name: true, id: true } } },
    }),
    prisma.site.findMany({
      where: { tenantId },
      include: {
        _count: { select: { pages: true, formSubmissions: true, blogPosts: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.mediaFile.aggregate({
      where: { tenantId },
      _sum: { size: true },
    }),
  ])

  const stats = [
    { title: "Sites", value: sitesCount, icon: Globe },
    { title: "Pages", value: pagesCount, icon: FileText },
    { title: "Media", value: mediaCount, icon: ImageIcon },
    { title: "Submissions", value: submissionsCount, icon: MessageSquare },
  ]

  const storageUsed = storageAgg._sum.size || 0
  const storageLimit = PLAN_STORAGE[tenant?.plan || "free"] || PLAN_STORAGE.free
  const storagePercent = Math.min(100, Math.round((storageUsed / storageLimit) * 100))

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Hello, {session.user.name || "User"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {tenant?.name || "Kitab"}
          </p>
        </div>
        <Button size="sm" className="h-9 gap-2 text-sm" asChild>
          <Link href="/sites">
            <Plus className="h-4 w-4" />
            New site
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className="border-border/40">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted">
                    <Icon className="h-5 w-5 text-muted-foreground" />
                  </div>
                </div>
                <p className="text-3xl font-bold tracking-tight">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.title}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Sites */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-semibold">Your sites</h2>

          {sites.length === 0 ? (
            <Card className="border-dashed border-2">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted mb-4">
                  <Globe className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="font-semibold mb-1">No sites</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Create your first website.
                </p>
                <Button className="gap-2" asChild>
                  <Link href="/sites">
                    <Plus className="h-4 w-4" />
                    Create a site
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {sites.map((site) => {
                const status = STATUS_MAP[site.status] || STATUS_MAP.draft
                return (
                  <Card key={site.id} className="group border-border/40 hover:border-border transition-all duration-200">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base font-semibold truncate">{site.name}</CardTitle>
                        <Badge variant="outline" className={`text-[11px] shrink-0 ${status.color} gap-1.5`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                          {status.label}
                        </Badge>
                      </div>
                      <CardDescription className="text-xs truncate font-mono mt-1">/{site.slug}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                        <span className="flex items-center gap-1.5">
                          <FileText className="h-3.5 w-3.5" />
                          {site._count.pages} pages
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Layers className="h-3.5 w-3.5" />
                          {site._count.blogPosts} posts
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="h-9 text-sm flex-1" asChild>
                          <Link href={`/sites/${site.id}/pages`}>Pages</Link>
                        </Button>
                        <Button size="sm" className="h-9 text-sm flex-1" asChild>
                          <Link href={`/sites/${site.id}/editor`}>Editor</Link>
                        </Button>
                        <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0" asChild>
                          <Link href={`/sites/${site.id}/settings`}>
                            <Settings className="h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Activity */}
          <Card className="border-border/40">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                Recent activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentPages.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">
                  No recent activity
                </p>
              ) : (
                <div className="space-y-1">
                  {recentPages.map((page) => (
                    <Link
                      key={page.id}
                      href={`/sites/${page.site.id}/editor`}
                      className="flex items-center gap-3 group rounded-lg px-2 py-2.5 -mx-2 hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">
                          {page.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {timeAgo(page.updatedAt)}
                        </p>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground/0 group-hover:text-muted-foreground transition-colors" />
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Storage */}
          <Card className="border-border/40">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <HardDrive className="h-4 w-4 text-muted-foreground" />
                Storage
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Used</span>
                  <span className="font-medium text-xs">{formatBytes(storageUsed)} / {formatBytes(storageLimit)}</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      storagePercent > 90
                        ? "bg-red-500"
                        : storagePercent > 70
                          ? "bg-amber-500"
                          : "bg-foreground"
                    }`}
                    style={{ width: `${storagePercent}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Plan <span className="font-medium text-foreground capitalize">{tenant?.plan || "free"}</span> · {storagePercent}%
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
