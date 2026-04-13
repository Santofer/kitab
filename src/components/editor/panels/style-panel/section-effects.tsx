"use client"

import { useState } from "react"
import { CollapsibleSection, CompactInput, SegmentedControl, StyleRow, SliderInput, ColorSwatch, ResponsiveStyleRow, type ResponsiveSectionProps } from "./shared"
import { Sparkles, RotateCcw, Scissors, Layers, PaintBucket, MousePointer2 } from "lucide-react"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"

interface EffectsSectionProps extends ResponsiveSectionProps {
  styles: Record<string, unknown>
  onStyleChange: (key: string, value: unknown) => void
  onBlur: () => void
}

// ════════════════════════════════════════════════════════════════
// EffectsSection — Opacity, Blur, Backdrop presets, Shadow,
//                  Overflow, Mix-Blend-Mode, Cursor
// ════════════════════════════════════════════════════════════════

function parseBlurValue(filter: string | undefined): number {
  if (!filter) return 0
  const match = String(filter).match(/blur\(([\d.]+)px\)/)
  return match ? parseFloat(match[1]) : 0
}

function buildBlurFilter(px: number): string {
  return px > 0 ? `blur(${px}px)` : ""
}

interface ShadowParts {
  x: number
  y: number
  blur: number
  spread: number
  color: string
}

