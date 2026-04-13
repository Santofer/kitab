"use client"

import { useState, useRef, useCallback } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { Upload, ImageIcon, Link2, X, Loader2, Search, Camera } from "lucide-react"

interface MediaFile {
  id: string
  filename: string
  url: string
  mimeType: string
  width?: number | null
  height?: number | null
  altText?: string | null
}

interface StockPhoto {
  id: number
  alt: string
  photographer: string
  src: { medium: string; large: string }
}

interface ImagePickerFieldProps {
  value: string
  onChange: (url: string) => void
  onBlur?: () => void
  label?: string
  placeholder?: string
  className?: string
}

export function ImagePickerField({
  value,
  onChange,
  onBlur,
  placeholder = "https://...",
  className,
}: ImagePickerFieldProps) {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<"upload" | "library" | "url" | "stock">("upload")
  const [uploading, setUploading] = useState(false)
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([])
  const [loadingMedia, setLoadingMedia] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Stock photos state
  const [stockQuery, setStockQuery] = useState("")
  const [stockPhotos, setStockPhotos] = useState<StockPhoto[]>([])
  const [loadingStock, setLoadingStock] = useState(false)
  const [stockPage, setStockPage] = useState(1)
  const [stockHasMore, setStockHasMore] = useState(false)

  const fetchMedia = useCallback(async (search?: string) => {
    setLoadingMedia(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (search) params.set("search", search)
      const res = await fetch(`/api/media?${params.toString()}`)
      if (res.ok) {
        const data = await res.json()
        setMediaFiles(data)
      } else {
        setError(res.status === 401 ? "Not authenticated — please log in again" : "Unable to load media library")
      }
    } catch {
      setError("Network error — unable to load media")
    } finally {
      setLoadingMedia(false)
    }
  }, [])

  const fetchStockPhotos = useCallback(async (q: string, page = 1) => {
    if (!q.trim()) return
    setLoadingStock(true)
    setError(null)
    try {
      const res = await fetch(
        `/api/stock-photos?q=${encodeURIComponent(q)}&page=${page}&per_page=20`
      )
      if (res.ok) {
        const data = await res.json()
        setStockPhotos((prev) => (page === 1 ? data.photos : [...prev, ...data.photos]))
        setStockHasMore(!!data.next_page)
        setStockPage(page)
      } else {
        const data = await res.json().catch(() => ({}))
        setError(data.error || "Failed to search stock photos")
      }
    } catch {
      setError("Network error — unable to search stock photos")
    } finally {
      setLoadingStock(false)
    }
  }, [])

  const handleOpen = useCallback(
    (isOpen: boolean) => {
      setOpen(isOpen)
      if (isOpen) {
        fetchMedia()
      }
    },
    [fetchMedia]
  )

  const handleUpload = useCallback(
    async (file: File) => {
      if (!file) return
      setUploading(true)
      setError(null)
      try {
        const formData = new FormData()
        formData.append("file", file)
        formData.append("folder", "editor")

        const res = await fetch("/api/media", {
          method: "POST",
          body: formData,
        })

        if (res.ok) {
          const media = await res.json()
          onChange(media.url)
          onBlur?.()
          setOpen(false)
        } else {
          setError(res.status === 401 ? "Not authenticated — please log in again" : "Upload failed")
        }
      } catch {
        setError("Network error — upload failed")
      } finally {
        setUploading(false)
      }
    },
    [onChange, onBlur]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)
      const file = e.dataTransfer.files?.[0]
      if (file && file.type.startsWith("image/")) {
        handleUpload(file)
      }
    },
    [handleUpload]
  )

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) handleUpload(file)
    },
    [handleUpload]
  )

  const handleSelectMedia = useCallback(
    (media: MediaFile) => {
      onChange(media.url)
      onBlur?.()
      setOpen(false)
    },
    [onChange, onBlur]
  )

  const handleSearch = useCallback(
    (q: string) => {
      setSearchQuery(q)
      fetchMedia(q)
    },
    [fetchMedia]
  )

  return (
    <div className={cn("space-y-1.5", className)}>
      {/* Preview + URL input row */}
      <div className="flex items-center gap-1.5">
        <Dialog open={open} onOpenChange={handleOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 flex-shrink-0"
              title="Choose an image"
            >
              {value ? (
                <ImageIcon className="h-3.5 w-3.5" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
            <DialogHeader>
              <DialogTitle className="text-sm">Select an image</DialogTitle>
            </DialogHeader>

            {/* Error message */}
            {error && (
              <p className="text-xs text-destructive bg-destructive/10 rounded px-2 py-1.5">{error}</p>
            )}

            {/* Tabs */}
            <div className="flex gap-1 border-b border-border pb-2">
              <button
                onClick={() => setTab("upload")}
                className={cn(
                  "px-3 py-1.5 text-xs rounded-md transition-colors",
                  tab === "upload"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                <Upload className="h-3 w-3 inline mr-1.5" />
                Upload
              </button>
              <button
                onClick={() => {
                  setTab("library")
                  fetchMedia()
                }}
                className={cn(
                  "px-3 py-1.5 text-xs rounded-md transition-colors",
                  tab === "library"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                <ImageIcon className="h-3 w-3 inline mr-1.5" />
                Library
              </button>
              <button
                onClick={() => setTab("url")}
                className={cn(
                  "px-3 py-1.5 text-xs rounded-md transition-colors",
                  tab === "url"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                <Link2 className="h-3 w-3 inline mr-1.5" />
                URL
              </button>
              <button
                onClick={() => setTab("stock")}
                className={cn(
                  "px-3 py-1.5 text-xs rounded-md transition-colors",
                  tab === "stock"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                <Camera className="h-3 w-3 inline mr-1.5" />
                Stock
              </button>
            </div>

            {/* Upload tab */}
            {tab === "upload" && (
              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragOver(true)
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                className={cn(
                  "flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed rounded-lg transition-colors cursor-pointer",
                  dragOver
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50",
                  uploading && "pointer-events-none opacity-60"
                )}
                onClick={() => fileInputRef.current?.click()}
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground">
                      Uploading...
                    </p>
                  </>
                ) : (
                  <>
                    <Upload className="h-8 w-8 text-muted-foreground" />
                    <div className="text-center">
                      <p className="text-sm font-medium">
                        Drag an image here
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        or click to select (JPEG, PNG, WebP, max 10MB)
                      </p>
                    </div>
                  </>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            )}

            {/* Library tab */}
            {tab === "library" && (
              <div className="flex flex-col gap-2 flex-1 min-h-0">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    placeholder="Search..."
                    className="h-8 text-xs pl-8"
                  />
                </div>

                <ScrollArea className="flex-1 min-h-0 max-h-[50vh]">
                  {loadingMedia ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : mediaFiles.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                      <ImageIcon className="h-8 w-8 mb-2" />
                      <p className="text-sm">No images found</p>
                      <p className="text-xs mt-1">
                        Upload images to find them here
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 pr-3">
                      {mediaFiles
                        .filter((m) => m.mimeType.startsWith("image/"))
                        .map((media) => (
                          <button
                            key={media.id}
                            onClick={() => handleSelectMedia(media)}
                            className={cn(
                              "relative aspect-square rounded-md overflow-hidden border-2 transition-all hover:ring-2 hover:ring-primary",
                              value === media.url
                                ? "border-primary ring-2 ring-primary"
                                : "border-border"
                            )}
                          >
                            <img
                              src={media.url}
                              alt={media.altText || media.filename}
                              className="w-full h-full object-contain bg-muted/30"
                            />
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-1">
                              <p className="text-[10px] text-white truncate">
                                {media.filename}
                              </p>
                            </div>
                          </button>
                        ))}
                    </div>
                  )}
                </ScrollArea>
              </div>
            )}

            {/* URL tab */}
            {tab === "url" && (
              <div className="space-y-3 py-4">
                <Input
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="text-xs"
                />
                {value && (
                  <div className="relative aspect-video rounded-md overflow-hidden border border-border bg-muted">
                    <img
                      src={value}
                      alt="Preview"
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        ;(e.target as HTMLImageElement).style.display = "none"
                      }}
                    />
                  </div>
                )}
                <div className="flex justify-end">
                  <Button
                    size="sm"
                    onClick={() => {
                      onBlur?.()
                      setOpen(false)
                    }}
                    className="text-xs"
                  >
                    Confirm
                  </Button>
                </div>
              </div>
            )}

            {/* Stock photos tab */}
            {tab === "stock" && (
              <div className="flex flex-col gap-2 flex-1 min-h-0">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                    <Input
                      value={stockQuery}
                      onChange={(e) => setStockQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") fetchStockPhotos(stockQuery, 1)
                      }}
                      placeholder="Search Pexels (e.g. team, office, hero)..."
                      className="h-8 text-xs pl-8"
                    />
                  </div>
                  <Button
                    size="sm"
                    className="h-8 px-3 text-xs"
                    onClick={() => fetchStockPhotos(stockQuery, 1)}
                    disabled={loadingStock || !stockQuery.trim()}
                  >
                    Search
                  </Button>
                </div>

                <ScrollArea className="flex-1 min-h-0 max-h-[50vh]">
                  {loadingStock && stockPhotos.length === 0 ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : stockPhotos.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                      <Camera className="h-8 w-8 mb-2 opacity-50" />
                      <p className="text-sm">Search for stock photos</p>
                      <p className="text-xs mt-1 opacity-70">Powered by Pexels</p>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 pr-3">
                        {stockPhotos.map((photo) => (
                          <button
                            key={photo.id}
                            onClick={() => {
                              onChange(photo.src.large)
                              onBlur?.()
                              setOpen(false)
                            }}
                            className="relative aspect-square rounded-md overflow-hidden border-2 border-border transition-all hover:ring-2 hover:ring-primary"
                            title={`${photo.alt} — by ${photo.photographer}`}
                          >
                            <img
                              src={photo.src.medium}
                              alt={photo.alt}
                              className="w-full h-full object-cover bg-muted/30"
                              loading="lazy"
                            />
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-1">
                              <p className="text-[10px] text-white truncate">
                                {photo.photographer}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                      {stockHasMore && (
                        <div className="flex justify-center pt-3 pb-1">
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-xs"
                            onClick={() => fetchStockPhotos(stockQuery, stockPage + 1)}
                            disabled={loadingStock}
                          >
                            {loadingStock ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              "Load more"
                            )}
                          </Button>
                        </div>
                      )}
                      <p className="text-[10px] text-muted-foreground text-center pb-2 mt-1">
                        Photos by{" "}
                        <a
                          href="https://www.pexels.com"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Pexels
                        </a>
                      </p>
                    </>
                  )}
                </ScrollArea>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <Input
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className="h-8 text-xs flex-1"
          placeholder={placeholder}
        />

        {value && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 flex-shrink-0"
            onClick={() => {
              onChange("")
              onBlur?.()
            }}
            title="Remove image"
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      {/* Thumbnail preview */}
      {value && (
        <div className="relative h-20 rounded-md overflow-hidden border border-border bg-muted">
          <img
            src={value}
            alt="Preview"
            className="w-full h-full object-contain"
            onError={(e) => {
              ;(e.target as HTMLImageElement).style.display = "none"
            }}
          />
        </div>
      )}
    </div>
  )
}
