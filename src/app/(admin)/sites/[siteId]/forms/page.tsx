"use client"

import { useState, useEffect, useCallback } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Loader2, Inbox, ChevronDown, Check, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

type FormSubmission = {
  id: string
  formId: string
  data: string
  ip: string | null
  userAgent: string | null
  isRead: boolean
  submittedAt: string
}

type FilterType = "all" | "unread" | "read"

export default function FormsListPage() {
  const params = useParams()
  const siteId = params.siteId as string
  const [submissions, setSubmissions] = useState<FormSubmission[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<FilterType>("all")
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())

  const fetchSubmissions = useCallback(async () => {
    try {
      let url = `/api/forms?siteId=${siteId}`
      if (filter === "unread") url += "&isRead=false"
      if (filter === "read") url += "&isRead=true"

      const res = await fetch(url)
      if (res.ok) {
        const data = await res.json()
        setSubmissions(data)
      }
    } catch (error) {
      console.error("Failed to fetch submissions:", error)
    } finally {
      setLoading(false)
    }
  }, [siteId, filter])

  useEffect(() => {
    setLoading(true)
    fetchSubmissions()
  }, [fetchSubmissions])

  async function markAsRead(submissionId: string) {
    try {
      const res = await fetch(`/api/forms/${submissionId}/read`, {
        method: "PUT",
      })
      if (res.ok) {
        toast.success("Marked as read")
        fetchSubmissions()
      } else {
        toast.error("Error")
      }
    } catch {
      toast.error("Connection error")
    }
  }

  async function deleteSubmission(submissionId: string) {
    if (!window.confirm("Delete this submission?")) return
    try {
      const res = await fetch(`/api/forms/${submissionId}`, {
        method: "DELETE",
      })
      if (res.ok) {
        toast.success("Deleted")
        fetchSubmissions()
      } else {
        toast.error("Error")
      }
    } catch {
      toast.error("Connection error")
    }
  }

  function toggleExpanded(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  function parseData(dataStr: string): Record<string, unknown> {
    try {
      return JSON.parse(dataStr)
    } catch {
      return { raw: dataStr }
    }
  }

  const filters: { label: string; value: FilterType }[] = [
    { label: "Tous", value: "all" },
    { label: "Non lu", value: "unread" },
    { label: "Lu", value: "read" },
  ]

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
          <h2 className="text-2xl font-bold tracking-tight">Forms</h2>
          <p className="text-muted-foreground">
            Submissions received from your site
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {filters.map((f) => (
          <Button
            key={f.value}
            variant={filter === f.value ? "default" : "outline"}
            size="sm"
            className="px-4"
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </Button>
        ))}
      </div>

      {submissions.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed rounded-lg">
          <Inbox className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No submissions</h3>
          <p className="text-muted-foreground">
            {filter === "unread"
              ? "No submissions non lue"
              : filter === "read"
                ? "No submissions lue"
                : "Form submissions will appear here"}
          </p>
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[40px] px-4 py-3" />
                <TableHead className="px-4 py-3">Form</TableHead>
                <TableHead className="px-4 py-3">Date</TableHead>
                <TableHead className="px-4 py-3">IP</TableHead>
                <TableHead className="px-4 py-3">Statut</TableHead>
                <TableHead className="w-[100px] px-4 py-3">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {submissions.map((submission) => {
                const isExpanded = expandedIds.has(submission.id)
                const data = parseData(submission.data)

                return (
                  <Collapsible
                    key={submission.id}
                    open={isExpanded}
                    onOpenChange={() => toggleExpanded(submission.id)}
                    asChild
                  >
                    <>
                      <CollapsibleTrigger asChild>
                        <TableRow
                          className={cn(
                            "cursor-pointer",
                            !submission.isRead && "bg-blue-50/50 dark:bg-blue-950/20"
                          )}
                        >
                          <TableCell className="px-4 py-3">
                            <ChevronDown
                              className={cn(
                                "h-4 w-4 text-muted-foreground transition-transform",
                                isExpanded && "rotate-180"
                              )}
                            />
                          </TableCell>
                          <TableCell className="px-4 py-3 font-medium">
                            {submission.formId}
                          </TableCell>
                          <TableCell className="px-4 py-3 text-muted-foreground">
                            {new Date(submission.submittedAt).toLocaleString(
                              "fr-FR",
                              {
                                dateStyle: "short",
                                timeStyle: "short",
                              }
                            )}
                          </TableCell>
                          <TableCell className="px-4 py-3 text-muted-foreground text-sm font-mono">
                            {submission.ip || "—"}
                          </TableCell>
                          <TableCell className="px-4 py-3">
                            {submission.isRead ? (
                              <Badge
                                variant="secondary"
                                className="text-muted-foreground"
                              >
                                Lu
                              </Badge>
                            ) : (
                              <Badge
                                variant="default"
                              >
                                Nouveau
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="px-4 py-3">
                            <div className="flex items-center gap-1">
                              {!submission.isRead && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    markAsRead(submission.id)
                                  }}
                                  title="Marquer comme lu"
                                >
                                  <Check className="h-4 w-4" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  deleteSubmission(submission.id)
                                }}
                                title="Delete"
                              >
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      </CollapsibleTrigger>
                      <CollapsibleContent asChild>
                        <tr>
                          <td colSpan={6} className="p-0">
                            <div className="bg-muted/50 px-6 py-4 border-t">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl">
                                {Object.entries(data).map(([key, value]) => (
                                  <div key={key}>
                                    <dt className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                      {key}
                                    </dt>
                                    <dd className="mt-1 text-sm">
                                      {String(value)}
                                    </dd>
                                  </div>
                                ))}
                              </div>
                              {submission.userAgent && (
                                <p className="mt-3 text-xs text-muted-foreground">
                                  User-Agent : {submission.userAgent}
                                </p>
                              )}
                            </div>
                          </td>
                        </tr>
                      </CollapsibleContent>
                    </>
                  </Collapsible>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
