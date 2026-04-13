"use client"

import { useState } from "react"
import {
  CollapsibleSection,
  SliderInput,
  ColorSwatch,
  CompactInput,
  StyleRow,
  type ResponsiveSectionProps,
} from "./shared"
import { cn } from "@/lib/utils"
import { Sparkles, Plus, Trash2 } from "lucide-react"

interface SectionTextEffectsProps extends ResponsiveSectionProps {
  styles: Record<string, unknown>
  onStyleChange: (key: string, value: unknown) => void
  onBlur: () => void
}

// ---- Text Shadow Helpers ----

interface TextShadowParts {
  x: number
  y: number
  blur: number
  color: string
}

function parseTextShadow(shadow: string | undefined): TextShadowParts[] {
  if (!shadow || shadow === "none") return []
  // Split by commas that are not inside parentheses (for rgba colors)
  const parts = shadow.split(/,(?![^(]*\))/).map((s) => s.trim())
  return parts
    .map((part) => {
      const match = part.match(
        /(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px\s+(.+)/
      )
      if (match) {
        return {
          x: parseFloat(match[1]),
          y: parseFloat(match[2]),
          blur: parseFloat(match[3]),
          color: match[4].trim(),
        }
      }
      return null
    })
    .filter(Boolean) as TextShadowParts[]
}

function buildTextShadow(shadows: TextShadowParts[]): string {
  if (shadows.length === 0) return "none"
  return shadows
    .map((s) => `${s.x}px ${s.y}px ${s.blur}px ${s.color}`)
    .join(", ")
}

// ---- Text Stroke Helpers ----

interface TextStrokeParts {
  width: number
  color: string
}

function parseTextStroke(stroke: string | undefined): TextStrokeParts {
  if (!stroke) return { width: 0, color: "#000000" }
  const match = String(stroke).match(/([\d.]+)px\s+(.+)/)
  if (match) {
    return { width: parseFloat(match[1]), color: match[2].trim() }
  }
  return { width: 0, color: "#000000" }
}

function buildTextStroke(parts: TextStrokeParts): string {
  if (parts.width <= 0) return ""
  return `${parts.width}px ${parts.color}`
}

// ---- Gradient Text Helpers ----

function isGradientTextEnabled(styles: Record<string, unknown>): boolean {
  return (
    styles.WebkitBackgroundClip === "text" &&
    styles.WebkitTextFillColor === "transparent" &&
    typeof styles.backgroundImage === "string" &&
    (styles.backgroundImage as string).includes("gradient")
  )
}

const GRADIENT_PRESETS = [
  { label: "Sunset", value: "linear-gradient(135deg, #f97316 0%, #ec4899 100%)" },
  { label: "Ocean", value: "linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)" },
  { label: "Forest", value: "linear-gradient(135deg, #22c55e 0%, #14b8a6 100%)" },
  { label: "Purple", value: "linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)" },
  { label: "Gold", value: "linear-gradient(135deg, #eab308 0%, #f97316 100%)" },
  { label: "Mono", value: "linear-gradient(135deg, #6b7280 0%, #1f2937 100%)" },
]

const GRADIENT_DIRECTIONS = [
  { label: "Right", value: "90deg" },
  { label: "Down", value: "180deg" },
  { label: "Diagonal", value: "135deg" },
  { label: "Left", value: "270deg" },
  { label: "Up", value: "0deg" },
]

// ---- Component ----

export function SectionTextEffects({
  styles,
  onStyleChange,
  onBlur,
}: SectionTextEffectsProps) {
  // ---- Gradient Text State ----
  const gradientEnabled = isGradientTextEnabled(styles)
  const [gradientFrom, setGradientFrom] = useState("#8b5cf6")
  const [gradientTo, setGradientTo] = useState("#ec4899")
  const [gradientAngle, setGradientAngle] = useState("135deg")

  // Parse current gradient if enabled
  const currentBgImage = (styles.backgroundImage as string) || ""
  const gradientMatch = currentBgImage.match(
    /linear-gradient\(([\d]+deg),\s*(#[0-9a-fA-F]{6,8}|rgba?\([^)]+\))\s+[\d]+%,\s*(#[0-9a-fA-F]{6,8}|rgba?\([^)]+\))\s+[\d]+%\)/
  )

  // Sync local state from parsed gradient
  const effectiveFrom = gradientMatch ? gradientMatch[2] : gradientFrom
  const effectiveTo = gradientMatch ? gradientMatch[3] : gradientTo
  const effectiveAngle = gradientMatch ? gradientMatch[1] : gradientAngle

  function applyGradientText(from: string, to: string, angle: string) {
    const gradient = `linear-gradient(${angle}, ${from} 0%, ${to} 100%)`
    onStyleChange("backgroundImage", gradient)
    onStyleChange("WebkitBackgroundClip", "text")
    onStyleChange("WebkitTextFillColor", "transparent")
  }

  function disableGradientText() {
    onStyleChange("backgroundImage", "")
    onStyleChange("WebkitBackgroundClip", "")
    onStyleChange("WebkitTextFillColor", "")
  }

  function toggleGradientText() {
    if (gradientEnabled) {
      disableGradientText()
    } else {
      applyGradientText(gradientFrom, gradientTo, gradientAngle)
    }
    onBlur()
  }

  // ---- Text Stroke State ----
  const strokeParts = parseTextStroke(styles.WebkitTextStroke as string | undefined)
  const hasStroke = strokeParts.width > 0

  function updateStroke(key: keyof TextStrokeParts, value: number | string) {
    const updated = { ...strokeParts, [key]: value }
    onStyleChange("WebkitTextStroke", buildTextStroke(updated))
  }

  // ---- Text Shadow State ----
  const textShadows = parseTextShadow(styles.textShadow as string | undefined)
  const hasTextShadow = textShadows.length > 0

  function updateTextShadowPart(
    index: number,
    key: keyof TextShadowParts,
    value: number | string
  ) {
    const updated = [...textShadows]
    updated[index] = { ...updated[index], [key]: value }
    onStyleChange("textShadow", buildTextShadow(updated))
  }

  function addTextShadow() {
    const updated = [
      ...textShadows,
      { x: 0, y: 2, blur: 4, color: "rgba(0,0,0,0.3)" },
    ]
    onStyleChange("textShadow", buildTextShadow(updated))
    onBlur()
  }

  function removeTextShadow(index: number) {
    const updated = textShadows.filter((_, i) => i !== index)
    onStyleChange("textShadow", updated.length > 0 ? buildTextShadow(updated) : "none")
    onBlur()
  }

  function clearAllTextShadows() {
    onStyleChange("textShadow", "none")
    onBlur()
  }

  return (
    <CollapsibleSection title="Text Effects" icon={Sparkles} defaultOpen={false}>
      {/* ---- Gradient Text ---- */}
      <div className="py-1">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] text-muted-foreground font-medium">
            Gradient Text
          </span>
          <button
            type="button"
            onClick={toggleGradientText}
            className={cn(
              "relative inline-flex h-5 w-9 items-center rounded-full transition-colors",
              gradientEnabled ? "bg-primary" : "bg-muted-foreground/30"
            )}
          >
            <span
              className={cn(
                "inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform",
                gradientEnabled ? "translate-x-4.5" : "translate-x-0.5"
              )}
            />
          </button>
        </div>

        {gradientEnabled && (
          <div className="space-y-2 pl-1">
            {/* Preview */}
            <div
              className="flex items-center justify-center h-12 rounded-lg border border-border/30 bg-muted/20"
              style={{
                backgroundImage: `linear-gradient(${effectiveAngle}, ${effectiveFrom} 0%, ${effectiveTo} 100%)`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontSize: "28px",
                fontWeight: 700,
                lineHeight: 1,
              }}
            >
              Aa
            </div>

            {/* Color stops */}
            <div className="grid grid-cols-2 gap-2">
              <StyleRow label="From">
                <ColorSwatch
                  value={effectiveFrom}
                  onChange={(c) => {
                    setGradientFrom(c)
                    applyGradientText(c, effectiveTo, effectiveAngle)
                  }}
                  onBlur={onBlur}
                />
              </StyleRow>
              <StyleRow label="To">
                <ColorSwatch
                  value={effectiveTo}
                  onChange={(c) => {
                    setGradientTo(c)
                    applyGradientText(effectiveFrom, c, effectiveAngle)
                  }}
                  onBlur={onBlur}
                />
              </StyleRow>
            </div>

            {/* Direction */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground w-14 shrink-0">
                Direction
              </span>
              <div className="inline-flex h-7 items-center gap-0 rounded-md border border-border/50 bg-muted/40 p-0.5 flex-1">
                {GRADIENT_DIRECTIONS.map((dir) => (
                  <button
                    key={dir.value}
                    type="button"
                    onClick={() => {
                      setGradientAngle(dir.value)
                      applyGradientText(effectiveFrom, effectiveTo, dir.value)
                      onBlur()
                    }}
                    className={cn(
                      "flex-1 h-full rounded-sm text-[9px] transition-colors",
                      effectiveAngle === dir.value
                        ? "bg-foreground/10 text-foreground font-medium shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {dir.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Presets */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {GRADIENT_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    onStyleChange("backgroundImage", preset.value)
                    onStyleChange("WebkitBackgroundClip", "text")
                    onStyleChange("WebkitTextFillColor", "transparent")
                    onBlur()
                  }}
                  className="h-5 w-10 rounded-md border border-border/30 transition-transform hover:scale-110"
                  style={{ background: preset.value }}
                  title={preset.label}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ---- Separator ---- */}
      <div className="border-t border-border/20 my-1.5" />

      {/* ---- Text Stroke / Outline ---- */}
      <div className="py-1">
        <span className="text-[11px] text-muted-foreground font-medium mb-2 block">
          Text Stroke
        </span>

        {/* Preview */}
        {hasStroke && (
          <div
            className="flex items-center justify-center h-12 rounded-lg border border-border/30 bg-muted/20 mb-2"
            style={{
              WebkitTextStroke: buildTextStroke(strokeParts),
              WebkitTextFillColor: "transparent",
              fontSize: "32px",
              fontWeight: 700,
              lineHeight: 1,
              color: strokeParts.color,
            }}
          >
            Aa
          </div>
        )}

        <div className="space-y-1 pl-1">
          <SliderInput
            label="Width"
            value={strokeParts.width}
            min={0}
            max={5}
            step={0.5}
            suffix="px"
            onChange={(v) => updateStroke("width", v)}
            onCommit={onBlur}
          />

          <div className="flex items-center gap-1.5 mt-1">
            <span className="text-[10px] text-muted-foreground w-10">Color</span>
            <ColorSwatch
              value={strokeParts.color}
              onChange={(c) => updateStroke("color", c)}
              onBlur={onBlur}
            />
            <CompactInput
              value={strokeParts.color}
              onChange={(e) => updateStroke("color", e.target.value)}
              onBlur={onBlur}
              placeholder="#000000"
              className="flex-1"
            />
          </div>
        </div>
      </div>

      {/* ---- Separator ---- */}
      <div className="border-t border-border/20 my-1.5" />

      {/* ---- Text Shadow ---- */}
      <div className="py-1">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] text-muted-foreground font-medium">
            Text Shadow
          </span>
          <button
            type="button"
            onClick={() => {
              if (hasTextShadow) {
                clearAllTextShadows()
              } else {
                addTextShadow()
              }
            }}
            className="text-[9px] text-muted-foreground hover:text-foreground transition-colors"
          >
            {hasTextShadow ? "Remove all" : "+ Add shadow"}
          </button>
        </div>

        {hasTextShadow && (
          <div className="space-y-3">
            {textShadows.map((shadow, idx) => (
              <div key={idx} className="space-y-1 pl-1">
                {/* Shadow header with preview and remove */}
                <div className="flex items-center justify-between">
                  {/* Preview */}
                  <div
                    className="text-lg font-bold leading-none"
                    style={{
                      textShadow: `${shadow.x}px ${shadow.y}px ${shadow.blur}px ${shadow.color}`,
                    }}
                  >
                    Aa
                  </div>
                  <div className="flex items-center gap-1">
                    {textShadows.length > 1 && (
                      <span className="text-[9px] text-muted-foreground">
                        #{idx + 1}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeTextShadow(idx)}
                      className="h-5 w-5 flex items-center justify-center rounded hover:bg-red-500/10 hover:text-red-500 text-muted-foreground transition-colors"
                      title="Remove shadow"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {/* X / Y */}
                <div className="grid grid-cols-2 gap-1.5">
                  <SliderInput
                    label="X"
                    value={shadow.x}
                    min={-50}
                    max={50}
                    step={1}
                    suffix="px"
                    onChange={(v) => updateTextShadowPart(idx, "x", v)}
                    onCommit={onBlur}
                  />
                  <SliderInput
                    label="Y"
                    value={shadow.y}
                    min={-50}
                    max={50}
                    step={1}
                    suffix="px"
                    onChange={(v) => updateTextShadowPart(idx, "y", v)}
                    onCommit={onBlur}
                  />
                </div>

                {/* Blur */}
                <SliderInput
                  label="Blur"
                  value={shadow.blur}
                  min={0}
                  max={50}
                  step={1}
                  suffix="px"
                  onChange={(v) => updateTextShadowPart(idx, "blur", v)}
                  onCommit={onBlur}
                />

                {/* Color */}
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-[10px] text-muted-foreground w-10">
                    Color
                  </span>
                  <ColorSwatch
                    value={shadow.color}
                    onChange={(c) => updateTextShadowPart(idx, "color", c)}
                    onBlur={onBlur}
                  />
                  <CompactInput
                    value={shadow.color}
                    onChange={(e) =>
                      updateTextShadowPart(idx, "color", e.target.value)
                    }
                    onBlur={onBlur}
                    placeholder="rgba(0,0,0,0.3)"
                    className="flex-1"
                  />
                </div>
              </div>
            ))}

            {/* Add another shadow */}
            <button
              type="button"
              onClick={addTextShadow}
              className="flex items-center gap-1.5 text-[10px] text-muted-foreground hover:text-foreground transition-colors w-full justify-center py-1 rounded border border-dashed border-border/40 hover:border-border"
            >
              <Plus className="h-3 w-3" />
              Add shadow
            </button>
          </div>
        )}
      </div>
    </CollapsibleSection>
  )
}
