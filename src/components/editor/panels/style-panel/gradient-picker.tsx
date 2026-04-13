"use client"

import React, { useState, useCallback, useRef, useEffect } from "react"
import { cn } from "@/lib/utils"
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"

// ─── Types ──────────────────────────────────────────────────────────

type GradientType = "solid" | "linear" | "radial" | "conic"

interface ColorStop {
  id: string
  color: string
  position: number // 0-100
}

interface GradientPickerProps {
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
}

// ─── Parse / Build ──────────────────────────────────────────────────

function uid() {
  return Math.random().toString(36).slice(2, 8)
}

function parseGradient(value: string): {
  type: GradientType
  angle: number
  position: string
  stops: ColorStop[]
} {
  const defaults = {
    type: "linear" as GradientType,
    angle: 90,
    position: "center",
    stops: [
      { id: uid(), color: "#000000", position: 0 },
      { id: uid(), color: "#ffffff", position: 100 },
    ],
  }

  if (!value || value === "none" || value === "transparent") return defaults

  // linear-gradient(90deg, #000 0%, #fff 100%)
  const linearMatch = value.match(
    /linear-gradient\(\s*([\d.]+)deg\s*,\s*(.+)\)/i
  )
  if (linearMatch) {
    return {
      type: "linear",
      angle: parseFloat(linearMatch[1]),
      position: "center",
      stops: parseStops(linearMatch[2]),
    }
  }

  // radial-gradient(circle at center, #000 0%, #fff 100%)
  const radialMatch = value.match(
    /radial-gradient\(\s*(?:circle|ellipse)?\s*(?:at\s+)?([^,]+)?\s*,\s*(.+)\)/i
  )
  if (radialMatch) {
    return {
      type: "radial",
      angle: 0,
      position: (radialMatch[1] || "center").trim(),
      stops: parseStops(radialMatch[2]),
    }
  }

  // conic-gradient(from 0deg, #000 0%, #fff 100%)
  const conicMatch = value.match(
    /conic-gradient\(\s*from\s+([\d.]+)deg\s*,\s*(.+)\)/i
  )
  if (conicMatch) {
    return {
      type: "conic",
      angle: parseFloat(conicMatch[1]),
      position: "center",
      stops: parseStops(conicMatch[2]),
    }
  }

  // Solid color
  if (value.startsWith("#") || value.startsWith("rgb")) {
    return {
      type: "solid",
      angle: 90,
      position: "center",
      stops: [
        { id: uid(), color: value, position: 0 },
        { id: uid(), color: value, position: 100 },
      ],
    }
  }

  return defaults
}

function parseStops(stopsStr: string): ColorStop[] {
  const parts = stopsStr.split(/,(?![^(]*\))/).map((s) => s.trim())
  const stops: ColorStop[] = []

  for (const part of parts) {
    // Match "color position%" format
    const match = part.match(/^(.+?)\s+([\d.]+)%?\s*$/)
    if (match) {
      stops.push({
        id: uid(),
        color: match[1].trim(),
        position: parseFloat(match[2]),
      })
    } else if (part) {
      // color without position
      stops.push({
        id: uid(),
        color: part.trim(),
        position: stops.length === 0 ? 0 : 100,
      })
    }
  }

  if (stops.length < 2) {
    return [
      { id: uid(), color: "#000000", position: 0 },
      { id: uid(), color: "#ffffff", position: 100 },
    ]
  }

  return stops
}

function buildGradientCSS(
  type: GradientType,
  angle: number,
  position: string,
  stops: ColorStop[]
): string {
  const sorted = [...stops].sort((a, b) => a.position - b.position)
  const stopsStr = sorted.map((s) => `${s.color} ${s.position}%`).join(", ")

  switch (type) {
    case "solid":
      return sorted[0]?.color || "#000000"
    case "linear":
      return `linear-gradient(${angle}deg, ${stopsStr})`
    case "radial":
      return `radial-gradient(circle at ${position}, ${stopsStr})`
    case "conic":
      return `conic-gradient(from ${angle}deg, ${stopsStr})`
  }
}

// ─── Angle Wheel ────────────────────────────────────────────────────