function parseShadow(shadow: string | undefined): ShadowParts {
  if (!shadow || shadow === "none") {
    return { x: 0, y: 4, blur: 12, spread: 0, color: "rgba(0,0,0,0.1)" }
  }
  const match = shadow.match(
    /(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px\s*(?:([\d.]+)px\s+)?(.+)/
  )
  if (match) {
    return {
      x: parseFloat(match[1]),
      y: parseFloat(match[2]),
      blur: parseFloat(match[3]),
      spread: match[4] ? parseFloat(match[4]) : 0,
      color: match[5].trim(),
    }
  }
  return { x: 0, y: 4, blur: 12, spread: 0, color: "rgba(0,0,0,0.1)" }
}

function buildShadow(p: ShadowParts): string {
  return `${p.x}px ${p.y}px ${p.blur}px ${p.spread}px ${p.color}`
}

// Backdrop filter presets
const BACKDROP_PRESETS: { label: string; value: string }[] = [
  { label: "None", value: "" },
  { label: "Glass", value: "blur(12px) saturate(180%)" },
  { label: "Frosted", value: "blur(20px) saturate(120%) brightness(1.1)" },
  { label: "Crystal", value: "blur(8px) saturate(200%) contrast(1.1)" },
  { label: "Mist", value: "blur(40px) brightness(1.05)" },
  { label: "Subtle", value: "blur(4px) saturate(150%)" },
]

// Blend modes
const BLEND_MODES = [
  "normal", "multiply", "screen", "overlay", "darken", "lighten",
  "color-dodge", "color-burn", "hard-light", "soft-light",
  "difference", "exclusion", "hue", "saturation", "color", "luminosity",
] as const

// Cursor presets
const CURSOR_PRESETS = [
  "auto", "default", "pointer", "grab", "grabbing", "move",
  "text", "crosshair", "not-allowed", "wait", "help",
  "zoom-in", "zoom-out", "col-resize", "row-resize", "none",
] as const

export function EffectsSection({ styles, onStyleChange, onBlur, isResponsive, hasOverride, resetOverride, overrideDotVariant }: EffectsSectionProps) {
  const opacityValue = styles.opacity !== undefined ? Number(styles.opacity) : 1
  const blurValue = parseBlurValue(styles.filter as string | undefined)
  const backdropValue = (styles.backdropFilter as string) || ""

  const hasShadow = !!(styles.boxShadow as string) && (styles.boxShadow as string) !== "none"
  const [showShadow, setShowShadow] = useState(hasShadow)
  const shadowParts = parseShadow(styles.boxShadow as string | undefined)

  const updateShadowPart = (key: keyof ShadowParts, value: number | string) => {
    const current = parseShadow(styles.boxShadow as string | undefined)
    const updated = { ...current, [key]: value }
    onStyleChange("boxShadow", buildShadow(updated))
  }

  // Detect which backdrop preset is active
  const activeBackdropPreset = BACKDROP_PRESETS.find((p) => p.value === backdropValue)?.label || "Custom"

  return (
    <CollapsibleSection title="Effects" icon={Sparkles} defaultOpen={false}>
      {/* Opacity */}
      <ResponsiveStyleRow label="Opacity" overridden={isResponsive ? hasOverride?.("opacity") : false} onReset={() => resetOverride?.("opacity")} variant={overrideDotVariant}>
        <SliderInput
          value={Math.round(opacityValue * 100)}
          min={0}
          max={100}
          step={1}
          suffix="%"
          onChange={(v) => onStyleChange("opacity", v / 100)}
          onCommit={onBlur}
        />
      </ResponsiveStyleRow>

      {/* Blur */}
      <ResponsiveStyleRow label="Blur" overridden={isResponsive ? hasOverride?.("filter") : false} onReset={() => resetOverride?.("filter")} variant={overrideDotVariant}>
        <SliderInput
          value={blurValue}
          min={0}
          max={50}
          step={1}
          suffix="px"
          onChange={(v) => onStyleChange("filter", buildBlurFilter(v))}
          onCommit={onBlur}
        />
      </ResponsiveStyleRow>

      {/* Backdrop Filter Presets */}
      <div className="py-1">
        <span className="text-[10px] text-muted-foreground">Backdrop Filter</span>
        <div className="mt-1 flex flex-wrap gap-1">
          {BACKDROP_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                onStyleChange("backdropFilter", preset.value)
                onBlur()
              }}
              className={`text-[10px] px-2 py-1 rounded-md border transition-colors ${
                (preset.value === "" && !backdropValue) || backdropValue === preset.value
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/30"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
        {backdropValue && activeBackdropPreset === "Custom" && (
          <CompactInput
            value={backdropValue}
            onChange={(e) => onStyleChange("backdropFilter", e.target.value)}
            onBlur={onBlur}
            placeholder="blur(12px) saturate(180%)"
            className="mt-1"
          />
        )}
      </div>

      {/* Shadow */}
      <div className="py-1">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-muted-foreground">Shadow</span>
          <button
            type="button"
            onClick={() => {
              if (showShadow) {
                onStyleChange("boxShadow", "none")
                setShowShadow(false)
              } else {
                onStyleChange("boxShadow", "0px 4px 12px 0px rgba(0,0,0,0.1)")
                setShowShadow(true)
              }
              onBlur()
            }}
            className="text-[9px] text-muted-foreground hover:text-foreground transition-colors"
          >
            {showShadow ? "Remove" : "+ Add shadow"}
          </button>
        </div>

        {showShadow && (
          <div className="mt-1.5 space-y-1 pl-1">
            <div className="grid grid-cols-2 gap-1.5">
              <SliderInput label="X" value={shadowParts.x} min={-50} max={50} step={1} suffix="px" onChange={(v) => updateShadowPart("x", v)} onCommit={onBlur} />
              <SliderInput label="Y" value={shadowParts.y} min={-50} max={50} step={1} suffix="px" onChange={(v) => updateShadowPart("y", v)} onCommit={onBlur} />
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <SliderInput label="Blur" value={shadowParts.blur} min={0} max={100} step={1} suffix="px" onChange={(v) => updateShadowPart("blur", v)} onCommit={onBlur} />
              <SliderInput label="Spread" value={shadowParts.spread} min={-20} max={50} step={1} suffix="px" onChange={(v) => updateShadowPart("spread", v)} onCommit={onBlur} />
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[9px] text-muted-foreground w-10">Color</span>
              <ColorSwatch value={shadowParts.color} onChange={(c) => updateShadowPart("color", c)} onBlur={onBlur} />
              <CompactInput value={shadowParts.color} onChange={(e) => updateShadowPart("color", e.target.value)} onBlur={onBlur} placeholder="rgba(0,0,0,0.1)" className="flex-1" />
            </div>
          </div>
        )}
      </div>

      {/* Mix Blend Mode */}
      <StyleRow label="Blend Mode">
        <Select
          value={(styles.mixBlendMode as string) || "normal"}
          onValueChange={(v) => {
            onStyleChange("mixBlendMode", v === "normal" ? undefined : v)
            onBlur()
          }}
        >
          <SelectTrigger className="h-7 text-[11px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {BLEND_MODES.map((mode) => (
              <SelectItem key={mode} value={mode} className="text-[11px] capitalize">
                {mode}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </StyleRow>

      {/* Cursor */}
      <StyleRow label="Cursor">
        <Select
          value={(styles.cursor as string) || "auto"}
          onValueChange={(v) => {
            onStyleChange("cursor", v === "auto" ? undefined : v)
            onBlur()
          }}
        >
          <SelectTrigger className="h-7 text-[11px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CURSOR_PRESETS.map((c) => (
              <SelectItem key={c} value={c} className="text-[11px]">
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </StyleRow>

      {/* Overflow */}
      <ResponsiveStyleRow label="Overflow" overridden={isResponsive ? hasOverride?.("overflow") : false} onReset={() => resetOverride?.("overflow")} variant={overrideDotVariant}>
        <SegmentedControl
          value={(styles.overflow as string) || "visible"}
          onChange={(v) => onStyleChange("overflow", v)}
          options={[
            { value: "visible", label: "Vis" },
            { value: "hidden", label: "Hide" },
            { value: "auto", label: "Auto" },
            { value: "scroll", label: "Scroll" },
          ]}
        />
      </ResponsiveStyleRow>
    </CollapsibleSection>
  )
}

// ════════════════════════════════════════════════════════════════
// TransformSection — 3D Transforms (perspective, rotateX/Y/Z,
//                    scaleX/Y, transform origin)
// ════════════════════════════════════════════════════════════════

const TRANSFORM_ORIGIN_PRESETS = [
  "center center", "top left", "top center", "top right",
  "center left", "center right",
  "bottom left", "bottom center", "bottom right",
] as const

function parseTransformParts(transform: string | undefined) {
  const defaults = { rotateX: 0, rotateY: 0, rotateZ: 0, scaleX: 1, scaleY: 1, translateX: 0, translateY: 0 }
  if (!transform) return defaults

  const rxMatch = transform.match(/rotateX\(([-\d.]+)deg\)/)
  const ryMatch = transform.match(/rotateY\(([-\d.]+)deg\)/)
  const rzMatch = transform.match(/rotateZ\(([-\d.]+)deg\)/)
  const sxMatch = transform.match(/scaleX\(([-\d.]+)\)/)
  const syMatch = transform.match(/scaleY\(([-\d.]+)\)/)
  const txMatch = transform.match(/translateX\(([-\d.]+)px\)/)
  const tyMatch = transform.match(/translateY\(([-\d.]+)px\)/)

  return {
    rotateX: rxMatch ? parseFloat(rxMatch[1]) : 0,
    rotateY: ryMatch ? parseFloat(ryMatch[1]) : 0,
    rotateZ: rzMatch ? parseFloat(rzMatch[1]) : 0,
    scaleX: sxMatch ? parseFloat(sxMatch[1]) : 1,
    scaleY: syMatch ? parseFloat(syMatch[1]) : 1,
    translateX: txMatch ? parseFloat(txMatch[1]) : 0,
    translateY: tyMatch ? parseFloat(tyMatch[1]) : 0,
  }
}

function buildTransform(parts: ReturnType<typeof parseTransformParts>): string {
  const segments: string[] = []
  if (parts.translateX !== 0) segments.push(`translateX(${parts.translateX}px)`)
  if (parts.translateY !== 0) segments.push(`translateY(${parts.translateY}px)`)
  if (parts.rotateX !== 0) segments.push(`rotateX(${parts.rotateX}deg)`)
  if (parts.rotateY !== 0) segments.push(`rotateY(${parts.rotateY}deg)`)
  if (parts.rotateZ !== 0) segments.push(`rotateZ(${parts.rotateZ}deg)`)
  if (parts.scaleX !== 1) segments.push(`scaleX(${parts.scaleX})`)
  if (parts.scaleY !== 1) segments.push(`scaleY(${parts.scaleY})`)
  return segments.length > 0 ? segments.join(" ") : ""
}

export function TransformSection({ styles, onStyleChange, onBlur, isResponsive, hasOverride, resetOverride, overrideDotVariant }: EffectsSectionProps) {
  const parts = parseTransformParts(styles.transform as string | undefined)
  const perspectiveVal = parseInt(String(styles.perspective || "0"), 10) || 0
  const originVal = (styles.transformOrigin as string) || "center center"

  const updatePart = (key: string, value: number) => {
    const current = parseTransformParts(styles.transform as string | undefined)
    const updated = { ...current, [key]: value }
    onStyleChange("transform", buildTransform(updated))
  }

  return (
    <CollapsibleSection title="Transform" icon={RotateCcw} defaultOpen={false}>
      {/* Perspective */}
      <ResponsiveStyleRow label="Perspective" overridden={isResponsive ? hasOverride?.("perspective") : false} onReset={() => resetOverride?.("perspective")} variant={overrideDotVariant}>
        <SliderInput
          value={perspectiveVal}
          min={0}
          max={2000}
          step={50}
          suffix="px"
          onChange={(v) => onStyleChange("perspective", v > 0 ? `${v}px` : undefined)}
          onCommit={onBlur}
        />
      </ResponsiveStyleRow>

      {/* Rotate X/Y/Z */}
      <div className="grid grid-cols-3 gap-1.5 py-1">
        <SliderInput label="Rot X" value={parts.rotateX} min={-180} max={180} step={1} suffix="°" onChange={(v) => updatePart("rotateX", v)} onCommit={onBlur} />
        <SliderInput label="Rot Y" value={parts.rotateY} min={-180} max={180} step={1} suffix="°" onChange={(v) => updatePart("rotateY", v)} onCommit={onBlur} />
        <SliderInput label="Rot Z" value={parts.rotateZ} min={-180} max={180} step={1} suffix="°" onChange={(v) => updatePart("rotateZ", v)} onCommit={onBlur} />
      </div>

      {/* Scale X/Y */}
      <div className="grid grid-cols-2 gap-1.5 py-1">
        <SliderInput label="Scale X" value={Math.round(parts.scaleX * 100)} min={0} max={200} step={5} suffix="%" onChange={(v) => updatePart("scaleX", v / 100)} onCommit={onBlur} />
        <SliderInput label="Scale Y" value={Math.round(parts.scaleY * 100)} min={0} max={200} step={5} suffix="%" onChange={(v) => updatePart("scaleY", v / 100)} onCommit={onBlur} />
      </div>

      {/* Translate X/Y */}
      <div className="grid grid-cols-2 gap-1.5 py-1">
        <SliderInput label="Move X" value={parts.translateX} min={-200} max={200} step={1} suffix="px" onChange={(v) => updatePart("translateX", v)} onCommit={onBlur} />
        <SliderInput label="Move Y" value={parts.translateY} min={-200} max={200} step={1} suffix="px" onChange={(v) => updatePart("translateY", v)} onCommit={onBlur} />
      </div>

      {/* Transform Origin */}
      <StyleRow label="Origin">
        <Select
          value={originVal}
          onValueChange={(v) => {
            onStyleChange("transformOrigin", v)
            onBlur()
          }}
        >
          <SelectTrigger className="h-7 text-[11px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TRANSFORM_ORIGIN_PRESETS.map((o) => (
              <SelectItem key={o} value={o} className="text-[11px]">
                {o}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </StyleRow>
    </CollapsibleSection>
  )
}

// ════════════════════════════════════════════════════════════════
// ClipPathSection — Clip-path presets + custom input
// ════════════════════════════════════════════════════════════════

const CLIP_PATH_PRESETS: { label: string; value: string; preview: string }[] = [
  { label: "None", value: "", preview: "M0,0 H100 V100 H0 Z" },
  { label: "Circle", value: "circle(50% at 50% 50%)", preview: "M50,0 A50,50,0,1,1,50,100 A50,50,0,1,1,50,0 Z" },
  { label: "Ellipse", value: "ellipse(50% 35% at 50% 50%)", preview: "M50,15 A50,35,0,1,1,50,85 A50,35,0,1,1,50,15 Z" },
  { label: "Triangle", value: "polygon(50% 0%, 0% 100%, 100% 100%)", preview: "M50,0 L0,100 L100,100 Z" },
  { label: "Diamond", value: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)", preview: "M50,0 L100,50 L50,100 L0,50 Z" },
  { label: "Pentagon", value: "polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)", preview: "M50,0 L100,38 L82,100 L18,100 L0,38 Z" },
  { label: "Hexagon", value: "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)", preview: "M25,0 L75,0 L100,50 L75,100 L25,100 L0,50 Z" },
  { label: "Star", value: "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)", preview: "M50,0 L61,35 L98,35 L68,57 L79,91 L50,70 L21,91 L32,57 L2,35 L39,35 Z" },
  { label: "Inset", value: "inset(10% 10% 10% 10% round 8px)", preview: "M10,10 H90 V90 H10 Z" },
  { label: "Chevron", value: "polygon(0% 0%, 75% 0%, 100% 50%, 75% 100%, 0% 100%, 25% 50%)", preview: "M0,0 L75,0 L100,50 L75,100 L0,100 L25,50 Z" },
  { label: "Arrow", value: "polygon(0% 20%, 60% 20%, 60% 0%, 100% 50%, 60% 100%, 60% 80%, 0% 80%)", preview: "M0,20 L60,20 L60,0 L100,50 L60,100 L60,80 L0,80 Z" },
  { label: "Slant L", value: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 85%)", preview: "M0,0 L100,0 L100,100 L0,85 Z" },
  { label: "Slant R", value: "polygon(0% 0%, 100% 0%, 100% 85%, 0% 100%)", preview: "M0,0 L100,0 L100,85 L0,100 Z" },
]

export function ClipPathSection({ styles, onStyleChange, onBlur }: EffectsSectionProps) {
  const currentClipPath = (styles.clipPath as string) || ""
  const [showCustom, setShowCustom] = useState(false)

  const activePreset = CLIP_PATH_PRESETS.find((p) => p.value === currentClipPath)

  return (
    <CollapsibleSection title="Clip Path" icon={Scissors} defaultOpen={false}>
      <div className="grid grid-cols-4 gap-1.5">
        {CLIP_PATH_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => {
              onStyleChange("clipPath", preset.value || undefined)
              setShowCustom(false)
              onBlur()
            }}
            className={`flex flex-col items-center gap-0.5 p-1.5 rounded-md border transition-colors ${
              ((!currentClipPath && !preset.value) || currentClipPath === preset.value)
                ? "border-primary bg-primary/10"
                : "border-border hover:border-foreground/30"
            }`}
            title={preset.label}
          >
            <svg viewBox="0 0 100 100" className="w-6 h-6">
              <path d={preset.preview} fill="currentColor" opacity={0.6} />
            </svg>
            <span className="text-[8px] text-muted-foreground leading-none">{preset.label}</span>
          </button>
        ))}
      </div>

      {/* Custom input toggle */}
      <div className="mt-2">
        <button
          type="button"
          onClick={() => setShowCustom(!showCustom)}
          className="text-[9px] text-muted-foreground hover:text-foreground transition-colors"
        >
          {showCustom ? "Hide custom" : "Custom clip-path..."}
        </button>
        {(showCustom || (!activePreset && currentClipPath)) && (
          <CompactInput
            value={currentClipPath}
            onChange={(e) => onStyleChange("clipPath", e.target.value || undefined)}
            onBlur={onBlur}
            placeholder="polygon(50% 0%, 0% 100%, 100% 100%)"
            className="mt-1"
          />
        )}
      </div>
    </CollapsibleSection>
  )
}

// ════════════════════════════════════════════════════════════════
// TextureOverlaySection — Noise / Grain overlays via SVG feTurbulence
// ════════════════════════════════════════════════════════════════

const TEXTURE_PRESETS: { label: string; value: string }[] = [
  { label: "None", value: "" },
  { label: "Fine Grain", value: "fine-grain" },
  { label: "Coarse Grain", value: "coarse-grain" },
  { label: "Film Noise", value: "film-noise" },
  { label: "Dots", value: "dots" },
]

export function TextureOverlaySection({ styles, onStyleChange, onBlur }: EffectsSectionProps) {
  const current = (styles.textureOverlay as string) || ""

  return (
    <CollapsibleSection title="Texture Overlay" icon={Layers} defaultOpen={false}>
      <div className="flex flex-wrap gap-1.5">
        {TEXTURE_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => {
              onStyleChange("textureOverlay", preset.value || undefined)
              onBlur()
            }}
            className={`text-[10px] px-2.5 py-1.5 rounded-md border transition-colors ${
              ((!current && !preset.value) || current === preset.value)
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/30"
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>
      <p className="text-[9px] text-muted-foreground mt-2">
        Adds a noise/grain overlay via SVG filter. Rendered as a pseudo-element on the public site.
      </p>
    </CollapsibleSection>
  )
}

// ════════════════════════════════════════════════════════════════
// BorderGradientSection — Gradient borders via border-image
// ════════════════════════════════════════════════════════════════

const BORDER_GRADIENT_PRESETS: { label: string; value: string; preview: string }[] = [
  { label: "None", value: "", preview: "transparent" },
  { label: "Sunset", value: "linear-gradient(135deg, #f97316, #ef4444, #ec4899) 1", preview: "linear-gradient(135deg, #f97316, #ef4444, #ec4899)" },
  { label: "Ocean", value: "linear-gradient(135deg, #06b6d4, #3b82f6, #8b5cf6) 1", preview: "linear-gradient(135deg, #06b6d4, #3b82f6, #8b5cf6)" },
  { label: "Lime", value: "linear-gradient(135deg, #84cc16, #10b981, #06b6d4) 1", preview: "linear-gradient(135deg, #84cc16, #10b981, #06b6d4)" },
  { label: "Gold", value: "linear-gradient(135deg, #f59e0b, #eab308, #d97706) 1", preview: "linear-gradient(135deg, #f59e0b, #eab308, #d97706)" },
  { label: "Neon", value: "linear-gradient(135deg, #a855f7, #ec4899, #f43f5e) 1", preview: "linear-gradient(135deg, #a855f7, #ec4899, #f43f5e)" },
  { label: "Rainbow", value: "linear-gradient(135deg, #ef4444, #f97316, #eab308, #22c55e, #3b82f6, #8b5cf6) 1", preview: "linear-gradient(135deg, #ef4444, #f97316, #eab308, #22c55e, #3b82f6, #8b5cf6)" },
  { label: "Silver", value: "linear-gradient(135deg, #94a3b8, #e2e8f0, #94a3b8) 1", preview: "linear-gradient(135deg, #94a3b8, #e2e8f0, #94a3b8)" },
  { label: "Emerald", value: "linear-gradient(135deg, #059669, #34d399, #6ee7b7) 1", preview: "linear-gradient(135deg, #059669, #34d399, #6ee7b7)" },
]

export function BorderGradientSection({ styles, onStyleChange, onBlur }: EffectsSectionProps) {
  const current = (styles.borderImage as string) || ""
  const [showCustom, setShowCustom] = useState(false)

  return (
    <CollapsibleSection title="Gradient Border" icon={PaintBucket} defaultOpen={false}>
      <div className="grid grid-cols-3 gap-1.5">
        {BORDER_GRADIENT_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => {
              onStyleChange("borderImage", preset.value || undefined)
              // Ensure border width is set for gradient to show
              if (preset.value && !styles.borderWidth) {
                onStyleChange("borderWidth", "2px")
                onStyleChange("borderStyle", "solid")
              }
              onBlur()
            }}
            className={`flex flex-col items-center gap-1 p-1.5 rounded-md border transition-colors ${
              ((!current && !preset.value) || current === preset.value)
                ? "border-primary bg-primary/10"
                : "border-border hover:border-foreground/30"
            }`}
          >
            <div
              className="w-full h-3 rounded-sm"
              style={{
                background: preset.preview || "transparent",
                border: !preset.preview ? "1px dashed var(--border)" : undefined,
              }}
            />
            <span className="text-[8px] text-muted-foreground leading-none">{preset.label}</span>
          </button>
        ))}
      </div>

      {/* Custom input */}
      <div className="mt-2">
        <button
          type="button"
          onClick={() => setShowCustom(!showCustom)}
          className="text-[9px] text-muted-foreground hover:text-foreground transition-colors"
        >
          {showCustom ? "Hide custom" : "Custom gradient..."}
        </button>
        {showCustom && (
          <CompactInput
            value={current}
            onChange={(e) => onStyleChange("borderImage", e.target.value || undefined)}
            onBlur={onBlur}
            placeholder="linear-gradient(135deg, #ff0, #f0f) 1"
            className="mt-1"
          />
        )}
      </div>
    </CollapsibleSection>
  )
}
