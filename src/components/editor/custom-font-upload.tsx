"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Upload, Trash2, Loader2, Type } from "lucide-react"
import { cn } from "@/lib/utils"
import type { FontConfig } from "@/types/fonts"

const ACCEPTED_FONT_TYPES = ".woff2,.woff,.ttf,.otf"
const MAX_SIZE = 2 * 1024 * 1024 // 2MB

// ---- Persistence ----

const STORAGE_KEY = "custom-fonts"

export function getCustomFonts(): FontConfig[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveCustomFonts(fonts: FontConfig[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fonts))
}

// ---- Inject @font-face CSS ----

export function injectCustomFontCSS(font: FontConfig) {
  if (!font.url) return
  const id = `custom-font-${font.family.replace(/\s+/g, "-").toLowerCase()}`
  if (document.getElementById(id)) return

  const style = document.createElement("style")
  style.id = id
  style.textContent = `
    @font-face {
      font-family: '${font.family}';
      src: url('${font.url}') format('${getFormat(font.url)}');
      font-weight: ${font.weights?.[0] || 400};
      font-style: normal;
      font-display: swap;
    }
  `
  document.head.appendChild(style)
}

function getFormat(url: string): string {
  if (url.endsWith(".woff2")) return "woff2"
  if (url.endsWith(".woff")) return "woff"
  if (url.endsWith(".ttf")) return "truetype"
  if (url.endsWith(".otf")) return "opentype"
  return "woff2"
}

// ---- Load all custom fonts on startup ----

export function loadAllCustomFonts() {
  getCustomFonts().forEach(injectCustomFontCSS)
}

// ---- Component ----

interface CustomFontUploadProps {
  onSelect?: (family: string) => void
}

export function CustomFontUpload({ onSelect }: CustomFontUploadProps) {
  const [customFonts, setCustomFonts] = useState<FontConfig[]>([])
  const [uploading, setUploading] = useState(false)
  const [fontName, setFontName] = useState("")
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const fonts = getCustomFonts()
    setCustomFonts(fonts)
    fonts.forEach(injectCustomFontCSS)
  }, [])

  const handleUpload = useCallback(
    async (file: File) => {
      if (!file) return
      if (file.size > MAX_SIZE) {
        alert("Font file must be smaller than 2MB")
        return
      }

      // Derive font name from filename if not set
      const name = fontName.trim() || file.name.replace(/\.(woff2?|ttf|otf)$/i, "").replace(/[-_]/g, " ")

      setUploading(true)
      try {
        const formData = new FormData()
        formData.append("file", file)
        formData.append("folder", "fonts")

        const res = await fetch("/api/media", {
          method: "POST",
          body: formData,
        })

        if (res.ok) {
          const media = await res.json()
          const fontConfig: FontConfig = {
            family: name,
            source: "custom",
            weights: [400],
            url: media.url,
          }

          injectCustomFontCSS(fontConfig)

          const updated = [...customFonts, fontConfig]
          setCustomFonts(updated)
          saveCustomFonts(updated)
          setFontName("")
        }
      } catch {
        // silent fail
      } finally {
        setUploading(false)
      }
    },
    [customFonts, fontName]
  )

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) handleUpload(file)
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = ""
    },
    [handleUpload]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)
      const file = e.dataTransfer.files?.[0]
      if (file) handleUpload(file)
    },
    [handleUpload]
  )

  const handleRemove = useCallback(
    (family: string) => {
      const updated = customFonts.filter((f) => f.family !== family)
      setCustomFonts(updated)
      saveCustomFonts(updated)
      // Remove injected style
      const id = `custom-font-${family.replace(/\s+/g, "-").toLowerCase()}`
      document.getElementById(id)?.remove()
    },
    [customFonts]
  )

  return (
    <div className="space-y-3 p-2">
      {/* Upload area */}
      <div className="space-y-2">
        <Input
          value={fontName}
          onChange={(e) => setFontName(e.target.value)}
          placeholder="Font name (optional)"
          className="h-7 text-xs"
        />
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={cn(
            "flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed rounded-lg transition-colors cursor-pointer",
            dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50",
            uploading && "pointer-events-none opacity-60"
          )}
          onClick={() => fileInputRef.current?.click()}
        >
          {uploading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <p className="text-[11px] text-muted-foreground">Uploading...</p>
            </>
          ) : (
            <>
              <Upload className="h-5 w-5 text-muted-foreground" />
              <div className="text-center">
                <p className="text-[11px] font-medium">Drop a font file here</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  .woff2, .woff, .ttf, .otf (max 2MB)
                </p>
              </div>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_FONT_TYPES}
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>

      {/* Uploaded fonts list */}
      {customFonts.length > 0 && (
        <div className="space-y-0.5">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium px-1">
            Your Fonts
          </p>
          {customFonts.map((font) => (
            <div
              key={font.family}
              className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-muted group cursor-pointer"
              onClick={() => onSelect?.(font.family)}
            >
              <Type className="h-3 w-3 text-muted-foreground shrink-0" />
              <span
                className="flex-1 text-xs truncate"
                style={{ fontFamily: `'${font.family}', sans-serif` }}
              >
                {font.family}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation()
                  handleRemove(font.family)
                }}
              >
                <Trash2 className="h-3 w-3 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
