"use client"

import React, { useState, useCallback, useMemo, useRef } from "react"
import { Plus, X, Grid3X3, Columns3, Rows3, LayoutGrid } from "lucide-react"
import { cn } from "@/lib/utils"
import { CompactInput, StyleRow, CollapsibleSection } from "./shared"

// ---- Types ----

interface GridVisualEditorProps {
  /** Current gridTemplateColumns style value, e.g., "1fr 2fr 1fr" */
  gridTemplateColumns: string
  /** Current gridTemplateRows style value, e.g., "auto 1fr auto" */
  gridTemplateRows: string
  /** Current gridTemplateAreas prop value */
  gridTemplateAreas?: string
  /** Gap value, e.g., "24px" */
  gap: string
  /** Callback to update a style key */
  onStyleChange: (key: string, value: unknown) => void
  /** Callback to update a prop key */
  onPropChange?: (key: string, value: unknown) => void
}

// ---- Helpers ----

/** Parse a grid template string like "1fr 2fr auto 200px" into individual track values */
function parseGridTemplate(template: string): string[] {
  if (!template || template === "none") return []

  const tracks: string[] = []
  let current = ""
  let parenDepth = 0

  for (let i = 0; i < template.length; i++) {
    const char = template[i]
    if (char === "(") parenDepth++
    if (char === ")") parenDepth--
    if (char === " " && parenDepth === 0) {
      if (current.trim()) tracks.push(current.trim())
      current = ""
    } else {
      current += char
    }
  }
  if (current.trim()) tracks.push(current.trim())

  // Expand repeat() shorthand
  const expanded: string[] = []
  for (const track of tracks) {
    const repeatMatch = track.match(/^repeat\(\s*(\d+)\s*,\s*(.+)\s*\)$/)
    if (repeatMatch) {
      const count = parseInt(repeatMatch[1], 10)
      const value = repeatMatch[2].trim()
      for (let i = 0; i < count; i++) expanded.push(value)
    } else {
      expanded.push(track)
    }
  }

  return expanded
}

/** Join track values back into a template string */
function joinGridTemplate(tracks: string[]): string {
  if (tracks.length === 0) return "none"
  return tracks.join(" ")
}

/** Get a short display label for a track value */
function getTrackLabel(value: string): string {
  if (value === "1fr") return "1fr"
  if (value === "auto") return "auto"
  if (value.endsWith("fr")) return value
  if (value.endsWith("px")) return value
  if (value.endsWith("%")) return value
  if (value.startsWith("minmax")) return "minmax"
  if (value === "min-content") return "min"
  if (value === "max-content") return "max"
  return value.length > 6 ? value.slice(0, 6) + ".." : value
}

/** Generate a muted color for a track index */
function getTrackColor(index: number): string {
  const colors = [
    "rgba(99, 102, 241, 0.12)",   // indigo
    "rgba(139, 92, 246, 0.12)",   // violet
    "rgba(59, 130, 246, 0.12)",   // blue
    "rgba(14, 165, 233, 0.12)",   // sky
    "rgba(20, 184, 166, 0.12)",   // teal
    "rgba(34, 197, 94, 0.12)",    // green
  ]
  return colors[index % colors.length]
}

function getTrackBorderColor(index: number): string {
  const colors = [
    "rgba(99, 102, 241, 0.35)",
    "rgba(139, 92, 246, 0.35)",
    "rgba(59, 130, 246, 0.35)",
    "rgba(14, 165, 233, 0.35)",
    "rgba(20, 184, 166, 0.35)",
    "rgba(34, 197, 94, 0.35)",
  ]
  return colors[index % colors.length]
}

// ---- Presets ----

interface GridPreset {
  label: string
  columns: string
  rows: string
}

const GRID_PRESETS: GridPreset[] = [
  { label: "2 Equal", columns: "1fr 1fr", rows: "" },
  { label: "3 Equal", columns: "1fr 1fr 1fr", rows: "" },
  { label: "Sidebar + Main", columns: "250px 1fr", rows: "" },
  { label: "Holy Grail", columns: "200px 1fr 200px", rows: "auto 1fr auto" },
]

// ---- Track Editor Row ----

interface TrackRowProps {
  index: number
  value: string
  onChange: (index: number, value: string) => void
  onRemove: (index: number) => void
  canRemove: boolean
}

