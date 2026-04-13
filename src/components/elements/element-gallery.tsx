"use client"

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type CSSProperties,
} from "react"
import { createPortal } from "react-dom"
import type { EditorNode } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import {
  ImageIcon,
  ChevronLeft,
  ChevronRight,
  X,
  GalleryHorizontalEnd,
} from "lucide-react"
import { useEditorStore } from "@/stores/editor-store"
import { useSiteContext } from "@/contexts/site-context"

// ── Types ──

interface GalleryImage {
  src: string
  alt?: string
  caption?: string
}

interface ElementGalleryProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

// ── Helpers ──

function getImages(node: EditorNode): GalleryImage[] {
  const raw = node.props.galleryImages as GalleryImage[] | undefined
  if (Array.isArray(raw) && raw.length > 0) return raw
  return []
}

// ── Lightbox (portal-based fullscreen viewer) ──

function Lightbox({
  images,
  startIndex,
  onClose,
}: {
  images: GalleryImage[]
  startIndex: number
  onClose: () => void
}) {
  const [idx, setIdx] = useState(startIndex)

  const goPrev = useCallback(() => {
    setIdx((i) => (i <= 0 ? images.length - 1 : i - 1))
  }, [images.length])

  const goNext = useCallback(() => {
    setIdx((i) => (i >= images.length - 1 ? 0 : i + 1))
  }, [images.length])

  // Keyboard navigation
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowLeft") goPrev()
      if (e.key === "ArrowRight") goNext()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose, goPrev, goNext])

  // Touch/swipe support
  const touchStart = useRef<number | null>(null)

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStart.current = e.touches[0].clientX
  }, [])

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (touchStart.current === null) return
      const diff = e.changedTouches[0].clientX - touchStart.current
      if (Math.abs(diff) > 50) {
        if (diff > 0) goPrev()
        else goNext()
      }
      touchStart.current = null
    },
    [goPrev, goNext]
  )

  const img = images[idx]
  if (!img) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center"
      style={{ backgroundColor: "rgba(0,0,0,0.9)" }}
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Close button */}
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
        aria-label="Close lightbox"
      >
        <X className="h-6 w-6" />
      </button>

      {/* Prev */}
      {images.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            goPrev()
          }}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          aria-label="Previous image"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
      )}

      {/* Image */}
      <img
        src={img.src}
        alt={img.alt || ""}
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: "90vw",
          maxHeight: "85vh",
          objectFit: "contain",
          borderRadius: "8px",
        }}
      />

      {/* Next */}
      {images.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            goNext()
          }}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          aria-label="Next image"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      )}

      {/* Caption */}
      {img.caption && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/60 text-white text-sm rounded-lg max-w-[80vw] text-center">
          {img.caption}
        </div>
      )}

      {/* Counter */}
      <div className="absolute bottom-6 right-6 text-white/60 text-xs">
        {idx + 1} / {images.length}
      </div>
    </div>,
    document.body
  )
}

// ── Arrow Button ──

function ArrowButton({
  direction,
  onClick,
}: {
  direction: "left" | "right"
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      className={cn(
        "absolute top-1/2 -translate-y-1/2 z-10 flex items-center justify-center",
        "w-10 h-10 rounded-full bg-black/30 hover:bg-black/50 text-white transition-colors backdrop-blur-sm",
        direction === "left" ? "left-3" : "right-3"
      )}
      aria-label={direction === "left" ? "Previous" : "Next"}
    >
      {direction === "left" ? (
        <ChevronLeft className="h-5 w-5" />
      ) : (
        <ChevronRight className="h-5 w-5" />
      )}
    </button>
  )
}

// ── Dot Indicators ──

