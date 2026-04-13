"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Upload, Loader2, ImageIcon, Search, Trash2, CheckSquare, Square, X,
  Copy, Check, Folder, FolderPlus, MoreHorizontal, Pencil,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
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
  folder?: string | null
  createdAt: string
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function MediaLibraryPage() {
  const [files, setFiles] = useState<MediaFile[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [search, setSearch] = useState("")
  const [selectionMode, setSelectionMode] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [deleting, setDeleting] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  // Folder state
  const [folders, setFolders] = useState<string[]>([])
  const [activeFolder, setActiveFolder] = useState<string | null>(null)
  const [showNewFolder, setShowNewFolder] = useState(false)
  const [newFolderName, setNewFolderName] = useState("")
  const [renamingFolder, setRenamingFolder] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState("")
  const [folderMenu, setFolderMenu] = useState<{ folder: string; x: number; y: number } | null>(null)
  const folderMenuRef = useRef<HTMLDivElement>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const newFolderRef = useRef<HTMLInputElement>(null)

  // Close folder context menu on outside click
  useEffect(() => {
    if (!folderMenu) return
    function onClick(e: MouseEvent) {
      if (folderMenuRef.current && !folderMenuRef.current.contains(e.target as Node)) {
        setFolderMenu(null)
      }
    }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [folderMenu])

  // Focus new folder input
  useEffect(() => {
    if (showNewFolder) setTimeout(() => newFolderRef.current?.focus(), 50)
  }, [showNewFolder])

  const fetchMedia = useCallback(async () => {
    try {
      const params = new URLSearchParams()
      if (search) params.set("search", search)
      if (activeFolder) params.set("folder", activeFolder)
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
  }, [search, activeFolder])

  const fetchFolders = useCallback(async () => {
    try {
      const res = await fetch("/api/media/folders")
      if (res.ok) {
        const data = await res.json()
        setFolders(data.folders || [])
      }
    } catch {
      // silently fail
    }
  }, [])

  useEffect(() => {
    fetchMedia()
  }, [fetchMedia])

  useEffect(() => {
    fetchFolders()
  }, [fetchFolders])

  const uploadFiles = useCallback(async (fileList: FileList | File[]) => {
    const filesToUpload = Array.from(fileList)
    if (!filesToUpload.length) return

    setUploading(true)

    for (const file of filesToUpload) {
      const formData = new FormData()
      formData.append("file", file)
      if (activeFolder) formData.append("folder", activeFolder)

      try {
        const res = await fetch("/api/media", {
          method: "POST",
          body: formData,
        })

        if (res.ok) {
          toast.success(`${file.name} uploaded successfully`)
        } else {
          const data = await res.json()
          toast.error(`Error: ${data.error}`)
        }
      } catch {
        toast.error(`Error uploading ${file.name}`)
      }
    }

    setUploading(false)
    fetchMedia()
    fetchFolders()
    if (fileInputRef.current) fileInputRef.current.value = ""
  }, [fetchMedia, fetchFolders, activeFolder])

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files) uploadFiles(e.target.files)
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    if (e.dataTransfer.files?.length) {
      uploadFiles(e.dataTransfer.files)
    }
  }

  async function handleCopyUrl(fileUrl: string, fileId: string) {
    try {
      await navigator.clipboard.writeText(window.location.origin + fileUrl)
      setCopiedId(fileId)
      toast.success("URL copied")
      setTimeout(() => setCopiedId(null), 2000)
    } catch {
      toast.error("Unable to copy URL")
    }
  }

  async function handleDelete(mediaId: string) {
    if (!confirm("Delete this file?")) return

    try {
      const res = await fetch(`/api/media/${mediaId}`, { method: "DELETE" })
      if (res.ok) {
        toast.success("File deleted")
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
    if (!confirm(`Delete ${selectedIds.size} file(s)?`)) return

    setDeleting(true)
    try {
      const res = await fetch("/api/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mediaIds: Array.from(selectedIds) }),
      })
      if (res.ok) {
        const data = await res.json()
        toast.success(`${data.deleted} file(s) deleted`)
        setSelectedIds(new Set())
        setSelectionMode(false)
        fetchMedia()
        fetchFolders()
      } else {
        toast.error("Error deleting")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setDeleting(false)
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
    setSelectedIds(new Set(files.map((f) => f.id)))
  }

  function exitSelectionMode() {
    setSelectionMode(false)
    setSelectedIds(new Set())
  }

  // ---- Folder operations ----
  async function handleCreateFolder() {
    const name = newFolderName.trim()
    if (!name) return
    if (folders.includes(name)) {
      toast.error("This folder already exists")
      return
    }
    setFolders((prev) => [...prev, name].sort())
    setActiveFolder(name)
    setNewFolderName("")
    setShowNewFolder(false)
    toast.success(`Folder "${name}" created`)
  }

  async function handleRenameFolder(oldName: string) {
    const newName = renameValue.trim()
    if (!newName || newName === oldName) {
      setRenamingFolder(null)
      return
    }
    try {
      const res = await fetch("/api/media/folders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldName, newName }),
      })
      if (res.ok) {
        toast.success(`Renamed "${oldName}" to "${newName}"`)
        if (activeFolder === oldName) setActiveFolder(newName)
        fetchFolders()
        fetchMedia()
      } else {
        toast.error("Error renaming")
      }
    } catch {
      toast.error("Connection error")
    }
    setRenamingFolder(null)
  }

  async function handleDeleteFolder(folderName: string) {
    if (folderName === "general") return
    if (!confirm(`Delete folder "${folderName}"? Files will be moved to "general".`)) return
    try {
      const res = await fetch(`/api/media/folders?name=${encodeURIComponent(folderName)}`, {
        method: "DELETE",
      })
      if (res.ok) {
        const data = await res.json()
        toast.success(`Folder deleted — ${data.movedFiles} file(s) moved`)
        if (activeFolder === folderName) setActiveFolder(null)
        fetchFolders()
        fetchMedia()
      } else {
        toast.error("Error deleting")
      }
    } catch {
      toast.error("Connection error")
    }
    setFolderMenu(null)
  }

  async function handleMoveFile(fileId: string, folder: string) {
    try {
      const res = await fetch(`/api/media/${fileId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder }),
      })
      if (res.ok) {
        toast.success(`Moved to "${folder}"`)
        fetchMedia()
        fetchFolders()
      } else {
        toast.error("Error moving file")
      }
    } catch {
      toast.error("Connection error")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Media Library</h1>
          <p className="text-muted-foreground">
            All your uploaded files
          </p>
        </div>
        <div className="flex items-center gap-2">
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
                onClick={() => setSelectionMode(true)}
                disabled={files.length === 0}
              >
                <CheckSquare className="mr-2 h-4 w-4" />
                Select
              </Button>
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Upload
                  </>
                )}
              </Button>
            </>
          ) : (
            <>
              <span className="text-sm text-muted-foreground">
                {selectedIds.size} selected
              </span>
              <Button variant="outline" size="sm" onClick={selectAll}>
                Select all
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
              <Button variant="ghost" size="sm" onClick={exitSelectionMode}>
                <X className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Folder pills */}
      <div className="flex gap-2 items-center flex-wrap">
        <button
          onClick={() => setActiveFolder(null)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
            activeFolder === null
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:text-foreground hover:bg-muted border border-border/40"
          )}
        >
          All
        </button>
        {folders.map((folder) => (
          renamingFolder === folder ? (
            <input
              key={folder}
              type="text"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onBlur={() => handleRenameFolder(folder)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleRenameFolder(folder)
                if (e.key === "Escape") setRenamingFolder(null)
              }}
              autoFocus
              className="h-8 w-28 px-2 rounded-lg border border-primary/50 bg-background text-sm font-medium focus:outline-none"
            />
          ) : (
            <button
              key={folder}
              onClick={() => setActiveFolder(activeFolder === folder ? null : folder)}
              onContextMenu={(e) => {
                e.preventDefault()
                setFolderMenu({ folder, x: e.clientX, y: e.clientY })
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors group relative",
                activeFolder === folder
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted border border-border/40"
              )}
            >
              <Folder className="h-3.5 w-3.5" />
              {folder}
              <span
                onClick={(e) => {
                  e.stopPropagation()
                  setFolderMenu({ folder, x: e.clientX, y: e.clientY })
                }}
                className={cn(
                  "ml-1 rounded p-0.5 hover:bg-black/10 dark:hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity",
                  activeFolder === folder && "hover:bg-white/20"
                )}
              >
                <MoreHorizontal className="h-3.5 w-3.5" />
              </span>
            </button>
          )
        ))}
        {showNewFolder ? (
          <div className="flex items-center gap-1">
            <input
              ref={newFolderRef}
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreateFolder()
                if (e.key === "Escape") { setShowNewFolder(false); setNewFolderName("") }
              }}
              onBlur={() => {
                if (!newFolderName.trim()) { setShowNewFolder(false); setNewFolderName("") }
              }}
              placeholder="Folder name..."
              className="h-8 w-32 px-2 rounded-lg border border-primary/50 bg-background text-sm font-medium placeholder:text-muted-foreground/40 focus:outline-none"
            />
            <Button size="sm" variant="ghost" onClick={handleCreateFolder}>
              <Check className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowNewFolder(true)}
            className="gap-1.5"
          >
            <FolderPlus className="h-3.5 w-3.5" />
            New folder
          </Button>
        )}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-32">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : files.length === 0 ? (
        <div
          className={cn(
            "border-2 border-dashed rounded-xl p-16 text-center cursor-pointer transition-all",
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border/60 hover:border-border hover:bg-muted/30"
          )}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {uploading ? (
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-muted-foreground mb-3" />
          ) : (
            <Upload className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
          )}
          <p className="text-sm font-medium">
            {search
              ? "No files found"
              : activeFolder
                ? `Folder "${activeFolder}" is empty`
                : "Drag files here"}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            or click to select &bull; PNG, JPG, SVG, PDF &bull; Max 10 MB
          </p>
        </div>
      ) : (
        <>
          {/* Drag-drop upload zone */}
          <div
            className={cn(
              "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all",
              isDragging
                ? "border-primary bg-primary/5"
                : "border-border/60 hover:border-border hover:bg-muted/30"
            )}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {uploading ? (
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground mb-3" />
            ) : (
              <Upload className="mx-auto h-8 w-8 text-muted-foreground mb-3" />
            )}
            <p className="text-sm font-medium">Drag files here</p>
            <p className="text-xs text-muted-foreground mt-1">or click to select</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {files.map((file) => (
            <Card
              key={file.id}
              className={`group relative overflow-hidden cursor-pointer ${
                selectionMode && selectedIds.has(file.id)
                  ? "ring-2 ring-primary"
                  : ""
              }`}
              onClick={selectionMode ? () => toggleSelection(file.id) : undefined}
            >
              <div className="aspect-square relative bg-muted">
                {file.mimeType.startsWith("image/") ? (
                  <Image
                    src={file.url}
                    alt={file.altText || file.filename}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 50vw, (max-width: 1024px) 25vw, 16vw"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <ImageIcon className="h-8 w-8 text-muted-foreground" />
                  </div>
                )}

                {/* Folder badge */}
                {file.folder && file.folder !== "general" && (
                  <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-black/50 text-white text-[10px] rounded-full backdrop-blur-sm flex items-center gap-1 z-10">
                    <Folder className="h-2.5 w-2.5" />
                    {file.folder}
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

                {/* Hover overlay (only in non-selection mode) */}
                {!selectionMode && (
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleCopyUrl(file.url, file.id)
                      }}
                      className="p-2 rounded-lg bg-white/20 hover:bg-white/30 text-white transition-colors"
                      title="Copy URL"
                    >
                      {copiedId === file.id ? (
                        <Check className="h-4 w-4 text-green-400" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                    {/* Move to folder dropdown */}
                    {folders.length > 0 && (
                      <MoveToFolderButton
                        folders={folders}
                        currentFolder={file.folder || "general"}
                        onMove={(f) => handleMoveFile(file.id, f)}
                      />
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete(file.id)
                      }}
                      className="p-2 rounded-lg bg-white/20 hover:bg-red-500/80 text-white transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
              <div className="p-2">
                <p className="text-xs truncate">{file.filename}</p>
                <Badge variant="secondary" className="text-[10px] mt-1">
                  {formatFileSize(file.size)}
                </Badge>
              </div>
            </Card>
          ))}
          </div>
        </>
      )}

      {/* Folder context menu */}
      {folderMenu && (
        <div
          ref={folderMenuRef}
          className="fixed z-50 min-w-[160px] rounded-lg border border-border bg-popover shadow-lg py-1"
          style={{ top: folderMenu.y, left: folderMenu.x }}
        >
          <button
            onClick={() => {
              setRenamingFolder(folderMenu.folder)
              setRenameValue(folderMenu.folder)
              setFolderMenu(null)
            }}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-accent transition-colors text-left"
          >
            <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
            Rename
          </button>
          {folderMenu.folder !== "general" && (
            <button
              onClick={() => handleDeleteFolder(folderMenu.folder)}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-destructive/10 text-destructive transition-colors text-left"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete folder
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Move To Folder Button ──────────────────────────────────────────

function MoveToFolderButton({
  folders,
  currentFolder,
  onMove,
}: {
  folders: string[]
  currentFolder: string
  onMove: (folder: string) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [open])

  const available = folders.filter((f) => f !== currentFolder)
  if (available.length === 0) return null

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={(e) => {
          e.stopPropagation()
          setOpen(!open)
        }}
        className="p-2 rounded-lg bg-white/20 hover:bg-white/30 text-white transition-colors"
        title="Move to folder"
      >
        <Folder className="h-4 w-4" />
      </button>
      {open && (
        <div className="absolute bottom-full mb-1 right-0 z-50 min-w-[120px] rounded-lg border border-border bg-popover shadow-lg py-1">
          <p className="px-3 py-1 text-[10px] text-muted-foreground font-medium">Move to</p>
          {available.map((f) => (
            <button
              key={f}
              onClick={(e) => {
                e.stopPropagation()
                onMove(f)
                setOpen(false)
              }}
              className="flex items-center gap-2 w-full px-3 py-1.5 text-xs hover:bg-accent transition-colors text-left"
            >
              <Folder className="h-3 w-3 text-muted-foreground" />
              {f}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
