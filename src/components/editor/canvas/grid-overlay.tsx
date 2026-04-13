"use client"

import { useEditorStore } from "@/stores/editor-store"

export function GridOverlay() {
  const showGrid = useEditorStore((s) => s.showGrid)

  if (!showGrid) return null

  return (
    <div
      className="absolute inset-0 pointer-events-none z-40"
      style={{ overflow: "hidden" }}
    >
      <div
        className="mx-auto h-full"
        style={{ maxWidth: "1280px", padding: "0 24px" }}
      >
        <div
          className="h-full"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(12, 1fr)",
            gap: "0",
          }}
        >
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              style={{
                backgroundColor: "rgba(59, 130, 246, 0.04)",
                borderLeft: "1px solid rgba(59, 130, 246, 0.1)",
                borderRight: i === 11 ? "1px solid rgba(59, 130, 246, 0.1)" : "none",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
