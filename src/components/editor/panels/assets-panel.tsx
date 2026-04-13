"use client"

import { useState, useEffect, useCallback, useRef, useMemo } from "react"
import { useEditorStore } from "@/stores/editor-store"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { ELEMENT_REGISTRY } from "@/lib/element-registry"
import {
  Search,
  Upload,
  Image as ImageIcon,
  Smile,
  Loader2,
  X,
  Plus,
  Folder,
  FolderPlus,
  Film,
  FileText,
  ImagePlus,
  MoreHorizontal,
  Pencil,
  Trash2,
  FolderInput,
} from "lucide-react"
import * as LucideIcons from "lucide-react"
import { toast } from "sonner"

// ---- Types ----

interface MediaItem {
  id: string
  filename: string
  url: string
  mimeType: string
  size: number
  width?: number | null
  height?: number | null
  altText?: string | null
  folder?: string | null
  tags?: string | null
  createdAt: string
}

type AssetTab = "images" | "icons"

// ---- Helpers ----

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function isImageMime(mimeType: string): boolean {
  return mimeType.startsWith("image/")
}

function isVideoMime(mimeType: string): boolean {
  return mimeType.startsWith("video/")
}

// ---- Popular Icon Names ----

const POPULAR_ICONS = [
  "Star", "Heart", "Check", "X", "Plus", "Minus", "ArrowRight", "ArrowLeft",
  "ChevronRight", "ChevronDown", "Mail", "Phone", "MapPin", "Clock",
  "User", "Users", "Settings", "Search", "Home", "Menu", "Globe",
  "Zap", "Shield", "Award", "Target", "TrendingUp", "BarChart",
  "Code", "Terminal", "Database", "Server", "Cloud", "Wifi",
  "Camera", "Video", "Music", "Headphones", "Mic", "Play",
  "Github", "Twitter", "Linkedin", "Facebook", "Instagram", "Youtube",
  "Send", "MessageCircle", "Bell", "Calendar", "Bookmark", "Download",
  "Eye", "Lock", "Unlock", "Key", "CreditCard", "ShoppingCart",
  "Package", "Truck", "Gift", "Sparkles", "Flame", "Rocket",
]

// ---- Main Panel ----

export function AssetsPanel() {
  const [activeTab, setActiveTab] = useState<AssetTab>("images")

  return (
    <div className="flex h-full flex-col">
      {/* Panel header */}
      <div className="flex items-center justify-between border-b border-border/30 px-3 py-2">
        <span className="text-xs font-semibold text-foreground">Assets</span>
      </div>

      {/* Tab toggle */}
      <div className="p-2">
        <div className="flex items-center gap-0.5 bg-muted/50 rounded-md p-0.5">
          <button
            onClick={() => setActiveTab("images")}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded text-xs font-medium transition-colors",
              activeTab === "images"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <ImageIcon className="h-3 w-3" />
            Images
          </button>
          <button
            onClick={() => setActiveTab("icons")}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded text-xs font-medium transition-colors",
              activeTab === "icons"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Smile className="h-3 w-3" />
            Icons
          </button>
        </div>
      </div>

      {activeTab === "images" ? <ImagesTab /> : <IconsTab />}
    </div>
  )
}

// ─── Folder Context Menu ─────────────────────────────────────────────

function FolderContextMenu({
  folder,
  position,
  onRename,
  onDelete,
  onClose,
}: {
  folder: string
  position: { x: number; y: number }
  onRename: () => void
  onDelete: () => void
  onClose: () => void
}) {
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [onClose])

  return (
    <div
      ref={menuRef}
      className="fixed z-50 min-w-[140px] rounded-lg border border-border bg-popover shadow-lg py-1"
      style={{ top: position.y, left: position.x }}
    >
      <button
        onClick={onRename}
        className="flex items-center gap-2 w-full px-3 py-1.5 text-[11px] hover:bg-accent transition-colors text-left"
      >
        <Pencil className="h-3 w-3 text-muted-foreground" />
        Rename
      </button>
      {folder !== "general" && (
        <button
          onClick={onDelete}
          className="flex items-center gap-2 w-full px-3 py-1.5 text-[11px] hover:bg-destructive/10 text-destructive transition-colors text-left"
        >
          <Trash2 className="h-3 w-3" />
          Delete folder
        </button>
      )}
    </div>
  )
}