function DotIndicators({
  count,
  active,
  onSelect,
}: {
  count: number
  active: number
  onSelect: (i: number) => void
}) {
  return (
    <div className="flex items-center justify-center gap-2 py-3">
      {Array.from({ length: count }).map((_, i) => (
        <button
          key={i}
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onSelect(i)
          }}
          className={cn(
            "rounded-full transition-all duration-300",
            i === active
              ? "w-6 h-2 bg-white"
              : "w-2 h-2 bg-white/40 hover:bg-white/60"
          )}
          aria-label={`Go to slide ${i + 1}`}
        />
      ))}
    </div>
  )
}

// ── Thumbnail Strip ──

function ThumbnailStrip({
  images,
  active,
  onSelect,
  position,
  cornerRadius,
}: {
  images: GalleryImage[]
  active: number
  onSelect: (i: number) => void
  position: "bottom" | "left" | "right"
  cornerRadius?: string
}) {
  const isVertical = position === "left" || position === "right"

  return (
    <div
      className={cn(
        "flex gap-2 overflow-auto",
        isVertical ? "flex-col py-2" : "flex-row px-2 pt-2"
      )}
      style={{
        maxWidth: isVertical ? "80px" : undefined,
        maxHeight: isVertical ? "100%" : "80px",
      }}
    >
      {images.map((img, i) => (
        <button
          key={i}
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onSelect(i)
          }}
          className={cn(
            "shrink-0 overflow-hidden transition-all",
            i === active
              ? "ring-2 ring-white opacity-100"
              : "opacity-50 hover:opacity-80"
          )}
          style={{
            width: isVertical ? "64px" : "56px",
            height: isVertical ? "48px" : "48px",
            borderRadius: cornerRadius ? `${Math.max(4, Math.round(parseInt(cornerRadius) / 3))}px` : "6px",
          }}
        >
          <img
            src={img.src}
            alt={img.alt || ""}
            className="w-full h-full object-cover"
          />
        </button>
      ))}
    </div>
  )
}

// ── Slider Mode ──