function TrackRow({ index, value, onChange, onRemove, canRemove }: TrackRowProps) {
  const [localValue, setLocalValue] = useState(value)

  React.useEffect(() => {
    setLocalValue(value)
  }, [value])

  const handleBlur = () => {
    if (localValue.trim() && localValue !== value) {
      onChange(index, localValue.trim())
    } else if (!localValue.trim()) {
      setLocalValue(value)
    }
  }

  return (
    <div className="flex items-center gap-1.5 group">
      <div
        className="w-3 h-3 rounded-sm shrink-0 border"
        style={{
          backgroundColor: getTrackColor(index),
          borderColor: getTrackBorderColor(index),
        }}
      />
      <input
        type="text"
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleBlur()
        }}
        className={cn(
          "flex-1 h-7 rounded-md border border-border/50 bg-muted/50 px-2 text-xs shadow-none",
          "focus:outline-none focus:ring-1 focus:ring-ring/30 focus:border-ring",
          "min-w-0"
        )}
        placeholder="1fr"
      />
      {canRemove && (
        <button
          type="button"
          onClick={() => onRemove(index)}
          className="size-6 flex items-center justify-center rounded text-muted-foreground hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
          title="Remove track"
        >
          <X className="size-3" />
        </button>
      )}
    </div>
  )
}

// ---- Main Component ----

