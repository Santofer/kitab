"use client"

import { useMemo, useState, useCallback } from "react"
import { useEditorStore } from "@/stores/editor-store"
import { ELEMENT_REGISTRY } from "@/lib/element-registry"
import type { NodeStyles, NodeProps } from "@/types/editor-nodes"
import type { ThemeColor } from "./shared"
import { getColorVariants } from "@/lib/color-utils"
import { cn } from "@/lib/utils"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Trash2, Copy, Eye, EyeOff } from "lucide-react"

import { ElementPropsEditor } from "./element-props"
import { LayoutSection } from "./section-layout"
import { SizeSection } from "./section-size"
import { SpacingSection } from "./section-spacing"
import { TypographySection } from "./section-typography"
import { FillSection } from "./section-fill"
import { BorderSection } from "./section-border"
import { EffectsSection, TransformSection, ClipPathSection, TextureOverlaySection, BorderGradientSection } from "./section-effects"
import { PositionSection } from "./section-position"
import { AnimationSection } from "./section-animation"
import { InteractionsPanel } from "../interactions-panel"
import { SectionTextEffects } from "./section-text-effects"
import { SectionVisibility } from "./section-visibility"
import { DataBindingSection } from "../data-binding-panel"
import { ResponsiveIndicator } from "./responsive-indicator"
import { LayerStylePicker } from "./layer-style-picker"
import { useResponsiveStyle } from "@/hooks/use-responsive-style"

