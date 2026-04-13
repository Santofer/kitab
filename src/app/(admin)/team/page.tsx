"use client"

import { useState, useEffect, useCallback } from "react"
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
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Users, UserPlus, Loader2, Copy, Trash2 } from "lucide-react"
import { toast } from "sonner"

type TeamMember = {
  id: string
  name: string | null
  email: string
  role: string
  createdAt: string
}

type PendingInvite = {
  id: string
  email: string
  role: string
  token: string
  expiresAt: string
  createdAt: string
}

const roleLabels: Record<string, string> = {
  super_admin: "Super Admin",
  owner: "Proprietaire",
  admin: "Administrator",
  editor: "Editeur",
  viewer: "Viewer",
}

const roleBadgeVariant: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  super_admin: "destructive",
  owner: "default",
  admin: "default",
  editor: "secondary",
  viewer: "outline",
}

export default function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>([])
  const [invites, setInvites] = useState<PendingInvite[]>([])
  const [loading, setLoading] = useState(true)

  // Invite dialog
  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRole, setInviteRole] = useState("editor")
  const [inviteLoading, setInviteLoading] = useState(false)
  const [inviteUrl, setInviteUrl] = useState("")

  // Role change
  const [roleChangeLoading, setRoleChangeLoading] = useState<string | null>(null)

  // Remove dialog
  const [removeDialogOpen, setRemoveDialogOpen] = useState(false)
  const [removeTarget, setRemoveTarget] = useState<TeamMember | null>(null)
  const [removeLoading, setRemoveLoading] = useState(false)

  const fetchTeam = useCallback(async () => {
    try {
      const [membersRes, invitesRes] = await Promise.all([
        fetch("/api/team"),
        fetch("/api/team/invite"),
      ])
      if (membersRes.ok) {
        setMembers(await membersRes.json())
      }
      if (invitesRes.ok) {
        setInvites(await invitesRes.json())
      }
    } catch (err) {
      console.error("Failed to fetch team:", err)
      toast.error("Error loading the team")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTeam()
  }, [fetchTeam])

  const handleInvite = async () => {
    if (!inviteEmail) return
    setInviteLoading(true)
    setInviteUrl("")
    try {
      const res = await fetch("/api/team/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
      })
      const data = await res.json()
      if (res.ok) {
        setInviteUrl(data.inviteUrl)
        toast.success("Invitation creee avec succes")
        fetchTeam()
      } else {
        toast.error(data.error || "Error lors de la creation de l'invitation")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setInviteLoading(false)
    }
  }

  const handleCopyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url)
      toast.success("Lien copie dans le presse-papiers")
    } catch {
      toast.error("Unable to copier le lien")
    }
  }

  const handleRoleChange = async (userId: string, newRole: string) => {
    setRoleChangeLoading(userId)
    try {
      const res = await fetch(`/api/team/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      })
      const data = await res.json()
      if (res.ok) {
        setMembers((prev) =>
          prev.map((m) => (m.id === userId ? { ...m, role: newRole } : m))
        )
        toast.success("Role mis a jour")
      } else {
        toast.error(data.error || "Error changing role")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setRoleChangeLoading(null)
    }
  }

  const handleRemove = async () => {
    if (!removeTarget) return
    setRemoveLoading(true)
    try {
      const res = await fetch(`/api/team/${removeTarget.id}`, {
        method: "DELETE",
      })
      const data = await res.json()
      if (res.ok) {
        setMembers((prev) => prev.filter((m) => m.id !== removeTarget.id))
        toast.success("Member removed from team")
        setRemoveDialogOpen(false)
        setRemoveTarget(null)
      } else {
        toast.error(data.error || "Error deleting")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setRemoveLoading(false)
    }
  }

  const resetInviteDialog = () => {
    setInviteEmail("")
    setInviteRole("editor")
    setInviteUrl("")
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Equipe</h1>
          <p className="text-muted-foreground">
            Manage your team members and their roles
          </p>
        </div>

        <Dialog
          open={inviteOpen}
          onOpenChange={(open) => {
            setInviteOpen(open)
            if (!open) resetInviteDialog()
          }}
        >
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="mr-2 h-4 w-4" />
              Inviter un member
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Inviter un member</DialogTitle>
              <DialogDescription>
                Send an invitation to join your team.
                Le lien sera valide pendant 7 jours.
              </DialogDescription>
            </DialogHeader>

            {inviteUrl ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Lien d&apos;invitation</Label>
                  <div className="flex gap-2">
                    <Input value={inviteUrl} readOnly className="font-mono text-xs" />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleCopyLink(inviteUrl)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Partagez ce lien avec {inviteEmail} pour qu&apos;il puisse
                    create an account and join your team.
                  </p>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setInviteOpen(false)
                      resetInviteDialog()
                    }}
                  >
                    Fermer
                  </Button>
                </DialogFooter>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="invite-email">Adresse email</Label>
                  <Input
                    id="invite-email"
                    type="email"
                    placeholder="collegue@entreprise.com"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Select value={inviteRole} onValueChange={setInviteRole}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Administrateur</SelectItem>
                      <SelectItem value="editor">Editeur</SelectItem>
                      <SelectItem value="viewer">Lecteur</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setInviteOpen(false)
                      resetInviteDialog()
                    }}
                  >
                    Annuler
                  </Button>
                  <Button onClick={handleInvite} disabled={inviteLoading || !inviteEmail}>
                    {inviteLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Envoi...
                      </>
                    ) : (
                      "Envoyer l'invitation"
                    )}
                  </Button>
                </DialogFooter>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {/* Team Members Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-muted-foreground" />
            <CardTitle>Team members</CardTitle>
          </div>
          <CardDescription>
            {members.length} member{members.length > 1 ? "s" : ""} in your team
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Date d&apos;inscription</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((member) => (
                <TableRow key={member.id}>
                  <TableCell className="font-medium">
                    {member.name || "—"}
                  </TableCell>
                  <TableCell>{member.email}</TableCell>
                  <TableCell>
                    <Badge variant={roleBadgeVariant[member.role] || "secondary"}>
                      {roleLabels[member.role] || member.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {new Date(member.createdAt).toLocaleDateString("fr-FR", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </TableCell>
                  <TableCell className="text-right">
                    {member.role !== "owner" && member.role !== "super_admin" ? (
                      <div className="flex items-center justify-end gap-2">
                        <Select
                          value={member.role}
                          onValueChange={(val) => handleRoleChange(member.id, val)}
                          disabled={roleChangeLoading === member.id}
                        >
                          <SelectTrigger className="w-[140px]" size="sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">Administrateur</SelectItem>
                            <SelectItem value="editor">Editeur</SelectItem>
                            <SelectItem value="viewer">Lecteur</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => {
                            setRemoveTarget(member)
                            setRemoveDialogOpen(true)
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pending Invites */}
      {invites.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-muted-foreground" />
              <CardTitle>Invitations en attente</CardTitle>
            </div>
            <CardDescription>
              {invites.length} invitation{invites.length > 1 ? "s" : ""} en attente
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Expire le</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invites.map((invite) => (
                  <TableRow key={invite.id}>
                    <TableCell className="font-medium">{invite.email}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {roleLabels[invite.role] || invite.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(invite.expiresAt).toLocaleDateString("fr-FR", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          handleCopyLink(
                            `${window.location.origin}/register?invite=${invite.token}`
                          )
                        }
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Remove Confirmation Dialog */}
      <Dialog open={removeDialogOpen} onOpenChange={setRemoveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Retirer un member</DialogTitle>
            <DialogDescription>
              Etes-vous sur de vouloir retirer{" "}
              <strong>{removeTarget?.name || removeTarget?.email}</strong> de
              your team ? This action is irreversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setRemoveDialogOpen(false)
                setRemoveTarget(null)
              }}
            >
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={handleRemove}
              disabled={removeLoading}
            >
              {removeLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Suppression...
                </>
              ) : (
                "Retirer"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