export function GridVisualEditor({
  gridTemplateColumns,
  gridTemplateRows,
  gap,
  onStyleChange,
}: GridVisualEditorProps) {
  const columns = useMemo(() => parseGridTemplate(gridTemplateColumns), [gridTemplateColumns])
  const rows = useMemo(() => parseGridTemplate(gridTemplateRows), [gridTemplateRows])
  const [selectedTrack, setSelectedTrack] = useState<{ type: "col" | "row"; index: number } | null>(null)

  // ---- Column handlers ----

  const handleColumnChange = useCallback(
    (index: number, value: string) => {
      const newCols = [...columns]
      newCols[index] = value
      onStyleChange("gridTemplateColumns", joinGridTemplate(newCols))
    },
    [columns, onStyleChange]
  )

  const handleAddColumn = useCallback(() => {
    const newCols = [...columns, "1fr"]
    onStyleChange("gridTemplateColumns", joinGridTemplate(newCols))
  }, [columns, onStyleChange])

  const handleRemoveColumn = useCallback(
    (index: number) => {
      const newCols = columns.filter((_, i) => i !== index)
      if (newCols.length === 0) newCols.push("1fr")
      onStyleChange("gridTemplateColumns", joinGridTemplate(newCols))
      setSelectedTrack(null)
    },
    [columns, onStyleChange]
  )

  // ---- Row handlers ----

  const handleRowChange = useCallback(
    (index: number, value: string) => {
      const newRows = [...rows]
      newRows[index] = value
      onStyleChange("gridTemplateRows", joinGridTemplate(newRows))
    },
    [rows, onStyleChange]
  )

  const handleAddRow = useCallback(() => {
    const newRows = [...rows, "auto"]
    onStyleChange("gridTemplateRows", joinGridTemplate(newRows))
  }, [rows, onStyleChange])

  const handleRemoveRow = useCallback(
    (index: number) => {
      const newRows = rows.filter((_, i) => i !== index)
      onStyleChange("gridTemplateRows", newRows.length === 0 ? "" : joinGridTemplate(newRows))
      setSelectedTrack(null)
    },
    [rows, onStyleChange]
  )

  // ---- Preset handler ----

  const handlePreset = useCallback(
    (preset: GridPreset) => {
      onStyleChange("gridTemplateColumns", preset.columns)
      if (preset.rows) {
        onStyleChange("gridTemplateRows", preset.rows)
      }
    },
    [onStyleChange]
  )

  // ---- Effective row count for preview ----
  const effectiveRows = rows.length > 0 ? rows : ["auto"]
  const effectiveCols = columns.length > 0 ? columns : ["1fr"]
  const gapNum = parseInt(gap) || 0

  return (
    <div className="space-y-3">
      {/* ---- Presets ---- */}
      <div>
        <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-1.5 block">
          Presets
        </span>
        <div className="flex flex-wrap gap-1">
          {GRID_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handlePreset(preset)}
              className={cn(
                "px-2 py-1 text-[10px] font-medium rounded-md border transition-colors",
                gridTemplateColumns === preset.columns &&
                  ((!preset.rows && !gridTemplateRows) || gridTemplateRows === preset.rows)
                  ? "bg-primary/10 text-primary border-primary/20"
                  : "bg-muted/30 text-muted-foreground border-border/50 hover:bg-muted/50 hover:text-foreground"
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* ---- Visual Grid Preview ---- */}
      <div>
        <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-1.5 block">
          Preview
        </span>
        <div
          className="rounded-lg border border-border/60 bg-muted/20 overflow-hidden"
          style={{
            display: "grid",
            gridTemplateColumns: effectiveCols.map((c) => {
              // For preview, convert absolute px values to reasonable preview sizes
              if (c.endsWith("px")) {
                const px = parseInt(c)
                if (px > 0) return `${Math.min(px / 4, 60)}px`
              }
              return c
            }).join(" "),
            gridTemplateRows: effectiveRows.map((r) => {
              if (r === "auto") return "40px"
              if (r.endsWith("px")) {
                const px = parseInt(r)
                if (px > 0) return `${Math.min(px / 4, 50)}px`
              }
              if (r.endsWith("fr")) return r
              return "40px"
            }).join(" "),
            gap: `${Math.min(gapNum / 2, 6)}px`,
            padding: "4px",
            minHeight: "80px",
            maxHeight: "160px",
          }}
        >
          {effectiveRows.map((rowVal, rowIdx) =>
            effectiveCols.map((colVal, colIdx) => {
              const isSelected =
                (selectedTrack?.type === "col" && selectedTrack.index === colIdx) ||
                (selectedTrack?.type === "row" && selectedTrack.index === rowIdx)
              return (
                <button
                  key={`${rowIdx}-${colIdx}`}
                  type="button"
                  onClick={() => {
                    // Toggle selection: clicking a cell selects the column
                    setSelectedTrack(
                      selectedTrack?.type === "col" && selectedTrack.index === colIdx
                        ? null
                        : { type: "col", index: colIdx }
                    )
                  }}
                  className={cn(
                    "rounded-md border flex items-center justify-center text-[9px] font-mono transition-all min-h-[28px]",
                    isSelected
                      ? "border-primary/40 bg-primary/10 text-primary ring-1 ring-primary/20"
                      : "border-border/40 hover:border-border/70 text-muted-foreground/70"
                  )}
                  style={{
                    backgroundColor: isSelected ? undefined : getTrackColor(colIdx),
                    borderColor: isSelected ? undefined : getTrackBorderColor(colIdx),
                  }}
                  title={`Column: ${colVal}, Row: ${rowVal}`}
                >
                  {colVal === "1fr" ? "1fr" : getTrackLabel(colVal)}
                </button>
              )
            })
          )}
        </div>
      </div>

      {/* ---- Columns ---- */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground flex items-center gap-1">
            <Columns3 className="size-3" />
            Columns
          </span>
          <button
            type="button"
            onClick={handleAddColumn}
            className="size-5 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
            title="Add column"
          >
            <Plus className="size-3" />
          </button>
        </div>
        <div className="space-y-1">
          {effectiveCols.map((col, i) => (
            <TrackRow
              key={i}
              index={i}
              value={col}
              onChange={handleColumnChange}
              onRemove={handleRemoveColumn}
              canRemove={effectiveCols.length > 1}
            />
          ))}
        </div>
      </div>

      {/* ---- Rows ---- */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground flex items-center gap-1">
            <Rows3 className="size-3" />
            Rows
          </span>
          <button
            type="button"
            onClick={handleAddRow}
            className="size-5 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
            title="Add row"
          >
            <Plus className="size-3" />
          </button>
        </div>
        {rows.length === 0 ? (
          <p className="text-[10px] text-muted-foreground/60 italic py-1">
            No explicit rows (auto-generated)
          </p>
        ) : (
          <div className="space-y-1">
            {rows.map((row, i) => (
              <TrackRow
                key={i}
                index={i}
                value={row}
                onChange={handleRowChange}
                onRemove={handleRemoveRow}
                canRemove={true}
              />
            ))}
          </div>
        )}
      </div>

      {/* ---- Custom Template Input ---- */}
      <div>
        <StyleRow label="Columns">
          <CompactInput
            value={gridTemplateColumns || ""}
            onChange={(e) => onStyleChange("gridTemplateColumns", e.target.value)}
            placeholder="1fr 2fr 1fr"
          />
        </StyleRow>
        {rows.length > 0 && (
          <StyleRow label="Rows">
            <CompactInput
              value={gridTemplateRows || ""}
              onChange={(e) => onStyleChange("gridTemplateRows", e.target.value)}
              placeholder="auto 1fr auto"
            />
          </StyleRow>
        )}
      </div>
    </div>
  )
}
