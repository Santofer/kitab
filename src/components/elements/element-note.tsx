"use client"

import type { EditorNode } from "@/types/editor-nodes"
import { StickyNote } from "lucide-react"

interface ElementNoteProps {
  node: EditorNode
  isEditor?: boolean
}

const NOTE_COLORS = {
  yellow: { bg: "#fef9c3", border: "#fde047", text: "#854d0e" },
  blue: { bg: "#dbeafe", border: "#93c5fd", text: "#1e40af" },
  green: { bg: "#dcfce7", border: "#86efac", text: "#166534" },
  pink: { bg: "#fce7f3", border: "#f9a8d4", text: "#9d174d" },
}

export function ElementNote({ node, isEditor = false }: ElementNoteProps) {
  // Notes are only visible in editor mode
  if (!isEditor) return null

  const color = (node.props.noteColor as keyof typeof NOTE_COLORS) || "yellow"
  const colors = NOTE_COLORS[color] || NOTE_COLORS.yellow
  const text = node.props.noteText || "Add a note..."

  return (
    <div
      data-node-id={node.id}
      style={{
        backgroundColor: colors.bg,
        border: `1px solid ${colors.border}`,
        borderRadius: "8px",
        padding: "12px 16px",
        minWidth: "200px",
        maxWidth: "300px",
        color: colors.text,
        fontSize: "12px",
        lineHeight: 1.5,
        fontFamily: "'Inter', sans-serif",
        boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
        position: "relative",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px", opacity: 0.6 }}>
        <StickyNote size={12} />
        <span style={{ fontSize: "10px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Note</span>
      </div>
      <div style={{ whiteSpace: "pre-wrap" }}>{text}</div>
    </div>
  )
}
