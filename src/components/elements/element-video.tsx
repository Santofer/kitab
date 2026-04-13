"use client"

import type { EditorNode } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import { PlayCircle } from "lucide-react"

interface ElementVideoProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

function getYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  )
  return match ? match[1] : null
}

function getVimeoId(url: string): string | null {
  const match = url.match(/vimeo\.com\/(\d+)/)
  return match ? match[1] : null
}

export function ElementVideo({ node, isEditor }: ElementVideoProps) {
  const { videoUrl, videoType, autoplay, muted, loop, posterImage } = node.props
  const styles = node.styles

  // When used as a background video (position: absolute), pass through
  // all positioning styles and skip aspect-ratio / border-radius defaults
  const isBackground = styles.position === "absolute"

  const wrapperStyle: React.CSSProperties = {
    width: styles.width || "100%",
    ...(!isBackground && { aspectRatio: styles.aspectRatio || "16/9" }),
    ...(!isBackground && { borderRadius: styles.borderRadius || "12px" }),
    overflow: "hidden",
    marginTop: styles.marginTop,
    marginBottom: styles.marginBottom,
    position: (styles.position as React.CSSProperties["position"]) || "relative",
    ...(isBackground && {
      top: "0",
      left: "0",
      right: "0",
      bottom: "0",
      width: "100%",
      height: "100%",
    }),
    backgroundColor: isBackground ? "transparent" : "#000",
    zIndex: styles.zIndex,
    // Effects
    opacity: styles.opacity,
    boxShadow: styles.boxShadow,
    filter: styles.filter,
  }

  if (!videoUrl) {
    return (
      <div
        style={wrapperStyle}
        className={cn(
          "flex items-center justify-center bg-muted/50 border-2 border-dashed border-muted-foreground/20",
          node.className
        )}
        data-node-id={node.id}
      >
        <div className="flex flex-col items-center gap-2 text-muted-foreground/50">
          <PlayCircle className="h-10 w-10" />
          <span className="text-sm">
            {isEditor ? "Set video URL in properties" : "Video"}
          </span>
        </div>
      </div>
    )
  }

  // In editor, show a preview frame not a live embed
  if (isEditor) {
    const youtubeId = getYouTubeId(videoUrl)
    const thumbnailUrl = youtubeId
      ? `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`
      : posterImage || ""

    return (
      <div
        style={wrapperStyle}
        className={cn("relative group cursor-pointer", node.className)}
        data-node-id={node.id}
      >
        {thumbnailUrl ? (
          <img
            src={thumbnailUrl}
            alt="Video thumbnail"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-muted/30" />
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-colors">
          <PlayCircle className="h-16 w-16 text-white/90" />
        </div>
      </div>
    )
  }

  // Public render
  const type = videoType || "youtube"

  // For iframes used as background video, object-fit: cover doesn't work.
  // Instead, we scale the iframe to cover the container using min-width/min-height + centering.
  const iframeStyle: React.CSSProperties = isBackground
    ? {
        position: "absolute",
        top: "50%",
        left: "50%",
        minWidth: "100%",
        minHeight: "100%",
        width: "177.78vh",  // 16:9 width relative to viewport height
        height: "56.25vw",  // 16:9 height relative to viewport width
        transform: "translate(-50%, -50%)",
        border: "none",
      }
    : {
        width: "100%",
        height: "100%",
        border: "none",
      }

  if (type === "youtube") {
    const id = getYouTubeId(videoUrl)
    if (!id) return null
    return (
      <div style={wrapperStyle} className={cn(node.className)} data-node-id={node.id}>
        <iframe
          src={`https://www.youtube.com/embed/${id}?${autoplay ? "autoplay=1&" : ""}${muted ? "mute=1&" : ""}${loop ? "loop=1&" : ""}`}
          style={iframeStyle}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    )
  }

  if (type === "vimeo") {
    const id = getVimeoId(videoUrl)
    if (!id) return null
    return (
      <div style={wrapperStyle} className={cn(node.className)} data-node-id={node.id}>
        <iframe
          src={`https://player.vimeo.com/video/${id}?${autoplay ? "autoplay=1&" : ""}${muted ? "muted=1&" : ""}${loop ? "loop=1&" : ""}`}
          style={iframeStyle}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
        />
      </div>
    )
  }

  if (type === "gumlet") {
    // Gumlet video embed — extract video ID from various URL formats
    const gumletId = videoUrl.match(/play\.gumlet\.io\/embed\/([a-zA-Z0-9_-]+)/)?.[1]
      || videoUrl.match(/gumlet\.tv\/watch\/([a-zA-Z0-9_-]+)/)?.[1]
      || videoUrl.match(/share\.gumlet\.io\/([a-zA-Z0-9_-]+)/)?.[1]
      || videoUrl.match(/gumlet\.com\/watch\/([a-zA-Z0-9_-]+)/)?.[1]
      || videoUrl.match(/gumlet\.com\/([a-zA-Z0-9_-]+)/)?.[1]
      || videoUrl // fallback: user provides just the ID
    return (
      <div style={wrapperStyle} className={cn(node.className)} data-node-id={node.id}>
        <iframe
          src={`https://play.gumlet.io/embed/${gumletId}?${autoplay ? "autoplay=true&" : ""}${muted ? "muted=true&" : ""}${loop ? "loop=true&" : ""}`}
          style={iframeStyle}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
    )
  }

  // HTML5 video
  return (
    <div style={wrapperStyle} className={cn(node.className)} data-node-id={node.id}>
      <video
        src={videoUrl}
        style={{ width: "100%", height: "100%", objectFit: "cover", border: "none" }}
        autoPlay={autoplay}
        muted={muted}
        loop={loop}
        playsInline
        poster={posterImage}
        controls={!isBackground}
      />
    </div>
  )
}
