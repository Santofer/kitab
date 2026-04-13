"use client"

import type { EditorNode } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import { MapPin } from "lucide-react"

interface ElementMapProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementMap({ node, isEditor }: ElementMapProps) {
  const mode = (node.props.mapMode as string) || "embed"
  const lat = Number(node.props.mapLat) || 40.7128
  const lng = Number(node.props.mapLng) || -74.006
  const zoom = Number(node.props.mapZoom) || 14
  const address = (node.props.mapAddress as string) || "New York, NY"

  const s = node.styles
  const wrapperStyle: React.CSSProperties = {
    width: s.width || "100%",
    height: s.height || "400px",
    minHeight: s.minHeight,
    maxWidth: s.maxWidth,
    borderRadius: s.borderRadius || "12px",
    overflow: "hidden",
    position: "relative",
    // Spacing
    marginTop: s.marginTop,
    marginRight: s.marginRight,
    marginBottom: s.marginBottom,
    marginLeft: s.marginLeft,
    paddingTop: s.paddingTop,
    paddingRight: s.paddingRight,
    paddingBottom: s.paddingBottom,
    paddingLeft: s.paddingLeft,
    // Effects
    opacity: s.opacity,
    boxShadow: s.boxShadow,
    transform: s.transform,
    filter: s.filter,
    zIndex: s.zIndex,
    // Border
    borderWidth: s.borderWidth,
    borderStyle: s.borderStyle,
    borderColor: s.borderColor,
  }

  // Calculate bounding box based on zoom level
  // Higher zoom = smaller bbox
  const delta = 0.5 / Math.pow(2, zoom - 10)
  const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`

  const embedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`

  // Static image using OSM tile server
  const staticUrl = `https://staticmap.openstreetmap.de/staticmap.php?center=${lat},${lng}&zoom=${zoom}&size=600x400&markers=${lat},${lng},red-pushpin`

  if (mode === "image") {
    return (
      <div style={wrapperStyle} className={cn(node.className)} data-node-id={node.id}>
        <img
          src={staticUrl}
          alt={`Map of ${address}`}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        {isEditor && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(0,0,0,0.15)",
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                backgroundColor: "rgba(0,0,0,0.6)",
                color: "#fff",
                padding: "6px 14px",
                borderRadius: "6px",
                fontSize: "13px",
                fontWeight: 500,
              }}
            >
              <MapPin size={14} />
              Map (Static) — Click to edit
            </div>
          </div>
        )}
      </div>
    )
  }

  // Embed mode (default)
  return (
    <div style={wrapperStyle} className={cn(node.className)} data-node-id={node.id}>
      <iframe
        src={embedUrl}
        style={{
          width: "100%",
          height: "100%",
          border: "none",
        }}
        title={`Map of ${address}`}
        loading="lazy"
        referrerPolicy="no-referrer"
      />
      {isEditor && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(0,0,0,0.1)",
            cursor: "pointer",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              backgroundColor: "rgba(0,0,0,0.6)",
              color: "#fff",
              padding: "6px 14px",
              borderRadius: "6px",
              fontSize: "13px",
              fontWeight: 500,
            }}
          >
            <MapPin size={14} />
            Map — Click to edit
          </div>
        </div>
      )}
    </div>
  )
}