// ─── Images Tab ─────────────────────────────────────────────────────

function ImagesTab() {
  const addNode = useEditorStore((s) => s.addNode)
  const updateNodeProps = useEditorStore((s) => s.updateNodeProps)
  const pushHistory = useEditorStore((s) => s.pushHistory)

  const [media, setMedia] = useState<MediaItem[]>([])
  const [folders, setFolders] = useState<string[]>([])
  const [activeFolder, setActiveFolder] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)

  // Folder management states
  const [showNewFolderInput, setShowNewFolderInput] = useState(false)
  const [newFolderName, setNewFolderName] = useState("")
  const [contextMenu, setContextMenu] = useState<{ folder: string; x: number; y: number } | null>(null)
  const [renamingFolder, setRenamingFolder] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState("")
  const [movingFileId, setMovingFileId] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const newFolderInputRef = useRef<HTMLInputElement>(null)

  // ---- Fetch media ----
  const fetchMedia = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (activeFolder) params.set("folder", activeFolder)
      if (search.trim()) params.set("search", search.trim())
      const qs = params.toString()
      const res = await fetch(`/api/media${qs ? `?${qs}` : ""}`)
      if (res.ok) {
        const data = await res.json()
        setMedia(data)
      }
    } catch {
      toast.error("Failed to load media files")
    }
    setLoading(false)
  }, [activeFolder, search])

  // ---- Fetch folders ----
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

  // ---- Client-side filter (images + videos only) ----
  const filteredMedia = useMemo(() => {
    return media.filter(
      (m) => isImageMime(m.mimeType) || isVideoMime(m.mimeType)
    )
  }, [media])

  // ---- Upload handler ----
  const handleUpload = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return
      setUploading(true)
      let uploaded = 0

      for (const file of Array.from(files)) {
        const formData = new FormData()
        formData.append("file", file)
        if (activeFolder) formData.append("folder", activeFolder)

        try {
          const res = await fetch("/api/media", {
            method: "POST",
            body: formData,
          })
          if (!res.ok) {
            const err = await res.json()
            toast.error(err.error || `Failed to upload ${file.name}`)
            continue
          }
          uploaded++
        } catch {
          toast.error(`Failed to upload ${file.name}`)
        }
      }

      if (uploaded > 0) {
        toast.success(
          uploaded === 1
            ? "File uploaded successfully"
            : `${uploaded} files uploaded`
        )
        fetchMedia()
        fetchFolders()
      }

      setUploading(false)
    },
    [activeFolder, fetchMedia, fetchFolders]
  )

  // ---- Folder CRUD ----
  const handleCreateFolder = useCallback(async () => {
    const name = newFolderName.trim()
    if (!name) return
    if (folders.includes(name)) {
      toast.error("Folder already exists")
      return
    }
    setFolders((prev) => [...prev, name].sort())
    setActiveFolder(name)
    setNewFolderName("")
    setShowNewFolderInput(false)
    toast.success(`Folder "${name}" created`)
  }, [newFolderName, folders])

  const handleRenameFolder = useCallback(async (oldName: string, newName: string) => {
    if (!newName.trim() || newName.trim() === oldName) {
      setRenamingFolder(null)
      return
    }
    try {
      const res = await fetch("/api/media/folders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldName, newName: newName.trim() }),
      })
      if (res.ok) {
        toast.success(`Renamed "${oldName}" to "${newName.trim()}"`)
        if (activeFolder === oldName) setActiveFolder(newName.trim())
        fetchFolders()
        fetchMedia()
      } else {
        toast.error("Failed to rename folder")
      }
    } catch {
      toast.error("Failed to rename folder")
    }
    setRenamingFolder(null)
  }, [activeFolder, fetchFolders, fetchMedia])

  const handleDeleteFolder = useCallback(async (folderName: string) => {
    if (folderName === "general") return
    try {
      const res = await fetch(`/api/media/folders?name=${encodeURIComponent(folderName)}`, {
        method: "DELETE",
      })
      if (res.ok) {
        const data = await res.json()
        toast.success(`Deleted "${folderName}" — ${data.movedFiles} files moved to general`)
        if (activeFolder === folderName) setActiveFolder(null)
        fetchFolders()
        fetchMedia()
      } else {
        toast.error("Failed to delete folder")
      }
    } catch {
      toast.error("Failed to delete folder")
    }
    setContextMenu(null)
  }, [activeFolder, fetchFolders, fetchMedia])

  const handleMoveFile = useCallback(async (fileId: string, targetFolder: string) => {
    try {
      const res = await fetch(`/api/media/${fileId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder: targetFolder }),
      })
      if (res.ok) {
        toast.success(`Moved to "${targetFolder}"`)
        fetchMedia()
        fetchFolders()
      } else {
        toast.error("Failed to move file")
      }
    } catch {
      toast.error("Failed to move file")
    }
    setMovingFileId(null)
  }, [fetchMedia, fetchFolders])

  // ---- Insert image into canvas ----
  const insertImage = useCallback(
    (item: MediaItem) => {
      pushHistory()
      const store = useEditorStore.getState()

      let parentId: string | null = null
      if (store.selectedNodeId) {
        const selectedNode = store.nodes[store.selectedNodeId]
        const meta = selectedNode ? ELEMENT_REGISTRY[selectedNode.type] : null
        if (meta?.isContainer) {
          parentId = selectedNode.id
        } else if (selectedNode?.parentId) {
          parentId = selectedNode.parentId
        }
      }

      if (!parentId && store.rootNodeIds.length > 0) {
        const lastRootId = store.rootNodeIds[store.rootNodeIds.length - 1]
        const lastRoot = store.nodes[lastRootId]
        if (lastRoot?.children.length > 0) {
          parentId = lastRoot.children[0]
        } else {
          parentId = lastRootId
        }
      }

      if (!parentId) {
        const sectionId = addNode("section", null)
        parentId = addNode("container", sectionId)
      }

      const nodeId = addNode("image", parentId)
      if (nodeId) {
        updateNodeProps(nodeId, {
          src: item.url,
          alt: item.altText || item.filename,
        })
        toast.success(`Inserted "${item.filename}"`)
      }
    },
    [addNode, updateNodeProps, pushHistory]
  )

  // Focus new folder input when shown
  useEffect(() => {
    if (showNewFolderInput) {
      setTimeout(() => newFolderInputRef.current?.focus(), 50)
    }
  }, [showNewFolderInput])

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Upload + Search + Folders */}
      <div className="px-2 pb-2 space-y-1.5">
        {/* Upload button */}
        <label
          className={cn(
            "flex items-center justify-center gap-1.5 h-7 rounded-md text-[11px] font-medium cursor-pointer transition-colors",
            "bg-foreground text-background hover:bg-foreground/90",
            uploading && "opacity-50 cursor-not-allowed"
          )}
        >
          {uploading ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Upload className="h-3 w-3" />
          )}
          {uploading ? "Uploading..." : "Upload"}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={(e) => handleUpload(e.target.files)}
            className="hidden"
            disabled={uploading}
          />
        </label>

        {/* Folder pills + New folder */}
        <div className="flex gap-1 overflow-x-auto scrollbar-none pb-0.5 items-center">
          <button
            onClick={() => setActiveFolder(null)}
            className={cn(
              "shrink-0 inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium transition-colors",
              activeFolder === null
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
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
                onBlur={() => handleRenameFolder(folder, renameValue)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleRenameFolder(folder, renameValue)
                  if (e.key === "Escape") setRenamingFolder(null)
                }}
                autoFocus
                className="shrink-0 w-20 h-5 px-1.5 rounded-md border border-primary/50 bg-background text-[10px] font-medium focus:outline-none"
              />
            ) : (
              <button
                key={folder}
                onClick={() =>
                  setActiveFolder(activeFolder === folder ? null : folder)
                }
                onContextMenu={(e) => {
                  e.preventDefault()
                  setContextMenu({ folder, x: e.clientX, y: e.clientY })
                }}
                className={cn(
                  "shrink-0 inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium transition-colors group relative",
                  activeFolder === folder
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                <Folder className="h-2.5 w-2.5" />
                {folder}
                <span
                  onClick={(e) => {
                    e.stopPropagation()
                    setContextMenu({ folder, x: e.clientX, y: e.clientY })
                  }}
                  className={cn(
                    "ml-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity",
                    activeFolder === folder && "hover:bg-white/20"
                  )}
                >
                  <MoreHorizontal className="h-2.5 w-2.5" />
                </span>
              </button>
            )
          ))}
          {showNewFolderInput ? (
            <div className="shrink-0 flex items-center gap-0.5">
              <input
                ref={newFolderInputRef}
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreateFolder()
                  if (e.key === "Escape") {
                    setShowNewFolderInput(false)
                    setNewFolderName("")
                  }
                }}
                onBlur={() => {
                  if (!newFolderName.trim()) {
                    setShowNewFolderInput(false)
                    setNewFolderName("")
                  }
                }}
                placeholder="Name..."
                className="w-16 h-5 px-1.5 rounded-md border border-primary/50 bg-background text-[10px] font-medium placeholder:text-muted-foreground/40 focus:outline-none"
              />
              <button
                onClick={handleCreateFolder}
                className="shrink-0 p-0.5 rounded hover:bg-muted"
              >
                <Plus className="h-3 w-3 text-primary" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowNewFolderInput(true)}
              className="shrink-0 inline-flex items-center justify-center w-5 h-5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              title="New folder"
            >
              <FolderPlus className="h-3 w-3" />
            </button>
          )}
        </div>

        {/* Search input */}
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground/50" />
          <input
            ref={searchInputRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search files..."
            className="w-full h-7 pl-7 pr-7 rounded-md border border-border/40 bg-background text-[11px] placeholder:text-muted-foreground/40 focus:border-primary/50 focus:outline-none"
          />
          {search && (
            <button
              onClick={() => {
                setSearch("")
                searchInputRef.current?.focus()
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground/50 hover:text-foreground"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* Content area */}
      <ScrollArea className="flex-1">
        {loading ? (
          <div className="px-2 pb-2 grid grid-cols-2 gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i}>
                <div className="aspect-[4/3] rounded-md bg-muted animate-pulse" />
              </div>
            ))}
          </div>
        ) : filteredMedia.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="rounded-xl bg-muted/50 p-4 mb-3">
              <ImagePlus className="h-8 w-8 text-muted-foreground/40" />
            </div>
            <p className="text-[11px] font-medium text-muted-foreground mb-1">
              {search ? "No results found" : activeFolder ? `"${activeFolder}" is empty` : "No assets yet"}
            </p>
            <p className="text-[10px] text-muted-foreground/60 max-w-[180px]">
              {search
                ? `No files match "${search}"`
                : "Upload images and videos to use in your pages"}
            </p>
            {!search && (
              <label className="mt-3 inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-medium text-foreground bg-muted hover:bg-muted/80 transition-colors cursor-pointer">
                <Upload className="h-3 w-3" />
                Upload files
                <input
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  onChange={(e) => handleUpload(e.target.files)}
                  className="hidden"
                />
              </label>
            )}
          </div>
        ) : (
          <div className="px-2 pb-2 grid grid-cols-2 gap-2">
            {filteredMedia.map((item) => (
              <MediaThumbnail
                key={item.id}
                item={item}
                onClick={() => insertImage(item)}
                folders={folders}
                isMoving={movingFileId === item.id}
                onStartMove={() => setMovingFileId(item.id)}
                onMove={(targetFolder) => handleMoveFile(item.id, targetFolder)}
                onCancelMove={() => setMovingFileId(null)}
              />
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Context menu */}
      {contextMenu && (
        <FolderContextMenu
          folder={contextMenu.folder}
          position={{ x: contextMenu.x, y: contextMenu.y }}
          onRename={() => {
            setRenamingFolder(contextMenu.folder)
            setRenameValue(contextMenu.folder)
            setContextMenu(null)
          }}
          onDelete={() => handleDeleteFolder(contextMenu.folder)}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  )
}

// ─── Media Thumbnail Card ───────────────────────────────────────────

function MediaThumbnail({
  item,
  onClick,
  folders,
  isMoving,
  onStartMove,
  onMove,
  onCancelMove,
}: {
  item: MediaItem
  onClick: () => void
  folders: string[]
  isMoving: boolean
  onStartMove: () => void
  onMove: (folder: string) => void
  onCancelMove: () => void
}) {
  const [showTooltip, setShowTooltip] = useState(false)
  const isImage = isImageMime(item.mimeType)
  const isVideo = isVideoMime(item.mimeType)

  if (isMoving) {
    return (
      <div className="rounded-md border border-primary/30 bg-primary/5 p-2 space-y-1.5">
        <p className="text-[9px] font-medium text-foreground/70 truncate">{item.filename}</p>
        <p className="text-[8px] text-muted-foreground">Move to:</p>
        <div className="flex flex-wrap gap-1">
          {folders.filter(f => f !== item.folder).map(f => (
            <button
              key={f}
              onClick={() => onMove(f)}
              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] bg-muted hover:bg-muted/80 transition-colors"
            >
              <Folder className="h-2 w-2" />
              {f}
            </button>
          ))}
        </div>
        <button
          onClick={onCancelMove}
          className="text-[9px] text-muted-foreground hover:text-foreground transition-colors"
        >
          Cancel
        </button>
      </div>
    )
  }

  return (
    <div>
      <button
        onClick={onClick}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className={cn(
          "relative aspect-[4/3] w-full rounded-md overflow-hidden bg-muted group transition-all",
          "hover:ring-2 hover:ring-primary/50 hover:shadow-md",
          "active:scale-[0.96]",
          "focus:outline-none focus:ring-2 focus:ring-primary/50"
        )}
        title={`Insert ${item.filename}`}
      >
        {isImage ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.url}
              alt={item.altText || item.filename}
              className="h-full w-full object-cover"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.style.display = "none"
                const fallback = e.currentTarget
                  .nextElementSibling as HTMLElement | null
                if (fallback?.dataset.fallback) fallback.style.display = "flex"
              }}
            />
            <div
              data-fallback="true"
              className="w-full h-full items-center justify-center flex-col gap-1 text-muted-foreground"
              style={{ display: "none" }}
            >
              <ImageIcon className="h-4 w-4 opacity-40" />
              <span className="text-[8px] truncate max-w-full px-1">
                {item.filename}
              </span>
            </div>
          </>
        ) : isVideo ? (
          <div className="flex h-full w-full items-center justify-center bg-muted/80">
            <Film className="h-6 w-6 text-muted-foreground/40" />
          </div>
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-muted/80">
            <FileText className="h-6 w-6 text-muted-foreground/40" />
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-end justify-between p-1">
          <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center flex-1">
            <div className="rounded-full bg-white/90 p-1.5">
              <Plus className="h-3.5 w-3.5 text-gray-800" />
            </div>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onStartMove()
            }}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded bg-white/20 hover:bg-white/30 text-white"
            title="Move to folder"
          >
            <FolderInput className="h-3 w-3" />
          </button>
        </div>

        {/* Folder badge */}
        {item.folder && item.folder !== "general" && (
          <div className="absolute top-1 left-1 px-1.5 py-0.5 bg-black/50 text-white text-[8px] rounded-full backdrop-blur-sm flex items-center gap-0.5">
            <Folder className="h-2 w-2" />
            {item.folder}
          </div>
        )}

        {/* Tooltip */}
        {showTooltip && (
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-50 pointer-events-none">
            <div className="rounded-md bg-popover border border-border shadow-lg px-2.5 py-1.5 text-left whitworkspace-nowrap">
              <div className="text-[10px] font-medium text-foreground truncate max-w-[160px]">
                {item.filename}
              </div>
              <div className="text-[9px] text-muted-foreground">
                {formatFileSize(item.size)}
                {item.width && item.height && (
                  <span>
                    {" "}
                    &middot; {item.width}&times;{item.height}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </button>
    </div>
  )
}

// ─── Icons Tab ──────────────────────────────────────────────────────

function IconsTab() {
  const addNode = useEditorStore((s) => s.addNode)
  const updateNodeProps = useEditorStore((s) => s.updateNodeProps)
  const pushHistory = useEditorStore((s) => s.pushHistory)

  const [search, setSearch] = useState("")

  const allIconNames = Object.keys(LucideIcons).filter((name) => {
    if (name === "default" || name === "createLucideIcon" || name === "icons")
      return false
    if (!/^[A-Z]/.test(name)) return false
    const component = (LucideIcons as Record<string, unknown>)[name]
    if (typeof component === "function") return true
    if (
      typeof component === "object" &&
      component !== null &&
      "render" in component
    )
      return true
    return false
  })

  const filteredIcons = search
    ? allIconNames
        .filter((name) =>
          name.toLowerCase().includes(search.toLowerCase())
        )
        .slice(0, 60)
    : POPULAR_ICONS

  const insertIcon = (iconName: string) => {
    pushHistory()
    const store = useEditorStore.getState()

    let parentId: string | null = null
    if (store.selectedNodeId) {
      const selectedNode = store.nodes[store.selectedNodeId]
      if (
        selectedNode?.children !== undefined &&
        selectedNode.children.length >= 0
      ) {
        parentId = selectedNode.id
      } else if (selectedNode?.parentId) {
        parentId = selectedNode.parentId
      }
    }

    if (!parentId && store.rootNodeIds.length > 0) {
      const lastRootId = store.rootNodeIds[store.rootNodeIds.length - 1]
      const lastRoot = store.nodes[lastRootId]
      if (lastRoot?.children.length > 0) {
        parentId = lastRoot.children[0]
      } else {
        parentId = lastRootId
      }
    }

    if (!parentId) {
      const sectionId = addNode("section", null)
      parentId = addNode("container", sectionId)
    }

    const nodeId = addNode("icon", parentId)
    if (nodeId) {
      updateNodeProps(nodeId, { iconName })
    }
  }

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="px-2 pb-2">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search 1,500+ icons..."
            className="w-full h-7 rounded-md border border-border/50 bg-muted/50 pl-7 pr-2 text-[11px] placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring/30"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-1.5 top-1/2 -translate-y-1/2"
            >
              <X className="h-3 w-3 text-muted-foreground" />
            </button>
          )}
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="px-2 pb-2">
          {!search && (
            <p className="text-[9px] text-muted-foreground mb-1.5 uppercase tracking-wider font-medium">
              Popular
            </p>
          )}
          <div className="grid grid-cols-6 gap-0.5">
            {filteredIcons.map((name) => {
              const Icon = (
                LucideIcons as unknown as Record<
                  string,
                  React.ComponentType<{ className?: string }>
                >
              )[name]
              if (!Icon) return null
              if (
                typeof Icon !== "function" &&
                !(typeof Icon === "object" && "render" in Icon)
              )
                return null
              return (
                <button
                  key={name}
                  onClick={() => insertIcon(name)}
                  className="flex items-center justify-center aspect-square rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                  title={name}
                >
                  <Icon className="h-4 w-4" />
                </button>
              )
            })}
          </div>

          {filteredIcons.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <Search className="h-6 w-6 mb-2 opacity-40" />
              <p className="text-[11px]">
                No icons matching &quot;{search}&quot;
              </p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
