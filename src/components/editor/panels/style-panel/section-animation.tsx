"use client"

import { useState } from "react"
import { CollapsibleSection, CompactInput, SegmentedControl, StyleRow, SliderInput, ColorSwatch } from "./shared"
import { cn } from "@/lib/utils"
import {
  Sparkles,
  MousePointerClick,
  Hand,
  ArrowDownFromLine,
  Play,
} from "lucide-react"

// ---- Interaction Tab Types ----

type InteractionTab = "appear" | "hover" | "tap" | "scroll"

interface AnimationSectionProps {
  props: Record<string, unknown>
  onPropChange: (key: string, value: unknown) => void
}

// ---- Appear Animation Presets ----

const APPEAR_PRESETS = [
  { value: "none", label: "None" },
  { value: "fade-in", label: "Fade In" },
  { value: "slide-up", label: "Slide Up" },
  { value: "slide-down", label: "Slide Down" },
  { value: "slide-left", label: "Slide Left" },
  { value: "slide-right", label: "Slide Right" },
  { value: "scale-up", label: "Scale Up" },
  { value: "scale-down", label: "Scale Down" },
  { value: "blur-in", label: "Blur In" },
  { value: "rotate-in", label: "Rotate In" },
  { value: "bounce-in", label: "Bounce In" },
  // GSAP animations
  { value: "gsap-text-reveal", label: "\u2726 Text Reveal" },
  { value: "gsap-counter", label: "\u2726 Counter" },
  { value: "gsap-scroll-pin", label: "\u2726 Scroll Pin" },
  { value: "gsap-parallax-deep", label: "\u2726 Deep Parallax" },
  { value: "gsap-stagger-grid", label: "\u2726 Grid Stagger" },
] as const

// ---- Hover Presets ----

const HOVER_PRESETS = [
  { value: "none", label: "None", apply: {} },
  { value: "lift", label: "Lift", apply: { hoverY: -4, hoverScale: 1.02, hoverShadow: "0px 8px 24px 0px rgba(0,0,0,0.12)" } },
  { value: "grow", label: "Grow", apply: { hoverScale: 1.05 } },
  { value: "shrink", label: "Shrink", apply: { hoverScale: 0.95 } },
  { value: "glow", label: "Glow", apply: { hoverShadow: "0px 0px 20px 4px rgba(59,130,246,0.3)" } },
  { value: "dim", label: "Dim", apply: { hoverOpacity: 0.7 } },
  { value: "tilt", label: "Tilt", apply: { hoverRotate: 3, hoverScale: 1.02 } },
] as const

export function AnimationSection({ props, onPropChange }: AnimationSectionProps) {
  const [activeTab, setActiveTab] = useState<InteractionTab>("appear")

  const animation = (props.animation as string) || "none"
  const hasAppear = animation !== "none"
  const hasHover = !!(
    props.hoverScale || props.hoverRotate || props.hoverOpacity !== undefined ||
    props.hoverY || props.hoverX || props.hoverShadow || props.hoverBackground ||
    props.hoverColor || props.hoverBorderColor
  )
  const hasTap = !!(props.tapScale || props.tapRotate || props.tapOpacity !== undefined)
  const hasScroll = !!(
    props.scrollParallax || props.scrollRotate || props.scrollScale ||
    props.scrollOpacity !== undefined || props.scrollSticky
  )

  return (
    <CollapsibleSection title="Interactions" icon={Play} defaultOpen={false}>
      {/* Tab bar */}
      <div className="flex items-center gap-0.5 bg-muted/40 rounded-md p-0.5 mb-2 min-w-0 overflow-hidden">
        {([
          { key: "appear" as const, icon: Sparkles, label: "Appear", active: hasAppear },
          { key: "hover" as const, icon: Hand, label: "Hover", active: hasHover },
          { key: "tap" as const, icon: MousePointerClick, label: "Tap", active: hasTap },
          { key: "scroll" as const, icon: ArrowDownFromLine, label: "Scroll", active: hasScroll },
        ]).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              "flex-1 min-w-0 flex items-center justify-center gap-1 py-1 rounded text-[10px] font-medium transition-colors relative",
              activeTab === tab.key
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <tab.icon className="h-3 w-3 shrink-0" />
            <span className="truncate">{tab.label}</span>
            {/* Active dot indicator */}
            {tab.active && (
              <div className="absolute top-0.5 right-0.5 size-1.5 rounded-full bg-blue-500" />
            )}
          </button>
        ))}
      </div>

      {/* Appear tab */}
      {activeTab === "appear" && (
        <AppearTab props={props} onPropChange={onPropChange} />
      )}

      {/* Hover tab */}
      {activeTab === "hover" && (
        <HoverTab props={props} onPropChange={onPropChange} />
      )}

      {/* Tap tab */}
      {activeTab === "tap" && (
        <TapTab props={props} onPropChange={onPropChange} />
      )}

      {/* Scroll tab */}
      {activeTab === "scroll" && (
        <ScrollTab props={props} onPropChange={onPropChange} />
      )}
    </CollapsibleSection>
  )
}