function AngleWheel({
  angle,
  onChange,
}: {
  angle: number
  onChange: (angle: number) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  const handleMouseEvent = useCallback(
    (e: MouseEvent | React.MouseEvent) => {
      if (!ref.current) return
      const rect = ref.current.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = e.clientX - cx
      const dy = e.clientY - cy
      let deg = Math.round(Math.atan2(dy, dx) * (180 / Math.PI) + 90)
      if (deg < 0) deg += 360
      onChange(deg)
    },
    [onChange]
  )

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      if (dragging.current) handleMouseEvent(e)
    }
    const handleUp = () => {
      dragging.current = false
    }
    window.addEventListener("mousemove", handleMove)
    window.addEventListener("mouseup", handleUp)
    return () => {
      window.removeEventListener("mousemove", handleMove)
      window.removeEventListener("mouseup", handleUp)
    }
  }, [handleMouseEvent])

  const radians = ((angle - 90) * Math.PI) / 180
  const dotX = 50 + 38 * Math.cos(radians)
  const dotY = 50 + 38 * Math.sin(radians)

  return (
    <div
      ref={ref}
      className="relative size-12 rounded-full border border-border/60 bg-muted/30 cursor-pointer shrink-0"
      onMouseDown={(e) => {
        dragging.current = true
        handleMouseEvent(e)
      }}
    >
      {/* Center dot */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-1.5 rounded-full bg-muted-foreground/40" />
      {/* Angle indicator */}
      <div
        className="absolute size-2 rounded-full bg-foreground"
        style={{
          left: `${(dotX / 100) * 100}%`,
          top: `${(dotY / 100) * 100}%`,
          transform: "translate(-50%, -50%)",
        }}
      />
    </div>
  )
}

// ─── Position Grid (for radial) ─────────────────────────────────────

const POSITIONS = [
  "top left", "top center", "top right",
  "center left", "center", "center right",
  "bottom left", "bottom center", "bottom right",
]

function PositionGrid({
  value,
  onChange,
}: {
  value: string
  onChange: (pos: string) => void
}) {
  return (
    <div className="inline-grid grid-cols-3 gap-px rounded-md border border-border/50 bg-muted/40 p-1">
      {POSITIONS.map((pos) => (
        <button
          key={pos}
          type="button"
          onClick={() => onChange(pos)}
          className={cn(
            "flex items-center justify-center size-4 rounded-sm transition-colors",
            value === pos ? "bg-foreground" : "hover:bg-foreground/10"
          )}
        >
          <div
            className={cn(
              "size-1 rounded-full",
              value === pos ? "bg-background" : "bg-muted-foreground/40"
            )}
          />
        </button>
      ))}
    </div>
  )
}

// ─── Gradient Stop Bar ──────────────────────────────────────────────

function GradientStopBar({
  stops,
  selectedId,
  gradientCSS,
  onSelectStop,
  onMoveStop,
  onAddStop,
  onRemoveStop,
}: {
  stops: ColorStop[]
  selectedId: string | null
  gradientCSS: string
  onSelectStop: (id: string) => void
  onMoveStop: (id: string, position: number) => void
  onAddStop: (position: number) => void
  onRemoveStop: (id: string) => void
}) {
  const barRef = useRef<HTMLDivElement>(null)
  const draggingId = useRef<string | null>(null)

  const getPosition = useCallback((e: MouseEvent | React.MouseEvent) => {
    if (!barRef.current) return 0
    const rect = barRef.current.getBoundingClientRect()
    return Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))
  }, [])

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      if (draggingId.current) {
        onMoveStop(draggingId.current, Math.round(getPosition(e)))
      }
    }
    const handleUp = () => {
      draggingId.current = null
    }
    window.addEventListener("mousemove", handleMove)
    window.addEventListener("mouseup", handleUp)
    return () => {
      window.removeEventListener("mousemove", handleMove)
      window.removeEventListener("mouseup", handleUp)
    }
  }, [getPosition, onMoveStop])

  return (
    <div className="space-y-1">
      <div
        ref={barRef}
        className="relative h-5 rounded-md border border-border/40 cursor-pointer"
        style={{ background: gradientCSS }}
        onClick={(e) => {
          if ((e.target as HTMLElement).dataset.stopId) return
          const pos = Math.round(getPosition(e))
          onAddStop(pos)
        }}
      >
        {stops.map((stop) => (
          <div
            key={stop.id}
            data-stop-id={stop.id}
            className={cn(
              "absolute top-1/2 -translate-y-1/2 size-3.5 rounded-full border-2 cursor-grab active:cursor-grabbing",
              selectedId === stop.id
                ? "border-foreground ring-1 ring-foreground/30 z-10"
                : "border-background shadow-sm"
            )}
            style={{
              left: `${stop.position}%`,
              transform: `translate(-50%, -50%)`,
              backgroundColor: stop.color,
            }}
            onMouseDown={(e) => {
              e.stopPropagation()
              draggingId.current = stop.id
              onSelectStop(stop.id)
            }}
            onDoubleClick={(e) => {
              e.stopPropagation()
              if (stops.length > 2) onRemoveStop(stop.id)
            }}
          />
        ))}
      </div>
      <div className="flex justify-between">
        <span className="text-[9px] text-muted-foreground">0%</span>
        <span className="text-[9px] text-muted-foreground">Double-click stop to remove</span>
        <span className="text-[9px] text-muted-foreground">100%</span>
      </div>
    </div>
  )
}