function SliderView({
  images,
  node,
  onImageClick,
}: {
  images: GalleryImage[]
  node: EditorNode
  onImageClick: (index: number) => void
}) {
  const [current, setCurrent] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const touchStart = useRef<number | null>(null)

  const autoSlide = node.props.autoSlide === true
  const autoSlideInterval = (node.props.autoSlideInterval as number) || 4000
  const showArrows = node.props.showArrows !== false
  const showDots = node.props.showDots !== false
  const showThumbnails = node.props.showThumbnails === true
  const thumbnailPosition =
    (node.props.thumbnailPosition as string) || "bottom"
  const shouldLoop = node.props.loop !== false
  const pauseOnHover = node.props.pauseOnHover !== false
  const transition = (node.props.transition as string) || "slide"
  const lightbox = node.props.lightbox !== false
  const cornerRadius = (node.styles.borderRadius as string) || "12px"

  const goTo = useCallback(
    (idx: number) => {
      if (shouldLoop) {
        setCurrent(((idx % images.length) + images.length) % images.length)
      } else {
        setCurrent(Math.max(0, Math.min(images.length - 1, idx)))
      }
    },
    [images.length, shouldLoop]
  )

  const goNext = useCallback(() => goTo(current + 1), [current, goTo])
  const goPrev = useCallback(() => goTo(current - 1), [current, goTo])

  // Auto-slide
  useEffect(() => {
    if (autoSlide && images.length > 1 && !(pauseOnHover && isHovered)) {
      intervalRef.current = setInterval(goNext, autoSlideInterval)
      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current)
      }
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [autoSlide, autoSlideInterval, goNext, isHovered, pauseOnHover, images.length])

  // Touch support
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStart.current = e.touches[0].clientX
  }, [])

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (touchStart.current === null) return
      const diff = e.changedTouches[0].clientX - touchStart.current
      if (Math.abs(diff) > 50) {
        if (diff > 0) goPrev()
        else goNext()
      }
      touchStart.current = null
    },
    [goPrev, goNext]
  )

  // Slide container styles
  const trackStyle: CSSProperties =
    transition === "slide"
      ? {
          display: "flex",
          transform: `translateX(-${current * 100}%)`,
          transition: "transform 0.5s ease",
        }
      : {}

  const thumbnailPos = thumbnailPosition as "bottom" | "left" | "right"
  const isVerticalThumbs =
    showThumbnails && (thumbnailPos === "left" || thumbnailPos === "right")

  return (
    <div
      className="flex w-full"
      style={{
        flexDirection: isVerticalThumbs
          ? thumbnailPos === "left"
            ? "row"
            : "row-reverse"
          : "column",
      }}
    >
      {/* Thumbnails (left/right) */}
      {showThumbnails && isVerticalThumbs && (
        <ThumbnailStrip
          images={images}
          active={current}
          onSelect={goTo}
          position={thumbnailPos}
          cornerRadius={cornerRadius}
        />
      )}

      <div className="min-w-0" style={{ flex: "1 1 0%", overflow: "hidden" }}>
        <div
          className="relative w-full overflow-hidden"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Track */}
          {transition === "slide" ? (
            <div style={trackStyle}>
              {images.map((img, i) => (
                <div
                  key={i}
                  className="w-full shrink-0"
                  style={{ cursor: lightbox ? "pointer" : undefined }}
                  onClick={() => lightbox && onImageClick(i)}
                >
                  <img
                    src={img.src}
                    alt={img.alt || ""}
                    className="w-full object-cover"
                    style={{ aspectRatio: "16/9" }}
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          ) : (
            /* Fade/Zoom transitions */
            <div className="relative w-full" style={{ aspectRatio: "16/9" }}>
              {images.map((img, i) => (
                <div
                  key={i}
                  className="absolute inset-0"
                  style={{
                    opacity: i === current ? 1 : 0,
                    transform:
                      transition === "zoom"
                        ? i === current
                          ? "scale(1)"
                          : "scale(1.1)"
                        : undefined,
                    transition: "opacity 0.6s ease, transform 0.6s ease",
                    cursor: lightbox ? "pointer" : undefined,
                  }}
                  onClick={() => lightbox && i === current && onImageClick(i)}
                >
                  <img
                    src={img.src}
                    alt={img.alt || ""}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Arrows */}
          {showArrows && images.length > 1 && (
            <>
              <ArrowButton direction="left" onClick={goPrev} />
              <ArrowButton direction="right" onClick={goNext} />
            </>
          )}

          {/* Dots */}
          {showDots && images.length > 1 && (
            <div className="absolute bottom-0 left-0 right-0">
              <DotIndicators
                count={images.length}
                active={current}
                onSelect={goTo}
              />
            </div>
          )}
        </div>

        {/* Thumbnails (bottom) */}
        {showThumbnails && !isVerticalThumbs && (
          <ThumbnailStrip
            images={images}
            active={current}
            onSelect={goTo}
            position="bottom"
            cornerRadius={cornerRadius}
          />
        )}
      </div>
    </div>
  )
}

// ── Carousel Mode (multiple visible) ──

function CarouselView({
  images,
  node,
  onImageClick,
}: {
  images: GalleryImage[]
  node: EditorNode
  onImageClick: (index: number) => void
}) {
  const [offset, setOffset] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const slidesPerView = (node.props.slidesPerView as number) || 3
  const slideGap = (node.props.slideGap as string) || "16px"
  const showArrows = node.props.showArrows !== false
  const autoSlide = node.props.autoSlide === true
  const autoSlideInterval = (node.props.autoSlideInterval as number) || 4000
  const shouldLoop = node.props.loop !== false
  const pauseOnHover = node.props.pauseOnHover !== false
  const lightbox = node.props.lightbox !== false
  const cornerRadius = (node.styles.borderRadius as string) || "12px"

  const maxOffset = Math.max(0, images.length - slidesPerView)

  const goNext = useCallback(() => {
    setOffset((o) => {
      const next = o + 1
      if (next > maxOffset) return shouldLoop ? 0 : maxOffset
      return next
    })
  }, [maxOffset, shouldLoop])

  const goPrev = useCallback(() => {
    setOffset((o) => {
      const prev = o - 1
      if (prev < 0) return shouldLoop ? maxOffset : 0
      return prev
    })
  }, [maxOffset, shouldLoop])

  // Auto-slide
  useEffect(() => {
    if (autoSlide && images.length > slidesPerView && !(pauseOnHover && isHovered)) {
      intervalRef.current = setInterval(goNext, autoSlideInterval)
      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current)
      }
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [autoSlide, autoSlideInterval, goNext, isHovered, pauseOnHover, images.length, slidesPerView])

  const gapNum = parseInt(slideGap) || 16
  const slideWidth = `calc((100% - ${gapNum * (slidesPerView - 1)}px) / ${slidesPerView})`

  return (
    <div
      className="relative w-full overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className="flex"
        style={{
          gap: slideGap,
          transform: `translateX(calc(-${offset} * (${slideWidth} + ${gapNum}px)))`,
          transition: "transform 0.5s ease",
        }}
      >
        {images.map((img, i) => (
          <div
            key={i}
            className="shrink-0 overflow-hidden"
            style={{
              width: slideWidth,
              cursor: lightbox ? "pointer" : undefined,
              borderRadius: cornerRadius,
            }}
            onClick={() => lightbox && onImageClick(i)}
          >
            <img
              src={img.src}
              alt={img.alt || ""}
              className="w-full object-cover"
              style={{ aspectRatio: "4/3" }}
              loading="lazy"
            />
          </div>
        ))}
      </div>

      {showArrows && images.length > slidesPerView && (
        <>
          <ArrowButton direction="left" onClick={goPrev} />
          <ArrowButton direction="right" onClick={goNext} />
        </>
      )}
    </div>
  )
}

// ── Grid Mode ──

function GridView({
  images,
  node,
  onImageClick,
}: {
  images: GalleryImage[]
  node: EditorNode
  onImageClick: (index: number) => void
}) {
  const gridColumns = (node.props.gridColumns as number) || 3
  const gridGap = (node.props.gridGap as string) || "8px"
  const lightbox = node.props.lightbox !== false
  const cornerRadius = (node.styles.borderRadius as string) || "12px"

  return (
    <div
      className="w-full"
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${gridColumns}, 1fr)`,
        gap: gridGap,
      }}
    >
      {images.map((img, i) => (
        <div
          key={i}
          className="overflow-hidden group"
          style={{
            cursor: lightbox ? "pointer" : undefined,
            borderRadius: cornerRadius,
          }}
          onClick={() => lightbox && onImageClick(i)}
        >
          <img
            src={img.src}
            alt={img.alt || ""}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            style={{ aspectRatio: "1/1" }}
            loading="lazy"
          />
        </div>
      ))}
    </div>
  )
}

// ── Masonry Mode ──

function MasonryView({
  images,
  node,
  onImageClick,
}: {
  images: GalleryImage[]
  node: EditorNode
  onImageClick: (index: number) => void
}) {
  const gridColumns = (node.props.gridColumns as number) || 3
  const gridGap = (node.props.gridGap as string) || "8px"
  const lightbox = node.props.lightbox !== false
  const cornerRadius = (node.styles.borderRadius as string) || "12px"

  return (
    <div
      className="w-full"
      style={{
        columns: gridColumns,
        columnGap: gridGap,
      }}
    >
      {images.map((img, i) => (
        <div
          key={i}
          className="overflow-hidden group mb-2 break-inside-avoid"
          style={{
            cursor: lightbox ? "pointer" : undefined,
            marginBottom: gridGap,
            borderRadius: cornerRadius,
          }}
          onClick={() => lightbox && onImageClick(i)}
        >
          <img
            src={img.src}
            alt={img.alt || ""}
            className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        </div>
      ))}
    </div>
  )
}

// ── Main Component ──

export function ElementGallery({ node, isEditor }: ElementGalleryProps) {
  const styles = node.styles
  const mode = (node.props.galleryMode as string) || "slider"
  const querySource = (node.props.querySource as string) || "manual"
  const queryLimit = (node.props.queryLimit as number) || 12

  // CMS query state
  const [queryImages, setQueryImages] = useState<GalleryImage[]>([])
  const [queryLoading, setQueryLoading] = useState(false)
  const storeSiteId = useEditorStore((s) => s.siteId)
  const { siteId: contextSiteId } = useSiteContext()
  const siteId = storeSiteId || contextSiteId

  // Lightbox state
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const queryFolder = (node.props.queryFolder as string) || ""

  // Fetch CMS images when querySource is not manual
  useEffect(() => {
    if (querySource === "manual" || !siteId) return
    let cancelled = false
    setQueryLoading(true)

    // Media folder query — use public media endpoint
    if (querySource === "media-folder") {
      const params = new URLSearchParams({ siteId, limit: String(queryLimit) })
      if (queryFolder) params.set("folder", queryFolder)

      fetch(`/api/media/public?${params}`)
        .then((r) => r.json())
        .then((data) => {
          if (cancelled) return
          const files = data.files || []
          const imgs: GalleryImage[] = files.map((f: Record<string, unknown>) => ({
            src: f.url as string,
            alt: (f.altText as string) || (f.filename as string) || "",
            caption: "",
          }))
          setQueryImages(imgs)
        })
        .catch(() => {
          if (!cancelled) setQueryImages([])
        })
        .finally(() => {
          if (!cancelled) setQueryLoading(false)
        })

      return () => { cancelled = true }
    }

    // CMS collection query (blog/portfolio)
    const endpoint =
      querySource === "portfolio"
        ? `/api/sites/${siteId}/portfolio`
        : `/api/sites/${siteId}/blog`

    fetch(`${endpoint}?limit=${queryLimit}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return
        const items = Array.isArray(data) ? data : data.items || []
        const imgs: GalleryImage[] = items
          .filter((item: Record<string, unknown>) => item.featured_image || item.featuredImage)
          .map((item: Record<string, unknown>) => ({
            src: (item.featured_image || item.featuredImage) as string,
            alt: (item.title as string) || "",
            caption: (item.excerpt as string) || "",
          }))
        setQueryImages(imgs)
      })
      .catch(() => {
        if (!cancelled) setQueryImages([])
      })
      .finally(() => {
        if (!cancelled) setQueryLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [querySource, siteId, queryLimit, queryFolder])

  const manualImages = getImages(node)
  const images = querySource === "manual" ? manualImages : queryImages

  const wrapperStyle: CSSProperties = {
    width: styles.width || "100%",
    maxWidth: styles.maxWidth,
    borderRadius: styles.borderRadius || "12px",
    overflow: styles.overflow || "hidden",
    backgroundColor: styles.backgroundColor,
    marginTop: styles.marginTop,
    marginRight: styles.marginRight,
    marginBottom: styles.marginBottom,
    marginLeft: styles.marginLeft,
    paddingTop: styles.paddingTop,
    paddingRight: styles.paddingRight,
    paddingBottom: styles.paddingBottom,
    paddingLeft: styles.paddingLeft,
    borderWidth: styles.borderWidth,
    borderStyle: styles.borderStyle as CSSProperties["borderStyle"],
    borderColor: styles.borderColor,
    opacity: styles.opacity,
    boxShadow: styles.boxShadow,
    filter: styles.filter,
    position: "relative",
    flexShrink: 0,
  }

  const openLightbox = useCallback((index: number) => {
    setLightboxIndex(index)
  }, [])

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null)
  }, [])

  // ── Editor Placeholder ──

  if (isEditor && images.length === 0 && !queryLoading) {
    return (
      <div
        style={wrapperStyle}
        className={cn(
          "flex flex-col items-center justify-center bg-muted/50 border-2 border-dashed border-muted-foreground/20 min-h-[200px]",
          node.className
        )}
        data-node-id={node.id}
      >
        <GalleryHorizontalEnd className="h-10 w-10 text-muted-foreground/40 mb-2" />
        <span className="text-sm text-muted-foreground/50">
          Gallery ({mode}) - Add images in properties
        </span>
      </div>
    )
  }

  // ── Editor Preview ──

  if (isEditor) {
    return (
      <div
        style={wrapperStyle}
        className={cn("relative", node.className)}
        data-node-id={node.id}
      >
        {/* Mode badge */}
        <div className="absolute top-2 left-2 z-10 px-2 py-0.5 bg-black/50 text-white text-[10px] rounded-full backdrop-blur-sm">
          {mode} - {images.length} images
        </div>

        {mode === "grid" || mode === "masonry" ? (
          <div
            className="w-full"
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${(node.props.gridColumns as number) || 3}, 1fr)`,
              gap: (node.props.gridGap as string) || "8px",
            }}
          >
            {images.slice(0, 9).map((img, i) => (
              <div
                key={i}
                className="overflow-hidden"
                style={{
                  aspectRatio: mode === "masonry" ? undefined : "1/1",
                  borderRadius: styles.borderRadius || "12px",
                }}
              >
                <img
                  src={img.src}
                  alt={img.alt || ""}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
            {images.length > 9 && (
              <div
                className="flex items-center justify-center bg-muted/30 text-muted-foreground text-xs"
                style={{ borderRadius: styles.borderRadius || "12px" }}
              >
                +{images.length - 9} more
              </div>
            )}
          </div>
        ) : (
          /* Slider/Carousel preview: show first image */
          <div className="relative w-full">
            <img
              src={images[0]?.src}
              alt={images[0]?.alt || ""}
              className="w-full object-cover"
              style={{ aspectRatio: "16/9" }}
            />
            {/* Fake arrows overlay */}
            {node.props.showArrows !== false && images.length > 1 && (
              <>
                <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 flex items-center justify-center text-white">
                  <ChevronLeft className="h-4 w-4" />
                </div>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 flex items-center justify-center text-white">
                  <ChevronRight className="h-4 w-4" />
                </div>
              </>
            )}
            {/* Fake dots */}
            {node.props.showDots !== false && images.length > 1 && (
              <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5">
                {images.slice(0, Math.min(images.length, 7)).map((_, i) => (
                  <div
                    key={i}
                    className={cn(
                      "rounded-full",
                      i === 0
                        ? "w-5 h-1.5 bg-white"
                        : "w-1.5 h-1.5 bg-white/40"
                    )}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  // ── Public Loading State ──

  if (queryLoading) {
    return (
      <div
        style={wrapperStyle}
        className={cn("flex items-center justify-center min-h-[200px]", node.className)}
        data-node-id={node.id}
      >
        <div className="animate-spin w-6 h-6 border-2 border-current border-t-transparent rounded-full opacity-50" />
      </div>
    )
  }

  if (images.length === 0) return null

  // ── Public Render ──

  return (
    <div
      style={wrapperStyle}
      className={cn(node.className)}
      data-node-id={node.id}
    >
      {mode === "slider" && (
        <SliderView
          images={images}
          node={node}
          onImageClick={openLightbox}
        />
      )}
      {mode === "carousel" && (
        <CarouselView
          images={images}
          node={node}
          onImageClick={openLightbox}
        />
      )}
      {mode === "grid" && (
        <GridView
          images={images}
          node={node}
          onImageClick={openLightbox}
        />
      )}
      {mode === "masonry" && (
        <MasonryView
          images={images}
          node={node}
          onImageClick={openLightbox}
        />
      )}

      {/* Lightbox */}
      {lightboxIndex !== null && node.props.lightbox !== false && (
        <Lightbox
          images={images}
          startIndex={lightboxIndex}
          onClose={closeLightbox}
        />
      )}
    </div>
  )
}
