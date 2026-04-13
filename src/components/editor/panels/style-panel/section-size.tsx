"use client"

import { useState } from "react"
import { CollapsibleSection, SliderInput, CompactInput, StyleRow, ResponsiveStyleRow, OverrideDot, type ResponsiveSectionProps } from "./shared"
import { Maximize2, Ruler, ArrowLeftRight, ArrowUpDown, Shrink, Expand, ChevronsLeftRight, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface SizeSectionProps extends ResponsiveSectionProps {
  styles: Record<string, unknown>
  onStyleChange: (key: string, value: unknown) => void
}

type SizeMode = "fixed" | "fill" | "hug"

// ─── Detect sizing mode from current style values ─────────────────────

function detectWidthMode(styles: Record<string, unknown>): SizeMode {
  const w = styles.width as string | undefined
  const flexGrow = styles.flexGrow as number | undefined

  // Fill: width 100% or flex: 1
  if (w === "100%" || w === "100vw") return "fill"
  if (flexGrow === 1 && (!w || w === "auto" || w === "0%")) return "fill"

  // Hug: fit-content or auto/undefined (default)
  if (w === "fit-content") return "hug"
  if (!w || w === "auto" || w === "") return "hug"

  // Fixed: any explicit value
  return "fixed"
}

function detectHeightMode(styles: Record<string, unknown>): SizeMode {
  const h = styles.height as string | undefined

  // Fill: height 100%
  if (h === "100%" || h === "100vh") return "fill"

  // Hug: fit-content or auto/undefined (default)
  if (h === "fit-content") return "hug"
  if (!h || h === "auto" || h === "") return "hug"

  // Fixed: any explicit value
  return "fixed"
}

// ─── Parse numeric value from CSS string ──────────────────────────────

function parseNumericValue(value: string | undefined): { num: number; unit: string } {
  if (!value || value === "auto" || value === "fit-content" || value === "100%" || value === "none") {
    return { num: 0, unit: "px" }
  }
  const match = value.match(/^(-?[\d.]+)\s*(px|%|vw|vh|rem|em)?$/)
  if (match) {
    return { num: parseFloat(match[1]) || 0, unit: match[2] || "px" }
  }
  return { num: parseFloat(value) || 0, unit: "px" }
}

// ─── SizeModeButton (compact pill button with icon) ───────────────────

interface SizeModeButtonProps {
  mode: SizeMode
  activeMode: SizeMode
  dimension: "width" | "height"
  onClick: () => void
}

const MODE_CONFIG: Record<SizeMode, { label: string; tooltip: string }> = {
  fixed: { label: "Fixed", tooltip: "Fixed size" },
  fill: { label: "Fill", tooltip: "Fill available space" },
  hug: { label: "Hug", tooltip: "Fit to content" },
}

const WIDTH_ICONS: Record<SizeMode, React.ReactNode> = {
  fixed: <Ruler className="size-3" />,
  fill: <ChevronsLeftRight className="size-3" />,
  hug: <Shrink className="size-3" />,
}

const HEIGHT_ICONS: Record<SizeMode, React.ReactNode> = {
  fixed: <Ruler className="size-3" />,
  fill: <ChevronsUpDown className="size-3" />,
  hug: <Shrink className="size-3" />,
}

function SizeModeButton({ mode, activeMode, dimension, onClick }: SizeModeButtonProps) {
  const isActive = mode === activeMode
  const config = MODE_CONFIG[mode]
  const icon = dimension === "width" ? WIDTH_ICONS[mode] : HEIGHT_ICONS[mode]

  return (
    <button
      type="button"
      onClick={onClick}
      title={config.tooltip}
      className={cn(
        "inline-flex items-center justify-center gap-1 h-7 px-2 rounded-md text-[10px] font-medium transition-all",
        isActive
          ? "bg-foreground/10 text-foreground shadow-sm"
          : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
      )}
    >
      {icon}
      <span>{config.label}</span>
    </button>
  )
}

// ─── Unit Selector Dropdown ───────────────────────────────────────────

interface UnitSelectorProps {
  unit: string
  onChange: (unit: string) => void
  options?: string[]
}

function UnitSelector({ unit, onChange, options = ["px", "%", "vw"] }: UnitSelectorProps) {
  return (
    <select
      value={unit}
      onChange={(e) => onChange(e.target.value)}
      className="h-7 bg-muted/50 border border-border/40 rounded-md text-[10px] text-muted-foreground px-1 cursor-pointer focus:outline-none focus:ring-1 focus:ring-ring/30"
    >
      {options.map((u) => (
        <option key={u} value={u}>
          {u}
        </option>
      ))}
    </select>
  )
}

// ─── Main Size Section ────────────────────────────────────────────────

export function SizeSection({ styles, onStyleChange, isResponsive, hasOverride, resetOverride, overrideDotVariant }: SizeSectionProps) {
  const [showConstraints, setShowConstraints] = useState(false)

  // Detect current modes
  const widthMode = detectWidthMode(styles)
  const heightMode = detectHeightMode(styles)

  // Parse current fixed values
  const widthParsed = parseNumericValue(styles.width as string)
  const heightParsed = parseNumericValue(styles.height as string)

  // Track units for fixed mode
  const [widthUnit, setWidthUnit] = useState(widthParsed.unit || "px")
  const [heightUnit, setHeightUnit] = useState(heightParsed.unit || "px")

  // ── Width mode handler ──
  const handleWidthMode = (mode: SizeMode) => {
    switch (mode) {
      case "fill":
        onStyleChange("width", "100%")
        onStyleChange("flexGrow", 1)
        onStyleChange("flexShrink", 1)
        onStyleChange("flexBasis", "0%")
        break
      case "hug":
        onStyleChange("width", "fit-content")
        onStyleChange("flexGrow", undefined)
        onStyleChange("flexShrink", undefined)
        onStyleChange("flexBasis", undefined)
        break
      case "fixed": {
        // Keep existing value or default to 200px
        const currentW = styles.width as string
        const keepValue =
          currentW &&
          currentW !== "100%" &&
          currentW !== "100vw" &&
          currentW !== "fit-content" &&
          currentW !== "auto"
            ? currentW
            : `200${widthUnit}`
        onStyleChange("width", keepValue)
        onStyleChange("flexGrow", undefined)
        onStyleChange("flexShrink", undefined)
        onStyleChange("flexBasis", undefined)
        break
      }
    }
  }

  // ── Height mode handler ──
  const handleHeightMode = (mode: SizeMode) => {
    switch (mode) {
      case "fill":
        onStyleChange("height", "100%")
        break
      case "hug":
        onStyleChange("height", "fit-content")
        break
      case "fixed": {
        const currentH = styles.height as string
        const keepValue =
          currentH &&
          currentH !== "100%" &&
          currentH !== "100vh" &&
          currentH !== "fit-content" &&
          currentH !== "auto"
            ? currentH
            : `200${heightUnit}`
        onStyleChange("height", keepValue)
        break
      }
    }
  }

  // ── Fixed value change handlers ──
  const handleWidthValue = (num: number) => {
    onStyleChange("width", `${num}${widthUnit}`)
  }

  const handleHeightValue = (num: number) => {
    onStyleChange("height", `${num}${heightUnit}`)
  }

  const handleWidthUnitChange = (newUnit: string) => {
    setWidthUnit(newUnit)
    onStyleChange("width", `${widthParsed.num}${newUnit}`)
  }

  const handleHeightUnitChange = (newUnit: string) => {
    setHeightUnit(newUnit)
    onStyleChange("height", `${heightParsed.num}${newUnit}`)
  }

  // ── Constraint value parsers ──
  const minWParsed = parseNumericValue(styles.minWidth as string)
  const maxWParsed = parseNumericValue(styles.maxWidth as string)
  const minHParsed = parseNumericValue(styles.minHeight as string)
  const maxHParsed = parseNumericValue(styles.maxHeight as string)

  const hasAnyConstraint = !!(
    (styles.minWidth && styles.minWidth !== "auto") ||
    (styles.maxWidth && styles.maxWidth !== "none") ||
    (styles.minHeight && styles.minHeight !== "auto") ||
    (styles.maxHeight && styles.maxHeight !== "none")
  )

  // Slider max depends on unit
  const getSliderMax = (unit: string) => {
    if (unit === "%") return 100
    if (unit === "vw" || unit === "vh") return 100
    return 2000
  }

  return (
    <CollapsibleSection title="Size" icon={Maximize2} defaultOpen={true}>
      <div className="space-y-3">
        {/* ── Width Sizing Mode ── */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {isResponsive && <OverrideDot overridden={hasOverride?.("width") ?? false} onReset={() => resetOverride?.("width")} variant={overrideDotVariant} />}
              <ArrowLeftRight className="size-3 text-muted-foreground" />
              <span className="text-[11px] font-medium text-muted-foreground">Width</span>
            </div>
            <div className="inline-flex h-8 items-center rounded-lg border border-border/50 bg-muted/40 p-0.5">
              {(["fixed", "fill", "hug"] as const).map((mode) => (
                <SizeModeButton
                  key={mode}
                  mode={mode}
                  activeMode={widthMode}
                  dimension="width"
                  onClick={() => handleWidthMode(mode)}
                />
              ))}
            </div>
          </div>

          {/* Fixed width: slider + unit selector */}
          {widthMode === "fixed" && (
            <div className="flex items-center gap-1.5">
              <div className="flex-1">
                <SliderInput
                  value={widthParsed.num}
                  min={0}
                  max={getSliderMax(widthUnit)}
                  step={widthUnit === "px" ? 1 : 0.5}
                  suffix={widthUnit}
                  onChange={handleWidthValue}
                />
              </div>
              <UnitSelector unit={widthUnit} onChange={handleWidthUnitChange} options={["px", "%", "vw"]} />
            </div>
          )}

          {/* Fill/Hug: show a subtle label */}
          {widthMode === "fill" && (
            <div className="text-[10px] text-muted-foreground/70 pl-0.5">
              Stretches to fill parent width
            </div>
          )}
          {widthMode === "hug" && (
            <div className="text-[10px] text-muted-foreground/70 pl-0.5">
              Shrinks to fit content
            </div>
          )}
        </div>

        {/* ── Height Sizing Mode ── */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {isResponsive && <OverrideDot overridden={hasOverride?.("height") ?? false} onReset={() => resetOverride?.("height")} variant={overrideDotVariant} />}
              <ArrowUpDown className="size-3 text-muted-foreground" />
              <span className="text-[11px] font-medium text-muted-foreground">Height</span>
            </div>
            <div className="inline-flex h-8 items-center rounded-lg border border-border/50 bg-muted/40 p-0.5">
              {(["fixed", "fill", "hug"] as const).map((mode) => (
                <SizeModeButton
                  key={mode}
                  mode={mode}
                  activeMode={heightMode}
                  dimension="height"
                  onClick={() => handleHeightMode(mode)}
                />
              ))}
            </div>
          </div>

          {/* Fixed height: slider + unit selector */}
          {heightMode === "fixed" && (
            <div className="flex items-center gap-1.5">
              <div className="flex-1">
                <SliderInput
                  value={heightParsed.num}
                  min={0}
                  max={getSliderMax(heightUnit)}
                  step={heightUnit === "px" ? 1 : 0.5}
                  suffix={heightUnit}
                  onChange={handleHeightValue}
                />
              </div>
              <UnitSelector unit={heightUnit} onChange={handleHeightUnitChange} options={["px", "%", "vh"]} />
            </div>
          )}

          {/* Fill/Hug: show a subtle label */}
          {heightMode === "fill" && (
            <div className="text-[10px] text-muted-foreground/70 pl-0.5">
              Stretches to fill parent height
            </div>
          )}
          {heightMode === "hug" && (
            <div className="text-[10px] text-muted-foreground/70 pl-0.5">
              Shrinks to fit content
            </div>
          )}
        </div>

        {/* ── Aspect Ratio ── */}
        <div className="pt-1 border-t border-border/20">
          <StyleRow label="Ratio">
            <CompactInput
              value={(styles.aspectRatio as string) || ""}
              onChange={(e) => onStyleChange("aspectRatio", e.target.value || undefined)}
              placeholder="auto (e.g. 16/9)"
            />
          </StyleRow>
        </div>

        {/* ── Overflow ── */}
        <div className="pt-1 border-t border-border/20">
          <StyleRow label="Overflow">
            <div className="inline-flex h-8 items-center gap-0 rounded-lg border border-border/50 bg-muted/40 p-0.5">
              {([
                { value: "visible", label: "Show" },
                { value: "hidden", label: "Hide" },
                { value: "auto", label: "Scroll" },
              ] as const).map((opt) => {
                const isActive = (styles.overflow || "visible") === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onStyleChange("overflow", opt.value)}
                    className={cn(
                      "inline-flex h-full items-center justify-center gap-1 rounded-md px-2.5 text-[11px] transition-colors",
                      isActive
                        ? "bg-foreground/10 text-foreground font-medium shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </StyleRow>
        </div>

        {/* ── Min / Max Constraints (collapsible) ── */}
        <div className="pt-1 border-t border-border/20">
          <button
            type="button"
            onClick={() => setShowConstraints(!showConstraints)}
            className="flex items-center gap-1.5 w-full py-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
          >
            <svg
              className={cn("size-3 transition-transform", showConstraints && "rotate-90")}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
            <span>Constraints</span>
            {hasAnyConstraint && (
              <span className="size-1.5 rounded-full bg-primary" />
            )}
          </button>

          {showConstraints && (
            <div className="space-y-2 pt-1">
              {/* Min Width */}
              <StyleRow label="Min W">
                <SliderInput
                  value={minWParsed.num}
                  min={0}
                  max={2000}
                  step={1}
                  suffix="px"
                  onChange={(v) => onStyleChange("minWidth", v > 0 ? `${v}px` : undefined)}
                />
              </StyleRow>

              {/* Max Width */}
              <StyleRow label="Max W">
                <SliderInput
                  value={maxWParsed.num}
                  min={0}
                  max={2000}
                  step={1}
                  suffix="px"
                  onChange={(v) => onStyleChange("maxWidth", v > 0 ? `${v}px` : undefined)}
                />
              </StyleRow>

              {/* Min Height */}
              <StyleRow label="Min H">
                <SliderInput
                  value={minHParsed.num}
                  min={0}
                  max={2000}
                  step={1}
                  suffix="px"
                  onChange={(v) => onStyleChange("minHeight", v > 0 ? `${v}px` : undefined)}
                />
              </StyleRow>

              {/* Max Height */}
              <StyleRow label="Max H">
                <SliderInput
                  value={maxHParsed.num}
                  min={0}
                  max={2000}
                  step={1}
                  suffix="px"
                  onChange={(v) => onStyleChange("maxHeight", v > 0 ? `${v}px` : undefined)}
                />
              </StyleRow>
            </div>
          )}
        </div>
      </div>
    </CollapsibleSection>
  )
}