// ─── Mini Color Picker ──────────────────────────────────────────────

const MINI_PRESETS = [
  "#000000", "#ffffff", "#ef4444", "#f97316", "#eab308", "#22c55e",
  "#3b82f6", "#8b5cf6", "#ec4899", "#14b8a6",
]

function MiniColorPicker({
  value,
  onChange,
}: {
  value: string
  onChange: (color: string) => void
}) {
  const [localHex, setLocalHex] = useState(value)

  useEffect(() => {
    setLocalHex(value)
  }, [value])

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div
          className="size-6 shrink-0 rounded-md border border-border/60"
          style={{ backgroundColor: value }}
        />
        <Input
          value={localHex}
          onChange={(e) => {
            let v = e.target.value
            if (!v.startsWith("#")) v = `#${v}`
            setLocalHex(v)
            if (/^#[0-9a-fA-F]{6}$/.test(v)) onChange(v)
          }}
          className="h-6 flex-1 rounded-md bg-muted/50 px-1.5 text-[10px] font-mono shadow-none focus-visible:ring-1 focus-visible:ring-ring/30"
          spellCheck={false}
        />
      </div>
      <div className="grid grid-cols-5 gap-1">
        {MINI_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => {
              setLocalHex(preset)
              onChange(preset)
            }}
            className={cn(
              "size-4 rounded-full border border-border/40 transition-transform hover:scale-110",
              localHex.toLowerCase() === preset.toLowerCase() &&
                "ring-1 ring-ring ring-offset-1 ring-offset-background"
            )}
            style={{ backgroundColor: preset }}
          />
        ))}
      </div>
    </div>
  )
}

// ─── Main GradientPicker ────────────────────────────────────────────