// ─── Appear Tab ──────────────────────────────────────────────────────

function AppearTab({ props, onPropChange }: AnimationSectionProps) {
  const animation = (props.animation as string) || "none"
  const duration = (props.animationDuration as string) || "0.6s"
  const delay = (props.animationDelay as string) || "0s"
  const easing = (props.animationEasing as string) || "ease-out"

  return (
    <div className="space-y-1">
      {/* Animation type selector */}
      <StyleRow label="Type">
        <select
          value={animation}
          onChange={(e) => onPropChange("animation", e.target.value)}
          className="h-6 w-full rounded-md border border-border/50 bg-muted/50 px-1.5 text-[10px] focus:outline-none focus:ring-1 focus:ring-ring/30"
        >
          {APPEAR_PRESETS.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
      </StyleRow>

      {animation !== "none" && (
        <>
          {/* Duration slider */}
          <StyleRow label="Duration">
            <SliderInput
              value={parseFloat(duration) || 0.6}
              min={0.1}
              max={3}
              step={0.1}
              suffix="s"
              onChange={(v) => onPropChange("animationDuration", `${v}s`)}
            />
          </StyleRow>

          {/* Delay slider */}
          <StyleRow label="Delay">
            <SliderInput
              value={parseFloat(delay) || 0}
              min={0}
              max={2}
              step={0.05}
              suffix="s"
              onChange={(v) => onPropChange("animationDelay", `${v}s`)}
            />
          </StyleRow>

          {/* Easing */}
          <StyleRow label="Easing">
            <SegmentedControl
              value={easing}
              onChange={(v) => onPropChange("animationEasing", v)}
              options={[
                { value: "ease-out", label: "Out" },
                { value: "ease-in-out", label: "InOut" },
                { value: "ease-in", label: "In" },
                { value: "spring", label: "Spring" },
                { value: "linear", label: "Lin" },
              ]}
            />
          </StyleRow>

          {/* Stagger */}
          <StyleRow label="Stagger">
            <SliderInput
              value={parseFloat((props.animationStagger as string) || "0") || 0}
              min={0}
              max={0.5}
              step={0.02}
              suffix="s"
              onChange={(v) => onPropChange("animationStagger", v > 0 ? `${v}s` : "")}
            />
          </StyleRow>

          {/* GSAP-specific controls */}
          {animation.startsWith("gsap-") && (
            <div className="pt-1 mt-1 border-t border-border/20 space-y-1">
              <div className="flex items-center gap-1 mb-1">
                <span className="text-[9px] font-medium text-emerald-500 uppercase tracking-wider">GSAP</span>
              </div>

              {/* Scrub toggle (for scroll-pin and parallax-deep) */}
              {(animation === "gsap-scroll-pin" || animation === "gsap-parallax-deep") && (
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">Scrub</span>
                  <button
                    type="button"
                    onClick={() => onPropChange("gsapScrub", !props.gsapScrub)}
                    className={cn(
                      "h-4 w-7 rounded-full transition-colors relative",
                      props.gsapScrub ? "bg-emerald-500" : "bg-muted"
                    )}
                  >
                    <div className={cn(
                      "absolute top-0.5 h-3 w-3 rounded-full bg-white shadow-sm transition-transform",
                      props.gsapScrub ? "translate-x-3.5" : "translate-x-0.5"
                    )} />
                  </button>
                </div>
              )}

              {/* Pin Duration (for scroll-pin) */}
              {animation === "gsap-scroll-pin" && (
                <StyleRow label="Pin">
                  <CompactInput
                    value={(props.gsapPinDuration as string) || "100vh"}
                    onChange={(e) => onPropChange("gsapPinDuration", e.target.value)}
                    placeholder="100vh"
                  />
                </StyleRow>
              )}

              {/* Counter controls */}
              {animation === "gsap-counter" && (
                <>
                  <StyleRow label="From">
                    <SliderInput
                      value={(props.gsapCounterFrom as number) ?? 0}
                      min={0}
                      max={10000}
                      step={1}
                      onChange={(v) => onPropChange("gsapCounterFrom", v)}
                    />
                  </StyleRow>
                  <StyleRow label="To">
                    <SliderInput
                      value={(props.gsapCounterTo as number) ?? 100}
                      min={0}
                      max={10000}
                      step={1}
                      onChange={(v) => onPropChange("gsapCounterTo", v)}
                    />
                  </StyleRow>
                  <StyleRow label="Suffix">
                    <CompactInput
                      value={(props.gsapCounterSuffix as string) || ""}
                      onChange={(e) => onPropChange("gsapCounterSuffix", e.target.value)}
                      placeholder="+, %, k"
                    />
                  </StyleRow>
                </>
              )}

              {/* Text split mode (for text-reveal) */}
              {animation === "gsap-text-reveal" && (
                <StyleRow label="Split">
                  <SegmentedControl
                    value={(props.gsapTextSplit as string) || "chars"}
                    onChange={(v) => onPropChange("gsapTextSplit", v)}
                    options={[
                      { value: "chars", label: "Chars" },
                      { value: "words", label: "Words" },
                      { value: "lines", label: "Lines" },
                    ]}
                  />
                </StyleRow>
              )}

              {/* Stagger pattern (for stagger-grid) */}
              {animation === "gsap-stagger-grid" && (
                <StyleRow label="Pattern">
                  <SegmentedControl
                    value={(props.gsapStaggerPattern as string) || "linear"}
                    onChange={(v) => onPropChange("gsapStaggerPattern", v)}
                    options={[
                      { value: "linear", label: "Lin" },
                      { value: "center", label: "Center" },
                      { value: "edges", label: "Edge" },
                      { value: "random", label: "Rand" },
                    ]}
                  />
                </StyleRow>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}

// ─── Hover Tab ──────────────────────────────────────────────────────

function HoverTab({ props, onPropChange }: AnimationSectionProps) {
  const hoverScale = (props.hoverScale as number) || 0
  const hoverRotate = (props.hoverRotate as number) || 0
  const hoverOpacity = props.hoverOpacity as number | undefined
  const hoverY = (props.hoverY as number) || 0
  const hoverX = (props.hoverX as number) || 0
  const hoverShadow = (props.hoverShadow as string) || ""
  const hoverBackground = (props.hoverBackground as string) || ""
  const hoverColor = (props.hoverColor as string) || ""
  const hoverBorderColor = (props.hoverBorderColor as string) || ""
  const hoverTransition = (props.hoverTransition as string) || "0.3s"

  const hasAnyHover = hoverScale || hoverRotate || hoverOpacity !== undefined || hoverY || hoverX || hoverShadow || hoverBackground || hoverColor || hoverBorderColor

  const applyPreset = (preset: typeof HOVER_PRESETS[number]) => {
    // Clear all hover props first
    onPropChange("hoverScale", undefined)
    onPropChange("hoverRotate", undefined)
    onPropChange("hoverOpacity", undefined)
    onPropChange("hoverY", undefined)
    onPropChange("hoverX", undefined)
    onPropChange("hoverShadow", undefined)
    onPropChange("hoverBackground", undefined)
    onPropChange("hoverColor", undefined)
    onPropChange("hoverBorderColor", undefined)

    // Apply preset values
    if (preset.value !== "none") {
      const apply = preset.apply as Record<string, unknown>
      for (const [k, v] of Object.entries(apply)) {
        onPropChange(k, v)
      }
    }
  }

  return (
    <div className="space-y-1">
      {/* Quick presets */}
      <div className="py-1">
        <span className="text-[10px] text-muted-foreground mb-1 block">Presets</span>
        <div className="flex flex-wrap gap-1">
          {HOVER_PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              onClick={() => applyPreset(preset)}
              className={cn(
                "px-2 py-1 rounded-md text-[10px] font-medium transition-colors",
                "bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Transform controls */}
      <StyleRow label="Scale">
        <SliderInput
          value={hoverScale || 1}
          min={0.5}
          max={1.5}
          step={0.01}
          suffix="×"
          onChange={(v) => onPropChange("hoverScale", v === 1 ? undefined : v)}
        />
      </StyleRow>

      <StyleRow label="Move Y">
        <SliderInput
          value={hoverY}
          min={-30}
          max={30}
          step={1}
          suffix="px"
          onChange={(v) => onPropChange("hoverY", v === 0 ? undefined : v)}
        />
      </StyleRow>

      <StyleRow label="Move X">
        <SliderInput
          value={hoverX}
          min={-30}
          max={30}
          step={1}
          suffix="px"
          onChange={(v) => onPropChange("hoverX", v === 0 ? undefined : v)}
        />
      </StyleRow>

      <StyleRow label="Rotate">
        <SliderInput
          value={hoverRotate}
          min={-15}
          max={15}
          step={1}
          suffix="°"
          onChange={(v) => onPropChange("hoverRotate", v === 0 ? undefined : v)}
        />
      </StyleRow>

      <StyleRow label="Opacity">
        <SliderInput
          value={hoverOpacity !== undefined ? Math.round(hoverOpacity * 100) : 100}
          min={0}
          max={100}
          step={5}
          suffix="%"
          onChange={(v) => onPropChange("hoverOpacity", v === 100 ? undefined : v / 100)}
        />
      </StyleRow>

      {/* Color controls */}
      <div className="pt-1 border-t border-border/20 mt-1 space-y-1">
        <StyleRow label="Shadow">
          <CompactInput
            value={hoverShadow}
            onChange={(e) => onPropChange("hoverShadow", e.target.value || undefined)}
            placeholder="0 4px 12px rgba(0,0,0,.1)"
          />
        </StyleRow>

        {hoverBackground || hoverColor || hoverBorderColor ? (
          <>
            <StyleRow label="Bg Color">
              <ColorSwatch
                value={hoverBackground || "#ffffff"}
                onChange={(c) => onPropChange("hoverBackground", c)}
              />
              <CompactInput
                value={hoverBackground}
                onChange={(e) => onPropChange("hoverBackground", e.target.value || undefined)}
                placeholder="Color"
                className="flex-1"
              />
            </StyleRow>
            <StyleRow label="Text">
              <ColorSwatch
                value={hoverColor || "#000000"}
                onChange={(c) => onPropChange("hoverColor", c)}
              />
              <CompactInput
                value={hoverColor}
                onChange={(e) => onPropChange("hoverColor", e.target.value || undefined)}
                placeholder="Color"
                className="flex-1"
              />
            </StyleRow>
          </>
        ) : (
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-muted-foreground">Colors</span>
            <button
              type="button"
              onClick={() => onPropChange("hoverBackground", "#3b82f6")}
              className="text-[9px] text-muted-foreground hover:text-foreground transition-colors"
            >
              + Add color changes
            </button>
          </div>
        )}
      </div>

      {/* Transition speed */}
      {hasAnyHover && (
        <div className="pt-1 border-t border-border/20 mt-1">
          <StyleRow label="Speed">
            <SliderInput
              value={parseFloat(hoverTransition) || 0.3}
              min={0.05}
              max={1}
              step={0.05}
              suffix="s"
              onChange={(v) => onPropChange("hoverTransition", `${v}s`)}
            />
          </StyleRow>
        </div>
      )}
    </div>
  )
}

// ─── Tap Tab ────────────────────────────────────────────────────────

function TapTab({ props, onPropChange }: AnimationSectionProps) {
  const tapScale = (props.tapScale as number) || 0
  const tapRotate = (props.tapRotate as number) || 0
  const tapOpacity = props.tapOpacity as number | undefined

  const hasTap = tapScale || tapRotate || tapOpacity !== undefined

  return (
    <div className="space-y-1">
      {/* Quick enable */}
      {!hasTap && (
        <div className="flex flex-col items-center py-4 text-center">
          <MousePointerClick className="h-6 w-6 text-muted-foreground/40 mb-1.5" />
          <p className="text-[10px] text-muted-foreground mb-2">Add click/tap feedback</p>
          <button
            type="button"
            onClick={() => onPropChange("tapScale", 0.95)}
            className="px-3 py-1 rounded-md text-[10px] font-medium bg-foreground text-background hover:opacity-90 transition-opacity"
          >
            Enable Press Effect
          </button>
        </div>
      )}

      {hasTap && (
        <>
          <StyleRow label="Scale">
            <SliderInput
              value={tapScale || 1}
              min={0.8}
              max={1.2}
              step={0.01}
              suffix="×"
              onChange={(v) => onPropChange("tapScale", v === 1 ? undefined : v)}
            />
          </StyleRow>

          <StyleRow label="Rotate">
            <SliderInput
              value={tapRotate}
              min={-10}
              max={10}
              step={1}
              suffix="°"
              onChange={(v) => onPropChange("tapRotate", v === 0 ? undefined : v)}
            />
          </StyleRow>

          <StyleRow label="Opacity">
            <SliderInput
              value={tapOpacity !== undefined ? Math.round(tapOpacity * 100) : 100}
              min={0}
              max={100}
              step={5}
              suffix="%"
              onChange={(v) => onPropChange("tapOpacity", v === 100 ? undefined : v / 100)}
            />
          </StyleRow>

          {/* Remove tap */}
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => {
                onPropChange("tapScale", undefined)
                onPropChange("tapRotate", undefined)
                onPropChange("tapOpacity", undefined)
              }}
              className="text-[9px] text-red-400 hover:text-red-500 transition-colors"
            >
              Remove tap effect
            </button>
          </div>
        </>
      )}
    </div>
  )
}

// ─── Scroll Tab ─────────────────────────────────────────────────────

function ScrollTab({ props, onPropChange }: AnimationSectionProps) {
  const parallax = (props.scrollParallax as number) || 0
  const scrollRotate = (props.scrollRotate as number) || 0
  const scrollScale = (props.scrollScale as number) || 0
  const scrollOpacity = props.scrollOpacity as number | undefined
  const sticky = !!(props.scrollSticky)
  const stickyOffset = (props.scrollStickyOffset as string) || "0px"

  const hasScroll = parallax || scrollRotate || scrollScale || scrollOpacity !== undefined

  return (
    <div className="space-y-1">
      {/* Parallax */}
      <StyleRow label="Parallax">
        <SliderInput
          value={parallax}
          min={-50}
          max={50}
          step={5}
          suffix="%"
          onChange={(v) => onPropChange("scrollParallax", v === 0 ? undefined : v)}
        />
      </StyleRow>

      {/* Scroll Rotate */}
      <StyleRow label="Rotate">
        <SliderInput
          value={scrollRotate}
          min={-30}
          max={30}
          step={1}
          suffix="°"
          onChange={(v) => onPropChange("scrollRotate", v === 0 ? undefined : v)}
        />
      </StyleRow>

      {/* Scroll Scale */}
      <StyleRow label="Scale">
        <SliderInput
          value={scrollScale || 1}
          min={0.5}
          max={1.5}
          step={0.05}
          suffix="×"
          onChange={(v) => onPropChange("scrollScale", v === 1 ? undefined : v)}
        />
      </StyleRow>

      {/* Scroll Opacity */}
      <StyleRow label="Opacity">
        <SliderInput
          value={scrollOpacity !== undefined ? Math.round(scrollOpacity * 100) : 100}
          min={0}
          max={100}
          step={5}
          suffix="%"
          onChange={(v) => onPropChange("scrollOpacity", v === 100 ? undefined : v / 100)}
        />
      </StyleRow>

      {/* Sticky */}
      <div className="pt-1 border-t border-border/20 mt-1 space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-muted-foreground">Sticky</span>
          <button
            type="button"
            onClick={() => onPropChange("scrollSticky", !sticky)}
            className={cn(
              "h-4 w-7 rounded-full transition-colors relative",
              sticky ? "bg-blue-500" : "bg-muted"
            )}
          >
            <div
              className={cn(
                "absolute top-0.5 h-3 w-3 rounded-full bg-white shadow-sm transition-transform",
                sticky ? "translate-x-3.5" : "translate-x-0.5"
              )}
            />
          </button>
        </div>

        {sticky && (
          <StyleRow label="Offset">
            <CompactInput
              value={stickyOffset}
              onChange={(e) => onPropChange("scrollStickyOffset", e.target.value)}
              placeholder="0px"
              suffix="px"
            />
          </StyleRow>
        )}
      </div>

      {/* Clear all scroll effects */}
      {(hasScroll || sticky) && (
        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={() => {
              onPropChange("scrollParallax", undefined)
              onPropChange("scrollRotate", undefined)
              onPropChange("scrollScale", undefined)
              onPropChange("scrollOpacity", undefined)
              onPropChange("scrollSticky", undefined)
              onPropChange("scrollStickyOffset", undefined)
            }}
            className="text-[9px] text-red-400 hover:text-red-500 transition-colors"
          >
            Remove scroll effects
          </button>
        </div>
      )}
    </div>
  )
}