export function StylePanel() {
  const [activeTab, setActiveTab] = useState<"design" | "settings" | "animations">("design")
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId)
  const node = useEditorStore((s) =>
    s.selectedNodeId ? s.nodes[s.selectedNodeId] : undefined
  )
  const updateNodeProps = useEditorStore((s) => s.updateNodeProps)
  const removeNode = useEditorStore((s) => s.removeNode)
  const duplicateNode = useEditorStore((s) => s.duplicateNode)
  const setNodeHidden = useEditorStore((s) => s.setNodeHidden)
  const pushHistory = useEditorStore((s) => s.pushHistory)

  // Responsive style hook
  const responsive = useResponsiveStyle(selectedNodeId ?? null)

  // Theme colors from globalStyles
  const globalStyles = useEditorStore((s) => s.globalStyles)
  const themeColors = useMemo<ThemeColor[]>(() => {
    const colors: ThemeColor[] = []
    const gc = globalStyles?.colors
    if (!gc) return colors
    if (gc.primary) colors.push({ label: "Primary", value: gc.primary, cssVar: "var(--primary)", variants: getColorVariants("primary", gc.primary) })
    if (gc.secondary) colors.push({ label: "Secondary", value: gc.secondary, cssVar: "var(--secondary)", variants: getColorVariants("secondary", gc.secondary) })
    if (gc.accent) colors.push({ label: "Accent", value: gc.accent, cssVar: "var(--accent)", variants: getColorVariants("accent", gc.accent) })
    if (gc.base) colors.push({ label: "Base", value: gc.base, cssVar: "var(--base)", variants: getColorVariants("base", gc.base) })
    if (gc.neutral) colors.push({ label: "Neutral", value: gc.neutral, cssVar: "var(--neutral)", variants: getColorVariants("neutral", gc.neutral) })
    if (gc.background) colors.push({ label: "Background", value: gc.background, cssVar: "var(--background)" })
    if (gc.foreground) colors.push({ label: "Foreground", value: gc.foreground, cssVar: "var(--foreground)" })
    if (gc.muted) colors.push({ label: "Muted", value: gc.muted, cssVar: "var(--muted)" })
    return colors
  }, [globalStyles?.colors])

  if (!node || !selectedNodeId) return null

  const meta = ELEMENT_REGISTRY[node.type]
  const Icon = meta?.icon

  // ---- Breakpoint-aware style read/write using the hook ----

  const onStyleChange = (key: string, value: unknown) => {
    responsive.setStyle(key, value)
  }

  const onStyleChangeWithHistory = (key: string, value: unknown) => {
    responsive.setStyleWithHistory(key, value)
  }

  const onBlur = () => {
    pushHistory()
  }

  const updateProp = (key: string, value: unknown) => {
    updateNodeProps(selectedNodeId, { [key]: value } as Partial<NodeProps>)
  }

  const effectiveStyles = responsive.effectiveStyles

  // Determine which sections should default to open based on element type
  const isTextElement = node.type === "heading" || node.type === "text" || node.type === "button"
  const isContainer = !!meta?.isContainer

  // Override dot variant based on breakpoint width
  const overrideDotVariant: "amber" | "rose" = responsive.breakpointWidth >= 600 ? "amber" : "rose"

  // Build responsive props to pass to each section
  const responsiveProps = {
    isResponsive: responsive.isResponsive,
    hasOverride: responsive.hasOverride,
    resetOverride: responsive.resetOverride,
    overrideDotVariant,
  }

  return (
    <ScrollArea className="h-full">
      {/* ---- Tab Switcher ---- */}
      <div className="px-4 pt-3 pb-1">
        <div className="flex h-9 items-center rounded-lg border border-border/50 bg-muted/40 p-1">
          {(["design", "settings", "animations"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "flex-1 h-full rounded-md text-xs font-medium transition-colors capitalize",
                activeTab === tab
                  ? "bg-foreground/10 text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* ---- Element Header ---- */}
      <div className="p-4 pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {Icon && (
              <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center">
                <Icon className="h-5 w-5 text-primary" />
              </div>
            )}
            <div className="flex flex-col">
              <span className="text-sm font-semibold">{node.label || meta?.label || node.type}</span>
              <span className="text-xs text-muted-foreground capitalize">{node.type}</span>
            </div>
          </div>
          <div className="flex items-center gap-0.5">
            <button
              onClick={() => setNodeHidden(selectedNodeId, !node.hidden)}
              className="h-8 w-8 flex items-center justify-center rounded hover:bg-muted text-muted-foreground"
              title={node.hidden ? "Show" : "Hide"}
            >
              {node.hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
            <button
              onClick={() => duplicateNode(selectedNodeId)}
              className="h-8 w-8 flex items-center justify-center rounded hover:bg-muted text-muted-foreground"
              title="Duplicate"
            >
              <Copy className="h-4 w-4" />
            </button>
            <button
              onClick={() => removeNode(selectedNodeId)}
              className="h-8 w-8 flex items-center justify-center rounded hover:bg-red-500/10 hover:text-red-500 text-muted-foreground"
              title="Delete"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ---- Responsive Breakpoint Indicator ---- */}
      {responsive.isResponsive && (
        <ResponsiveIndicator
          breakpointLabel={responsive.breakpointLabel}
          breakpointWidth={responsive.breakpointWidth}
          overrideCount={responsive.overrideCount}
          onResetAll={responsive.resetAllOverrides}
        />
      )}

      {/* ---- Layer Style Picker ---- */}
      <LayerStylePicker />

      {/* ---- Tab Content ---- */}
      <div className="px-2">
        {/* ---- Design Tab ---- */}
        {activeTab === "design" && (
          <div className="divide-y divide-border/20">
            {/* ---- Layout (containers only) ---- */}
            {isContainer && (
              <LayoutSection
                styles={effectiveStyles}
                onStyleChange={onStyleChangeWithHistory}
                defaultOpen={true}
                nodeType={node.type}
                {...responsiveProps}
              />
            )}

            {/* ---- Size ---- */}
            <SizeSection
              styles={effectiveStyles}
              onStyleChange={onStyleChange}
              {...responsiveProps}
            />

            {/* ---- Spacing ---- */}
            <SpacingSection
              styles={effectiveStyles}
              onStyleChange={onStyleChange}
              onBlur={onBlur}
              {...responsiveProps}
            />

            {/* ---- Typography ---- */}
            <TypographySection
              styles={effectiveStyles}
              onStyleChange={onStyleChangeWithHistory}
              onBlur={onBlur}
              defaultOpen={isTextElement}
              themeColors={themeColors}
              {...responsiveProps}
            />

            {/* ---- Text Effects (heading, text, button only) ---- */}
            {isTextElement && (
              <SectionTextEffects
                styles={effectiveStyles}
                onStyleChange={onStyleChange}
                onBlur={onBlur}
                {...responsiveProps}
              />
            )}

            {/* ---- Fill ---- */}
            <FillSection
              styles={effectiveStyles}
              onStyleChange={onStyleChange}
              onBlur={onBlur}
              themeColors={themeColors}
              node={node}
              onPropChange={updateProp}
              pushHistory={pushHistory}
              {...responsiveProps}
            />

            {/* ---- Border ---- */}
            <BorderSection
              styles={effectiveStyles}
              onStyleChange={onStyleChange}
              onBlur={onBlur}
              themeColors={themeColors}
              {...responsiveProps}
            />

            {/* ---- Effects ---- */}
            <EffectsSection
              styles={effectiveStyles}
              onStyleChange={onStyleChange}
              onBlur={onBlur}
              {...responsiveProps}
            />

            {/* ---- Transform ---- */}
            <TransformSection
              styles={effectiveStyles}
              onStyleChange={onStyleChange}
              onBlur={onBlur}
              {...responsiveProps}
            />

            {/* ---- Clip Path ---- */}
            <ClipPathSection
              styles={effectiveStyles}
              onStyleChange={onStyleChange}
              onBlur={onBlur}
              {...responsiveProps}
            />

            {/* ---- Gradient Border ---- */}
            <BorderGradientSection
              styles={effectiveStyles}
              onStyleChange={onStyleChange}
              onBlur={onBlur}
              {...responsiveProps}
            />

            {/* ---- Texture Overlay ---- */}
            <TextureOverlaySection
              styles={effectiveStyles}
              onStyleChange={onStyleChange}
              onBlur={onBlur}
              {...responsiveProps}
            />

            {/* ---- Position ---- */}
            <PositionSection
              styles={effectiveStyles}
              onStyleChange={onStyleChange}
              onBlur={onBlur}
              {...responsiveProps}
            />

            {/* ---- Visibility ---- */}
            <SectionVisibility
              nodeId={selectedNodeId}
              props={node.props}
              onPropChange={updateProp}
              pushHistory={pushHistory}
            />
          </div>
        )}

        {/* ---- Settings Tab ---- */}
        {activeTab === "settings" && (
          <div className="px-2 py-2">
            <ElementPropsEditor node={node} updateProp={updateProp} pushHistory={pushHistory} />
            <DataBindingSection />
          </div>
        )}

        {/* ---- Animations Tab ---- */}
        {activeTab === "animations" && (
          <div className="px-2 py-2 space-y-4">
            <AnimationSection
              props={node.props as Record<string, unknown>}
              onPropChange={(key, value) => {
                pushHistory()
                updateNodeProps(selectedNodeId, { [key]: value })
              }}
            />
            <InteractionsPanel />
          </div>
        )}
      </div>
    </ScrollArea>
  )
}
