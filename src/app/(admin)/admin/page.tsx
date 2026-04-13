"use client"

import { useState, useEffect, useCallback } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ShieldCheck,
  Plus,
  Building2,
  Users,
  Globe,
  Loader2,
  UserPlus,
  Trash2,
  Search,
  ChevronDown,
  ChevronUp,
} from "lucide-react"
import { toast } from "sonner"

type Tenant = {
  id: string
  name: string
  slug: string
  subdomain: string | null
  customDomain: string | null
  plan: string
  createdAt: string
  _count: { users: number; sites: number }
}

type TenantUser = {
  id: string
  name: string | null
  email: string
  role: string
  createdAt: string
}

const planLabels: Record<string, string> = {
  free: "Free",
  starter: "Starter",
  pro: "Pro",
  enterprise: "Enterprise",
}

const planColors: Record<string, string> = {
  free: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
  starter: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  pro: "bg-primary/10 text-primary border-primary/20",
  enterprise: "bg-amber-500/10 text-amber-400 border-amber-500/20",
}

const roleLabels: Record<string, string> = {
  super_admin: "Super Admin",
  owner: "Owner",
  admin: "Admin",
  editor: "Editor",
  viewer: "Viewer",
}

export default function SuperAdminPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  // Expanded tenant details
  const [expandedTenant, setExpandedTenant] = useState<string | null>(null)
  const [tenantUsers, setTenantUsers] = useState<TenantUser[]>([])
  const [loadingUsers, setLoadingUsers] = useState(false)

  // Create tenant dialog
  const [createOpen, setCreateOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [newTenant, setNewTenant] = useState({
    name: "",
    plan: "free",
    ownerEmail: "",
    ownerName: "",
    ownerPassword: "",
  })

  // Create user dialog
  const [userDialogOpen, setUserDialogOpen] = useState(false)
  const [userDialogTenantId, setUserDialogTenantId] = useState<string | null>(null)
  const [creatingUser, setCreatingUser] = useState(false)
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "editor",
  })

  // Check access
  useEffect(() => {
    if (status === "loading") return
    const role = (session?.user as { role?: string } | undefined)?.role
    if (role !== "super_admin") {
      router.push("/dashboard")
    }
  }, [session, status, router])

  const fetchTenants = useCallback(async () => {
    try {
      const params = search ? `?search=${encodeURIComponent(search)}` : ""
      const res = await fetch(`/api/admin/tenants${params}`)
      if (res.ok) {
        setTenants(await res.json())
      }
    } catch {
      toast.error("Loading error")
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    fetchTenants()
  }, [fetchTenants])

  const handleExpandTenant = async (tenantId: string) => {
    if (expandedTenant === tenantId) {
      setExpandedTenant(null)
      return
    }
    setExpandedTenant(tenantId)
    setLoadingUsers(true)
    try {
      const res = await fetch(`/api/admin/tenants/${tenantId}`)
      if (res.ok) {
        const data = await res.json()
        setTenantUsers(data.users || [])
      }
    } catch {
      toast.error("Error loading users")
    } finally {
      setLoadingUsers(false)
    }
  }

  const handleCreateTenant = async () => {
    if (!newTenant.name) return
    setCreating(true)
    try {
      const res = await fetch("/api/admin/tenants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newTenant.name,
          plan: newTenant.plan,
          ...(newTenant.ownerEmail && {
            ownerEmail: newTenant.ownerEmail,
            ownerName: newTenant.ownerName || undefined,
            ownerPassword: newTenant.ownerPassword || undefined,
          }),
        }),
      })
      if (res.ok) {
        toast.success("Workspace created successfully")
        setCreateOpen(false)
        setNewTenant({ name: "", plan: "free", ownerEmail: "", ownerName: "", ownerPassword: "" })
        fetchTenants()
      } else {
        const data = await res.json()
        toast.error(data.error || "Error creating")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setCreating(false)
    }
  }

  const handleChangePlan = async (tenantId: string, newPlan: string) => {
    try {
      const res = await fetch(`/api/admin/tenants/${tenantId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: newPlan }),
      })
      if (res.ok) {
        setTenants((prev) =>
          prev.map((t) => (t.id === tenantId ? { ...t, plan: newPlan } : t))
        )
        toast.success(`Plan updated: ${planLabels[newPlan] || newPlan}`)
      } else {
        const data = await res.json()
        toast.error(data.error || "Error")
      }
    } catch {
      toast.error("Connection error")
    }
  }

  const handleDeleteTenant = async (tenantId: string, tenantName: string) => {
    if (!confirm(`Delete workspace "${tenantName}" and all its data ? This action is irreversible.`)) return
    try {
      const res = await fetch(`/api/admin/tenants/${tenantId}`, { method: "DELETE" })
      if (res.ok) {
        toast.success("Workspace deleted")
        setTenants((prev) => prev.filter((t) => t.id !== tenantId))
        if (expandedTenant === tenantId) setExpandedTenant(null)
      } else {
        const data = await res.json()
        toast.error(data.error || "Error deleting")
      }
    } catch {
      toast.error("Connection error")
    }
  }

  const handleCreateUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.password || !userDialogTenantId) return
    setCreatingUser(true)
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newUser,
          tenantId: userDialogTenantId,
        }),
      })
      if (res.ok) {
        toast.success("User created")
        setUserDialogOpen(false)
        setNewUser({ name: "", email: "", password: "", role: "editor" })
        // Refresh expanded tenant users
        if (expandedTenant === userDialogTenantId) {
          handleExpandTenant(userDialogTenantId)
        }
      } else {
        const data = await res.json()
        toast.error(data.error || "Error creating")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setCreatingUser(false)
    }
  }

  const userRole = (session?.user as { role?: string } | undefined)?.role
  if (status === "loading" || userRole !== "super_admin") {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-foreground" />
            Administration
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage workspaces and users
          </p>
        </div>

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              New workspace
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create a workspace</DialogTitle>
              <DialogDescription>
                Create a new client workspace with an optional owner.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Workspace name *</Label>
                <Input
                  value={newTenant.name}
                  onChange={(e) => setNewTenant({ ...newTenant, name: e.target.value })}
                  placeholder="My Client"
                />
              </div>
              <div className="space-y-2">
                <Label>Plan</Label>
                <Select
                  value={newTenant.plan}
                  onValueChange={(v) => setNewTenant({ ...newTenant, plan: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="free">Free</SelectItem>
                    <SelectItem value="starter">Starter</SelectItem>
                    <SelectItem value="pro">Pro</SelectItem>
                    <SelectItem value="enterprise">Enterprise</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="border-t pt-4 space-y-3">
                <p className="text-sm font-medium">Owner (optional)</p>
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input
                    value={newTenant.ownerName}
                    onChange={(e) => setNewTenant({ ...newTenant, ownerName: e.target.value })}
                    placeholder="John Smith"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={newTenant.ownerEmail}
                    onChange={(e) => setNewTenant({ ...newTenant, ownerEmail: e.target.value })}
                    placeholder="jean@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Password</Label>
                  <Input
                    type="password"
                    value={newTenant.ownerPassword}
                    onChange={(e) => setNewTenant({ ...newTenant, ownerPassword: e.target.value })}
                    placeholder="Min. 8 characters"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateTenant} disabled={creating || !newTenant.name}>
                {creating && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Create
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Building2 className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{tenants.length}</p>
                <p className="text-xs text-muted-foreground">Workspaces</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Users className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">
                  {tenants.reduce((sum, t) => sum + t._count.users, 0)}
                </p>
                <p className="text-xs text-muted-foreground">Users</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Globe className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">
                  {tenants.reduce((sum, t) => sum + t._count.sites, 0)}
                </p>
                <p className="text-xs text-muted-foreground">Sites</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">
                  {tenants.filter((t) => t.plan !== "free").length}
                </p>
                <p className="text-xs text-muted-foreground">Paid plans</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tenants table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Workspaces</CardTitle>
              <CardDescription>All client workspaces in the system</CardDescription>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 w-64"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : tenants.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No workspace found
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Workspace</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead className="text-center">Users</TableHead>
                  <TableHead className="text-center">Sites</TableHead>
                  <TableHead>Domain</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tenants.map((tenant) => (
                  <>
                    <TableRow
                      key={tenant.id}
                      className="cursor-pointer hover:bg-accent/50"
                      onClick={() => handleExpandTenant(tenant.id)}
                    >
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {expandedTenant === tenant.id ? (
                            <ChevronUp className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-muted-foreground" />
                          )}
                          <div>
                            <p className="font-medium">{tenant.name}</p>
                            <p className="text-xs text-muted-foreground">{tenant.slug}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={tenant.plan}
                          onValueChange={(v) => handleChangePlan(tenant.id, v)}
                        >
                          <SelectTrigger
                            className="h-7 w-28"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Badge
                              variant="outline"
                              className={`text-[10px] ${planColors[tenant.plan] || ""}`}
                            >
                              {planLabels[tenant.plan] || tenant.plan}
                            </Badge>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="free">Free</SelectItem>
                            <SelectItem value="starter">Starter</SelectItem>
                            <SelectItem value="pro">Pro</SelectItem>
                            <SelectItem value="enterprise">Enterprise</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-center">{tenant._count.users}</TableCell>
                      <TableCell className="text-center">{tenant._count.sites}</TableCell>
                      <TableCell>
                        <span className="text-xs text-muted-foreground">
                          {tenant.subdomain ? `${tenant.subdomain}.${process.env.NEXT_PUBLIC_SITE_DOMAIN || "localhost"}` : "—"}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            title="Add a user"
                            onClick={(e) => {
                              e.stopPropagation()
                              setUserDialogTenantId(tenant.id)
                              setUserDialogOpen(true)
                            }}
                          >
                            <UserPlus className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive"
                            title="Delete"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDeleteTenant(tenant.id, tenant.name)
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                    {expandedTenant === tenant.id && (
                      <TableRow key={`${tenant.id}-details`}>
                        <TableCell colSpan={6} className="bg-accent/30 px-8 py-4">
                          {loadingUsers ? (
                            <div className="flex justify-center py-4">
                              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                            </div>
                          ) : tenantUsers.length === 0 ? (
                            <p className="text-sm text-muted-foreground text-center py-2">
                              No users in this workspace
                            </p>
                          ) : (
                            <div className="space-y-2">
                              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                                Users
                              </p>
                              {tenantUsers.map((u) => (
                                <div
                                  key={u.id}
                                  className="flex items-center justify-between py-1.5 px-3 rounded-md hover:bg-accent/50"
                                >
                                  <div className="flex items-center gap-3">
                                    <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary">
                                      {(u.name || u.email)[0].toUpperCase()}
                                    </div>
                                    <div>
                                      <p className="text-sm font-medium">{u.name || "—"}</p>
                                      <p className="text-xs text-muted-foreground">{u.email}</p>
                                    </div>
                                  </div>
                                  <Badge variant="outline" className="text-[10px]">
                                    {roleLabels[u.role] || u.role}
                                  </Badge>
                                </div>
                              ))}
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    )}
                  </>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create user dialog */}
      <Dialog open={userDialogOpen} onOpenChange={setUserDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create a user</DialogTitle>
            <DialogDescription>
              Add a user to the workspace{" "}
              {tenants.find((t) => t.id === userDialogTenantId)?.name || ""}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input
                value={newUser.name}
                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                placeholder="John Smith"
              />
            </div>
            <div className="space-y-2">
              <Label>Email *</Label>
              <Input
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                placeholder="jean@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label>Password *</Label>
              <Input
                type="password"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                placeholder="Min. 8 characters"
              />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select
                value={newUser.role}
                onValueChange={(v) => setNewUser({ ...newUser, role: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="owner">Owner</SelectItem>
                  <SelectItem value="admin">Administrator</SelectItem>
                  <SelectItem value="editor">Editor</SelectItem>
                  <SelectItem value="viewer">Viewer</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUserDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateUser}
              disabled={creatingUser || !newUser.name || !newUser.email || !newUser.password}
            >
              {creatingUser && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
