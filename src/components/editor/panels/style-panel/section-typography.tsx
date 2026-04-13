"use client"

import { CollapsibleSection, CompactInput, ColorSwatch, SegmentedControl, StyleRow, SliderInput, ResponsiveStyleRow, OverrideDot, type ThemeColor, type ResponsiveSectionProps } from "./shared"
import { FontPicker } from "@/components/editor/font-picker"
import { AlignLeft, AlignCenter, AlignRight, AlignJustify, Type } from "lucide-react"
import { TokenColorPicker } from "./token-color-picker"

interface TypographySectionProps extends ResponsiveSectionProps {
  styles: Record<string, unknown>
  onStyleChange: (key: string, value: unknown) => void
  onBlur: () => void
  defaultOpen?: boolean
  themeColors?: ThemeColor[]
}

export function TypographySection({ styles, onStyleChange, onBlur, defaultOpen = false, themeColors, isResponsive, hasOverride, resetOverride, overrideDotVariant }: TypographySectionProps) {
  // Parse font size to number (strip "px")
  const fontSizeStr = (styles.fontSize as string) || "16px"
  const fontSizeNum = parseFloat(fontSizeStr) || 16

  // Parse line height (can be unitless like "1.5" or with px)
  const lineHeightStr = (styles.lineHeight as string) || "1.5"
  const lineHeightNum = parseFloat(lineHeightStr) || 1.5
  const lineHeightIsUnitless = !lineHeightStr.includes("px")

  // Parse letter spacing (can be "0", "-0.02em", "2px")
  const letterSpacingStr = (styles.letterSpacing as string) || "0"
  const letterSpacingNum = parseFloat(letterSpacingStr) || 0

  return (
    <CollapsibleSection title="Typography" icon={Type} defaultOpen={defaultOpen}>
      <ResponsiveStyleRow label="Font" overridden={isResponsive ? hasOverride?.("fontFamily") : false} onReset={() => resetOverride?.("fontFamily")} variant={overrideDotVariant}>
        <FontPicker
          value={((styles.fontFamily as string) || "Inter").replace(/['"]/g, "").split(",")[0].trim()}
          onChange={(family) => onStyleChange("fontFamily", `'${family}', sans-serif`)}
        />
      </ResponsiveStyleRow>

      {/* Font Size -- Slider */}
      <ResponsiveStyleRow label="Size" overridden={isResponsive ? hasOverride?.("fontSize") : false} onReset={() => resetOverride?.("fontSize")} variant={overrideDotVariant}>
        <SliderInput
          value={fontSizeNum}
          min={8}
          max={120}
          step={1}
          suffix="px"
          onChange={(v) => onStyleChange("fontSize", `${v}px`)}
          onCommit={onBlur}
        />
      </ResponsiveStyleRow>

      <div className="py-0.5">
        <label className="text-[9px] text-muted-foreground mb-0.5 flex items-center gap-1">
          {isResponsive && <OverrideDot overridden={hasOverride?.("fontWeight") ?? false} onReset={() => resetOverride?.("fontWeight")} variant={overrideDotVariant} />}
          Weight
        </label>
        <SegmentedControl
          value={(styles.fontWeight as string) || "400"}
          onChange={(v) => onStyleChange("fontWeight", v)}
          options={[
            { value: "300", label: "Lt" },
            { value: "400", label: "Rg" },
            { value: "500", label: "Md" },
            { value: "600", label: "Sb" },
            { value: "700", label: "Bd" },
          ]}
        />
      </div>

      {/* Line Height -- Slider */}
      <ResponsiveStyleRow label="Line H." overridden={isResponsive ? hasOverride?.("lineHeight") : false} onReset={() => resetOverride?.("lineHeight")} variant={overrideDotVariant}>
        <SliderInput
          value={lineHeightNum}
          min={0.5}
          max={3}
          step={0.05}
          onChange={(v) => onStyleChange("lineHeight", lineHeightIsUnitless ? String(v) : `${v}px`)}
          onCommit={onBlur}
        />
      </ResponsiveStyleRow>

      {/* Letter Spacing -- Slider */}
      <ResponsiveStyleRow label="Spacing" overridden={isResponsive ? hasOverride?.("letterSpacing") : false} onReset={() => resetOverride?.("letterSpacing")} variant={overrideDotVariant}>
        <SliderInput
          value={letterSpacingNum}
          min={-2}
          max={10}
          step={0.5}
          suffix="px"
          onChange={(v) => onStyleChange("letterSpacing", `${v}px`)}
          onCommit={onBlur}
        />
      </ResponsiveStyleRow>

      <ResponsiveStyleRow label="Align" overridden={isResponsive ? hasOverride?.("textAlign") : false} onReset={() => resetOverride?.("textAlign")} variant={overrideDotVariant}>
        <SegmentedControl
          value={(styles.textAlign as string) || "left"}
          onChange={(v) => onStyleChange("textAlign", v)}
          options={[
            { value: "left", label: "", icon: AlignLeft },
            { value: "center", label: "", icon: AlignCenter },
            { value: "right", label: "", icon: AlignRight },
            { value: "justify", label: "", icon: AlignJustify },
          ]}
        />
      </ResponsiveStyleRow>
      <ResponsiveStyleRow label="Transform" overridden={isResponsive ? hasOverride?.("textTransform") : false} onReset={() => resetOverride?.("textTransform")} variant={overrideDotVariant}>
        <SegmentedControl
          value={(styles.textTransform as string) || "none"}
          onChange={(v) => onStyleChange("textTransform", v)}
          options={[
            { value: "none", label: "Aa" },
            { value: "uppercase", label: "AA" },
            { value: "lowercase", label: "aa" },
            { value: "capitalize", label: "Az" },
          ]}
        />
      </ResponsiveStyleRow>
      <ResponsiveStyleRow label="Color" overridden={isResponsive ? hasOverride?.("color") : false} onReset={() => resetOverride?.("color")} variant={overrideDotVariant}>
        <div className="flex items-center gap-1.5">
          <ColorSwatch
            value={(styles.color as string) || ""}
            onChange={(v) => onStyleChange("color", v)}
            onBlur={onBlur}
            themeColors={themeColors}
          />
          <CompactInput
            value={(styles.color as string) || ""}
            onChange={(e) => onStyleChange("color", e.target.value)}
            onBlur={onBlur}
            placeholder="inherit"
            className="flex-1"
          />
          <TokenColorPicker
            currentValue={(styles.color as string) || ""}
            onSelect={(v) => onStyleChange("color", v)}
          />
        </div>
      </ResponsiveStyleRow>
    </CollapsibleSection>
  )
}
