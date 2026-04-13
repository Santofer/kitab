"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Upload, Loader2, ImageIcon, Search, Trash2, CheckSquare, Square, X,
  FolderPlus, Folder, Copy, Pencil, FileText, Check, FolderOpen,
  ChevronLeft, ChevronRight
} from "lucide-react"
import { toast } from "sonner"
import Image from "next/image"

type MediaFile = {
  id: string
  filename: string
  url: string
  mimeType: string
  size: number
  width: number | null
  height: number | null
  altText: string | null
  folder: string | null
  createdAt: string
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`
}

function getFileIcon(mimeType: string) {
  if (mimeType === "application/pdf") return <FileText className="h-8 w-8 text-red-400" />
  if (mimeType === "image/svg+xml") return <ImageIcon className="h-8 w-8 text-blue-400" />
  return <ImageIcon className="h-8 w-8 text-muted-foreground" />
}

export default function MediaPage() {
  const params = useParams()
  const siteId = params.siteId as string
  const [files, setFiles] = useState<MediaFile[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [search, setSearch] = useState("")
  const [activeFolder, setActiveFolder] = useState<string | null>(null)
  const [selectionMode, setSelectionMode] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [deleting, setDeleting] = useState(false)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState("")
  const [folderDialogOpen, setFolderDialogOpen] = useState(false)
  const [newFolderName, setNewFolderName] = useState("")
  const [moveToFolder, setMoveToFolder] = useState<{ id: string; current: string | null } | null>(null)
  const [apiFolders, setApiFolders] = useState<string[]>([])
  const [pendingFolders, setPendingFolders] = useState<string[]>([])
  const [renameFolderDialog, setRenameFolderDialog] = useState<string | null>(null)
  const [renameFolderValue, setRenameFolderValue] = useState("")
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Fetch folders from API
  const fetchFolders = useCallback(async () => {
    try {
      const res = await fetch("/api/media/folders")
      if (res.ok) {
        const data = await res.json()
        setApiFolders((data.folders as string[]).filter((f) => f !== "general"))
        // Remove pending folders that now exist in DB
        setPendingFolders((prev) => prev.filter((pf) => !(data.folders as string[]).includes(pf)))
      }
    } catch (error) {
      console.error("Failed to fetch folders:", error)
    }
  }, [])

  const fetchMedia = useCallback(async () => {
    try {
      const params = new URLSearchParams()
      if (search) params.set("search", search)
      const res = await fetch(`/api/media?${params.toString()}`)
      if (res.ok) {
        const data = await res.json()
        setFiles(data)
      }
    } catch (error) {
      console.error("Failed to fetch media:", error)
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    fetchMedia()
    fetchFolders()
  }, [fetchMedia, fetchFolders])

  // Combine API folders with locally-pending empty folders
  const folders = Array.from(new Set([
    ...apiFolders,
    ...pendingFolders,
    ...files.map((f) => f.folder).filter(Boolean) as string[],
  ])).sort()

  // Filter by active folder
  const filteredFiles = activeFolder
    ? files.filter((f) => f.folder === activeFolder)
    : files

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const selectedFiles = e.target.files
    if (!selectedFiles?.length) return

    setUploading(true)

    for (const file of Array.from(selectedFiles)) {
      const formData = new FormData()
      formData.append("file", file)
      if (activeFolder) formData.append("folder", activeFolder)

      try {
        const res = await fetch("/api/media", {
          method: "POST",
          body: formData,
        })

        if (res.ok) {
          toast.success(`${file.name} uploaded`)
        } else {
          const data = await res.json()
          toast.error(`Error : ${data.error}`)
        }
      } catch {
        toast.error(`Error de download : ${file.name}`)
      }
    }

    setUploading(false)
    fetchMedia()
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  async function handleDelete(mediaId: string) {
    if (!confirm("Delete this file?")) return

    try {
      const res = await fetch(`/api/media/${mediaId}`, { method: "DELETE" })
      if (res.ok) {
        toast.success("Fichier supprime")
        fetchMedia()
      } else {
        toast.error("Error deleting")
      }
    } catch {
      toast.error("Connection error")
    }
  }

  async function handleBatchDelete() {
    if (selectedIds.size === 0) return
    if (!confirm(`Delete  file(s)?`)) return

    setDeleting(true)
    try {
      const res = await fetch("/api/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mediaIds: Array.from(selectedIds) }),
      })
      if (res.ok) {
        const data = await res.json()
        toast.success(` file(s) deleted`)
        setSelectedIds(new Set())
        setSelectionMode(false)
        fetchMedia()
      } else {
        toast.error("Error deleting")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setDeleting(false)
    }
  }

  async function handleRename(mediaId: string) {
    if (!renameValue.trim()) return
    try {
      const res = await fetch(`/api/media/${mediaId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: renameValue.trim() }),
      })
      if (res.ok) {
        toast.success("Fichier renamed")
        setRenamingId(null)
        fetchMedia()
      } else {
        toast.error("Error renaming")
      }
    } catch {
      toast.error("Connection error")
    }
  }

  async function handleMoveToFolder(mediaId: string, folder: string | null) {
    try {
      const res = await fetch(`/api/media/${mediaId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder }),
      })
      if (res.ok) {
        toast.success(folder ? `Deplace vers ${folder}` : "Deplace a la racine")
        setMoveToFolder(null)
        await fetchMedia()
        await fetchFolders()
      } else {
        toast.error("Error moving")
      }
    } catch {
      toast.error("Connection error")
    }
  }

  function handleCreateFolder() {
    const name = newFolderName.trim()
    if (!name) return
    // Add as a pending folder (will persist in DB once a file is uploaded to it)
    if (!folders.includes(name)) {
      setPendingFolders((prev) => [...prev, name])
    }
    setActiveFolder(name)
    setFolderDialogOpen(false)
    setNewFolderName("")
    toast.success(`Dossier "${name}" cree`)
  }

  async function handleDeleteFolder(folderName: string) {
    if (!confirm(`Supprimer le dossier "${folderName}" ? Les files seront moved vers "general".`)) return

    // If it's just a pending folder (no files), remove locally
    const hasFiles = files.some((f) => f.folder === folderName)
    if (!hasFiles) {
      setPendingFolders((prev) => prev.filter((f) => f !== folderName))
      if (activeFolder === folderName) setActiveFolder(null)
      toast.success(`Dossier "${folderName}" supprime`)
      return
    }

    try {
      const res = await fetch(`/api/media/folders?name=${encodeURIComponent(folderName)}`, {
        method: "DELETE",
      })
      if (res.ok) {
        if (activeFolder === folderName) setActiveFolder(null)
        await fetchMedia()
        await fetchFolders()
        toast.success(`Dossier "${folderName}" supprime`)
      } else {
        const data = await res.json()
        toast.error(data.error || "Error deleting")
      }
    } catch {
      toast.error("Connection error")
    }
  }

  async function handleRenameFolder() {
    if (!renameFolderDialog || !renameFolderValue.trim()) return
    const oldName = renameFolderDialog
    const newName = renameFolderValue.trim()
    if (oldName === newName) { setRenameFolderDialog(null); return }

    try {
      const res = await fetch("/api/media/folders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldName, newName }),
      })
      if (res.ok) {
        if (activeFolder === oldName) setActiveFolder(newName)
        await fetchMedia()
        await fetchFolders()
        setRenameFolderDialog(null)
        toast.success(`Dossier renamed en "${newName}"`)
      } else {
        const data = await res.json()
        toast.error(data.error || "Error renaming")
      }
    } catch {
      toast.error("Connection error")
    }
  }

  function toggleSelection(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function selectAll() {
    setSelectedIds(new Set(filteredFiles.map((f) => f.id)))
  }

  function copyUrl(url: string) {
    navigator.clipboard.writeText(url)
    toast.success("URL copiee")
  }

  // Lightbox keyboard navigation
  useEffect(() => {
    if (lightboxIndex === null) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" && lightboxIndex > 0) setLightboxIndex(lightboxIndex - 1)
      if (e.key === "ArrowRight" && lightboxIndex < filteredFiles.length - 1) setLightboxIndex(lightboxIndex + 1)
      if (e.key === "Escape") setLightboxIndex(null)
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [lightboxIndex, filteredFiles.length])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Mediatheque</h2>
          <p className="text-muted-foreground text-sm">
            {files.length} file{files.length !== 1 ? "s" : ""}{activeFolder ? ` dans ${activeFolder}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.pdf,.svg"
            onChange={handleUpload}
            className="hidden"
          />
          {!selectionMode ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFolderDialogOpen(true)}
              >
                <FolderPlus className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Dossier</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectionMode(true)}
                disabled={filteredFiles.length === 0}
              >
                <CheckSquare className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Selectionner</span>
              </Button>
              <Button
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="mr-2 h-4 w-4" />
                )}
                Televerser
              </Button>
            </>
          ) : (
            <>
              <span className="text-sm text-muted-foreground">
                {selectedIds.size} selectionne{selectedIds.size !== 1 ? "s" : ""}
              </span>
              <Button variant="outline" size="sm" onClick={selectAll}>
                Tout
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleBatchDelete}
                disabled={selectedIds.size === 0 || deleting}
              >
                {deleting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="mr-2 h-4 w-4" />
                )}
                Delete ({selectedIds.size})
              </Button>
              <Button variant="ghost" size="sm" onClick={() => { setSelectionMode(false); setSelectedIds(new Set()) }}>
                <X className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Folder pills + Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
          <button
            onClick={() => setActiveFolder(null)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors shrink-0 ${
              activeFolder === null
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <FolderOpen className="h-4 w-4" />
            Tout
          </button>
          {folders.map((folder) => (
            <span
              key={folder}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors shrink-0 ${
                activeFolder === folder
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              <button
                onClick={() => setActiveFolder(folder)}
                className="flex items-center gap-1.5"
              >
                <Folder className="h-4 w-4" />
                {folder}
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setRenameFolderDialog(folder); setRenameFolderValue(folder) }}
                className="ml-0.5 opacity-50 hover:opacity-100 transition-opacity"
                title={`Renamedr ${folder}`}
              >
                <Pencil className="h-2.5 w-2.5" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleDeleteFolder(folder) }}
                className="opacity-50 hover:opacity-100 transition-opacity"
                title={`Supprimer ${folder}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="relative sm:ml-auto sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-8 text-sm"
          />
        </div>
      </div>

      {/* Upload Zone */}
      {!selectionMode && (
        <div
          className="border-2 border-dashed border-border/60 rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault()
            e.currentTarget.classList.add("border-primary")
          }}
          onDragLeave={(e) => {
            e.currentTarget.classList.remove("border-primary")
          }}
          onDrop={(e) => {
            e.preventDefault()
            e.currentTarget.classList.remove("border-primary")
            const dt = e.dataTransfer
            if (dt.files.length && fileInputRef.current) {
              fileInputRef.current.files = dt.files
              handleUpload({ target: fileInputRef.current } as React.ChangeEvent<HTMLInputElement>)
            }
          }}
        >
          <Upload className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
          <p className="text-base text-muted-foreground">
            Drag files here or click to upload
          </p>
          <p className="text-sm text-muted-foreground/60 mt-1">
            Images (JPG, PNG, WebP, SVG), PDF — Max 10 Mo
          </p>
        </div>
      )}

      {/* Files Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-32">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : filteredFiles.length === 0 ? (
        <p className="text-center text-muted-foreground py-8">
          {activeFolder ? `No file dans "${activeFolder}"` : "No file uploaded"}
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredFiles.map((file) => (
            <Card
              key={file.id}
              className={`group relative overflow-hidden transition-all ${
                selectionMode && selectedIds.has(file.id)
                  ? "ring-2 ring-primary"
                  : "hover:ring-1 hover:ring-border"
              }`}
            >
              <div
                className="aspect-square relative bg-muted/50 cursor-pointer"
                onClick={selectionMode ? () => toggleSelection(file.id) : () => {
                  const idx = filteredFiles.findIndex(f => f.id === file.id)
                  if (idx >= 0) setLightboxIndex(idx)
                }}
              >
                {file.mimeType.startsWith("image/") ? (
                  file.mimeType === "image/svg+xml" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={file.url}
                      alt={file.altText || file.filename}
                      className="object-contain w-full h-full p-3"
                    />
                  ) : (
                    <Image
                      src={file.url}
                      alt={file.altText || file.filename}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 16vw"
                    />
                  )
                ) : (
                  <div className="flex items-center justify-center h-full">
                    {getFileIcon(file.mimeType)}
                  </div>
                )}

                {/* Selection checkbox */}
                {selectionMode && (
                  <div className="absolute top-2 left-2 z-10">
                    {selectedIds.has(file.id) ? (
                      <CheckSquare className="h-5 w-5 text-primary bg-white rounded" />
                    ) : (
                      <Square className="h-5 w-5 text-muted-foreground bg-white/80 rounded" />
                    )}
                  </div>
                )}

                {/* Hover overlay with actions */}
                {!selectionMode && (
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                    <button
                      onClick={(e) => { e.stopPropagation(); copyUrl(file.url) }}
                      className="p-1.5 rounded-md bg-white/20 text-white hover:bg-white/30 transition-colors"
                      title="Copier l'URL"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); setRenamingId(file.id); setRenameValue(file.filename) }}
                      className="p-1.5 rounded-md bg-white/20 text-white hover:bg-white/30 transition-colors"
                      title="Rename"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); setMoveToFolder({ id: file.id, current: file.folder }) }}
                      className="p-1.5 rounded-md bg-white/20 text-white hover:bg-white/30 transition-colors"
                      title="Move to a folder"
                    >
                      <Folder className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(file.id) }}
                      className="p-1.5 rounded-md bg-red-500/40 text-white hover:bg-red-500/60 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* File info */}
              <div className="p-3">
                {renamingId === file.id ? (
                  <div className="flex items-center gap-1">
                    <input
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleRename(file.id)
                        if (e.key === "Escape") setRenamingId(null)
                      }}
                      className="flex-1 text-xs bg-muted rounded px-1.5 py-0.5 outline-none ring-1 ring-primary"
                      autoFocus
                    />
                    <button onClick={() => handleRename(file.id)} className="text-primary">
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => setRenamingId(null)} className="text-muted-foreground">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <p className="text-sm truncate font-medium">{file.filename}</p>
                )}
                <div className="flex items-center gap-1 mt-1">
                  <Badge variant="secondary" className="text-[10px] px-1.5">
                    {formatFileSize(file.size)}
                  </Badge>
                  {file.folder && (
                    <Badge variant="outline" className="text-[10px] px-1.5">
                      {file.folder}
                    </Badge>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Folder Dialog */}
      <Dialog open={folderDialogOpen} onOpenChange={setFolderDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Create a folder</DialogTitle>
          </DialogHeader>
          <Input
            placeholder="Folder name"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreateFolder()}
            autoFocus
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setFolderDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleCreateFolder} disabled={!newFolderName.trim()}>
              Creer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Move to Folder Dialog */}
      <Dialog open={!!moveToFolder} onOpenChange={() => setMoveToFolder(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Move to a folder</DialogTitle>
          </DialogHeader>
          <div className="space-y-1">
            <button
              onClick={() => moveToFolder && handleMoveToFolder(moveToFolder.id, null)}
              className={`flex items-center gap-2 w-full px-3 py-2 rounded-md text-sm hover:bg-accent transition-colors ${
                moveToFolder?.current === null ? "bg-accent font-medium" : ""
              }`}
            >
              <FolderOpen className="h-4 w-4" />
              Root (no folder)
            </button>
            {folders.map((folder) => (
              <button
                key={folder}
                onClick={() => moveToFolder && handleMoveToFolder(moveToFolder.id, folder)}
                className={`flex items-center gap-2 w-full px-3 py-2 rounded-md text-sm hover:bg-accent transition-colors ${
                  moveToFolder?.current === folder ? "bg-accent font-medium" : ""
                }`}
              >
                <Folder className="h-4 w-4" />
                {folder}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Rename Folder Dialog */}
      <Dialog open={!!renameFolderDialog} onOpenChange={() => setRenameFolderDialog(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Renamedr le dossier</DialogTitle>
          </DialogHeader>
          <Input
            placeholder="New nom du dossier"
            value={renameFolderValue}
            onChange={(e) => setRenameFolderValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleRenameFolder()}
            autoFocus
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameFolderDialog(null)}>
              Annuler
            </Button>
            <Button onClick={handleRenameFolder} disabled={!renameFolderValue.trim() || renameFolderValue.trim() === renameFolderDialog}>
              Renamedr
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Lightbox */}
      {lightboxIndex !== null && (() => {
        const file = filteredFiles[lightboxIndex]
        if (!file) return null
        return (
          <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center" onClick={() => setLightboxIndex(null)}>
            <div className="relative max-w-[90vw] max-h-[90vh] flex items-center justify-center" onClick={e => e.stopPropagation()}>
              {file.mimeType.startsWith("image/") ? (
                file.mimeType === "image/svg+xml" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={file.url} alt={file.filename} className="max-w-full max-h-[80vh] object-contain" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={file.url} alt={file.filename} className="max-w-full max-h-[80vh] object-contain" />
                )
              ) : (
                <div className="text-white text-center p-12">
                  {getFileIcon(file.mimeType)}
                  <p className="mt-4 text-lg">{file.filename}</p>
                </div>
              )}
            </div>

            {/* Navigation buttons */}
            {lightboxIndex > 0 && (
              <button
                onClick={(e) => { e.stopPropagation(); setLightboxIndex(lightboxIndex - 1) }}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}
            {lightboxIndex < filteredFiles.length - 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); setLightboxIndex(lightboxIndex + 1) }}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}

            {/* Close button */}
            <button
              onClick={() => setLightboxIndex(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            {/* File info bar */}
            <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white px-6 py-3 flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">{file.filename}</p>
                <p className="text-xs text-white/60">
                  {formatFileSize(file.size)}
                  {file.width && file.height && ` — ${file.width}x${file.height}`}
                  {file.folder && ` — ${file.folder}`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => { e.stopPropagation(); copyUrl(file.url) }}
                  className="px-3 py-1.5 rounded-md bg-white/10 text-white text-xs hover:bg-white/20 transition-colors"
                >
                  <Copy className="h-3.5 w-3.5 inline mr-1.5" />
                  Copy URL
                </button>
              </div>
            </div>
          </div>
        )
      })()}
    </div>
  )
}