export function GradientPicker({ value, onChange, onBlur }: GradientPickerProps) {
  const parsed = parseGradient(value)
  const [type, setType] = useState<GradientType>(parsed.type)
  const [angle, setAngle] = useState(parsed.angle)
  const [position, setPosition] = useState(parsed.position)
  const [stops, setStops] = useState<ColorStop[]>(parsed.stops)
  const [selectedStopId, setSelectedStopId] = useState<string | null>(
    parsed.stops[0]?.id || null
  )

  // Sync when external value changes
  useEffect(() => {
    const p = parseGradient(value)
    setType(p.type)
    setAngle(p.angle)
    setPosition(p.position)
    setStops(p.stops)
    if (p.stops.length > 0 && !p.stops.find((s) => s.id === selectedStopId)) {
      setSelectedStopId(p.stops[0].id)
    }
  }, [value])

  const commit = useCallback(
    (t: GradientType, a: number, pos: string, s: ColorStop[]) => {
      onChange(buildGradientCSS(t, a, pos, s))
    },
    [onChange]
  )

  const updateType = (t: GradientType) => {
    setType(t)
    commit(t, angle, position, stops)
  }

  const updateAngle = (a: number) => {
    setAngle(a)
    commit(type, a, position, stops)
  }

  const updatePosition = (p: string) => {
    setPosition(p)
    commit(type, angle, p, stops)
  }

  const updateStopColor = (id: string, color: string) => {
    const newStops = stops.map((s) => (s.id === id ? { ...s, color } : s))
    setStops(newStops)
    commit(type, angle, position, newStops)
  }

  const moveStop = (id: string, pos: number) => {
    const newStops = stops.map((s) => (s.id === id ? { ...s, position: pos } : s))
    setStops(newStops)
    commit(type, angle, position, newStops)
  }

  const addStop = (pos: number) => {
    if (stops.length >= 8) return
    const newStop: ColorStop = { id: uid(), color: "#888888", position: pos }
    const newStops = [...stops, newStop]
    setStops(newStops)
    setSelectedStopId(newStop.id)
    commit(type, angle, position, newStops)
  }

  const removeStop = (id: string) => {
    if (stops.length <= 2) return
    const newStops = stops.filter((s) => s.id !== id)
    setStops(newStops)
    if (selectedStopId === id) setSelectedStopId(newStops[0]?.id || null)
    commit(type, angle, position, newStops)
  }

  const previewCSS = buildGradientCSS(type, angle, position, stops)
  const selectedStop = stops.find((s) => s.id === selectedStopId)

  const TABS: { value: GradientType; label: string }[] = [
    { value: "solid", label: "Solid" },
    { value: "linear", label: "Linear" },
    { value: "radial", label: "Radial" },
    { value: "conic", label: "Conic" },
  ]

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="h-5 w-full rounded-md border border-border/60 shadow-sm transition-shadow hover:ring-2 hover:ring-ring/20"
          style={{ background: previewCSS }}
          aria-label="Pick gradient"
        />
      </PopoverTrigger>
      <PopoverContent
        side="left"
        align="start"
        className="w-64 p-3"
        onCloseAutoFocus={() => onBlur?.()}
      >
        {/* Live preview */}
        <div
          className="h-8 w-full rounded-md border border-border/30 mb-3"
          style={{ background: previewCSS }}
        />

        {/* Type tabs */}
        <div className="inline-flex h-6 items-center gap-0 rounded-md border border-border/50 bg-muted/40 p-0.5 mb-3 w-full">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => updateType(tab.value)}
              className={cn(
                "flex-1 h-full rounded-sm text-[10px] transition-colors",
                type === tab.value
                  ? "bg-foreground/10 text-foreground font-medium"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Type-specific controls */}
        {type === "solid" && selectedStop && (
          <MiniColorPicker
            value={selectedStop.color}
            onChange={(c) => {
              // Set all stops to same color for solid
              const newStops = stops.map((s) => ({ ...s, color: c }))
              setStops(newStops)
              onChange(c)
            }}
          />
        )}

        {type === "linear" && (
          <div className="space-y-3">
            {/* Angle control */}
            <div className="flex items-center gap-3">
              <AngleWheel angle={angle} onChange={updateAngle} />
              <div className="flex-1 space-y-1">
                <span className="text-[9px] text-muted-foreground">Angle</span>
                <div className="flex items-center gap-1">
                  <Slider
                    value={[angle]}
                    min={0}
                    max={360}
                    step={1}
                    onValueChange={([v]) => updateAngle(v)}
                    className="flex-1"
                  />
                  <span className="text-[10px] text-muted-foreground w-8 text-right tabular-nums">
                    {angle}°
                  </span>
                </div>
              </div>
            </div>

            {/* Color stops */}
            <GradientStopBar
              stops={stops}
              selectedId={selectedStopId}
              gradientCSS={previewCSS}
              onSelectStop={setSelectedStopId}
              onMoveStop={moveStop}
              onAddStop={addStop}
              onRemoveStop={removeStop}
            />

            {/* Selected stop color */}
            {selectedStop && (
              <div className="space-y-1">
                <span className="text-[9px] text-muted-foreground">
                  Stop color ({selectedStop.position}%)
                </span>
                <MiniColorPicker
                  value={selectedStop.color}
                  onChange={(c) => updateStopColor(selectedStop.id, c)}
                />
              </div>
            )}
          </div>
        )}

        {type === "radial" && (
          <div className="space-y-3">
            {/* Position */}
            <div className="flex items-center gap-3">
              <PositionGrid value={position} onChange={updatePosition} />
              <span className="text-[9px] text-muted-foreground flex-1">
                Center: {position}
              </span>
            </div>

            {/* Color stops */}
            <GradientStopBar
              stops={stops}
              selectedId={selectedStopId}
              gradientCSS={previewCSS}
              onSelectStop={setSelectedStopId}
              onMoveStop={moveStop}
              onAddStop={addStop}
              onRemoveStop={removeStop}
            />

            {selectedStop && (
              <div className="space-y-1">
                <span className="text-[9px] text-muted-foreground">
                  Stop color ({selectedStop.position}%)
                </span>
                <MiniColorPicker
                  value={selectedStop.color}
                  onChange={(c) => updateStopColor(selectedStop.id, c)}
                />
              </div>
            )}
          </div>
        )}

        {type === "conic" && (
          <div className="space-y-3">
            {/* Starting angle */}
            <div className="flex items-center gap-3">
              <AngleWheel angle={angle} onChange={updateAngle} />
              <div className="flex-1 space-y-1">
                <span className="text-[9px] text-muted-foreground">Start angle</span>
                <div className="flex items-center gap-1">
                  <Slider
                    value={[angle]}
                    min={0}
                    max={360}
                    step={1}
                    onValueChange={([v]) => updateAngle(v)}
                    className="flex-1"
                  />
                  <span className="text-[10px] text-muted-foreground w-8 text-right tabular-nums">
                    {angle}°
                  </span>
                </div>
              </div>
            </div>

            {/* Color stops */}
            <GradientStopBar
              stops={stops}
              selectedId={selectedStopId}
              gradientCSS={previewCSS}
              onSelectStop={setSelectedStopId}
              onMoveStop={moveStop}
              onAddStop={addStop}
              onRemoveStop={removeStop}
            />

            {selectedStop && (
              <div className="space-y-1">
                <span className="text-[9px] text-muted-foreground">
                  Stop color ({selectedStop.position}%)
                </span>
                <MiniColorPicker
                  value={selectedStop.color}
                  onChange={(c) => updateStopColor(selectedStop.id, c)}
                />
              </div>
            )}
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
