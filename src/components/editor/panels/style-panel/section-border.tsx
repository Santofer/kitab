"use client"

import { useState } from "react"
import { CollapsibleSection, CompactInput, ColorSwatch, SegmentedControl, StyleRow, SliderInput, ResponsiveStyleRow, type ThemeColor, type ResponsiveSectionProps } from "./shared"
import { Maximize2, Square } from "lucide-react"
import { TokenColorPicker } from "./token-color-picker"

interface BorderSectionProps extends ResponsiveSectionProps {
  styles: Record<string, unknown>
  onStyleChange: (key: string, value: unknown) => void
  onBlur: () => void
  themeColors?: ThemeColor[]
}

export function BorderSection({ styles, onStyleChange, onBlur, themeColors, isResponsive, hasOverride, resetOverride, overrideDotVariant }: BorderSectionProps) {
  const [expandRadius, setExpandRadius] = useState(false)
  const [expandWidth, setExpandWidth] = useState(false)

  // Parse radius to number
  const radiusStr = (styles.borderRadius as string) || "0"
  const radiusNum = parseFloat(radiusStr) || 0

  // Parse width to number
  const widthStr = (styles.borderWidth as string) || "0"
  const widthNum = parseFloat(widthStr) || 0

  return (
    <CollapsibleSection title="Border" icon={Square} defaultOpen={false}>
      {/* Radius */}
      <div className="space-y-1">
        <div className="flex items-center gap-1">
          <ResponsiveStyleRow label="Radius" overridden={isResponsive ? hasOverride?.("borderRadius") : false} onReset={() => resetOverride?.("borderRadius")} variant={overrideDotVariant}>
            {expandRadius ? (
              <div className="grid grid-cols-4 gap-1">
                <CompactInput
                  value={(styles.borderTopLeftRadius as string) || ""}
                  onChange={(e) => onStyleChange("borderTopLeftRadius", e.target.value)}
                  onBlur={onBlur}
                  placeholder="TL"
                />
                <CompactInput
                  value={(styles.borderTopRightRadius as string) || ""}
                  onChange={(e) => onStyleChange("borderTopRightRadius", e.target.value)}
                  onBlur={onBlur}
                  placeholder="TR"
                />
                <CompactInput
                  value={(styles.borderBottomRightRadius as string) || ""}
                  onChange={(e) => onStyleChange("borderBottomRightRadius", e.target.value)}
                  onBlur={onBlur}
                  placeholder="BR"
                />
                <CompactInput
                  value={(styles.borderBottomLeftRadius as string) || ""}
                  onChange={(e) => onStyleChange("borderBottomLeftRadius", e.target.value)}
                  onBlur={onBlur}
                  placeholder="BL"
                />
              </div>
            ) : (
              <SliderInput
                value={radiusNum}
                min={0}
                max={60}
                step={1}
                suffix="px"
                onChange={(v) => onStyleChange("borderRadius", `${v}px`)}
                onCommit={onBlur}
              />
            )}
          </ResponsiveStyleRow>
          <button
            onClick={() => setExpandRadius(!expandRadius)}
            className="p-0.5 rounded hover:bg-muted text-muted-foreground shrink-0"
          >
            <Maximize2 className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Width */}
      <div className="flex items-center gap-1">
        <ResponsiveStyleRow label="Width" overridden={isResponsive ? hasOverride?.("borderWidth") : false} onReset={() => resetOverride?.("borderWidth")} variant={overrideDotVariant}>
          {expandWidth ? (
            <div className="grid grid-cols-4 gap-1">
              <CompactInput
                value={(styles.borderTopWidth as string) || ""}
                onChange={(e) => onStyleChange("borderTopWidth", e.target.value)}
                onBlur={onBlur}
                placeholder="T"
              />
              <CompactInput
                value={(styles.borderRightWidth as string) || ""}
                onChange={(e) => onStyleChange("borderRightWidth", e.target.value)}
                onBlur={onBlur}
                placeholder="R"
              />
              <CompactInput
                value={(styles.borderBottomWidth as string) || ""}
                onChange={(e) => onStyleChange("borderBottomWidth", e.target.value)}
                onBlur={onBlur}
                placeholder="B"
              />
              <CompactInput
                value={(styles.borderLeftWidth as string) || ""}
                onChange={(e) => onStyleChange("borderLeftWidth", e.target.value)}
                onBlur={onBlur}
                placeholder="L"
              />
            </div>
          ) : (
            <SliderInput
              value={widthNum}
              min={0}
              max={10}
              step={1}
              suffix="px"
              onChange={(v) => onStyleChange("borderWidth", `${v}px`)}
              onCommit={onBlur}
            />
          )}
        </ResponsiveStyleRow>
        <button
          onClick={() => setExpandWidth(!expandWidth)}
          className="p-0.5 rounded hover:bg-muted text-muted-foreground shrink-0"
        >
          <Maximize2 className="h-3 w-3" />
        </button>
      </div>

      <ResponsiveStyleRow label="Color" overridden={isResponsive ? hasOverride?.("borderColor") : false} onReset={() => resetOverride?.("borderColor")} variant={overrideDotVariant}>
        <div className="flex items-center gap-1.5">
          <ColorSwatch
            value={(styles.borderColor as string) || ""}
            onChange={(v) => onStyleChange("borderColor", v)}
            onBlur={onBlur}
            themeColors={themeColors}
          />
          <CompactInput
            value={(styles.borderColor as string) || ""}
            onChange={(e) => onStyleChange("borderColor", e.target.value)}
            onBlur={onBlur}
            placeholder="transparent"
            className="flex-1"
          />
          <TokenColorPicker
            currentValue={(styles.borderColor as string) || ""}
            onSelect={(v) => onStyleChange("borderColor", v)}
          />
        </div>
      </ResponsiveStyleRow>
      <ResponsiveStyleRow label="Style" overridden={isResponsive ? hasOverride?.("borderStyle") : false} onReset={() => resetOverride?.("borderStyle")} variant={overrideDotVariant}>
        <SegmentedControl
          value={(styles.borderStyle as string) || "none"}
          onChange={(v) => onStyleChange("borderStyle", v)}
          options={[
            { value: "none", label: "None" },
            { value: "solid", label: "Solid" },
            { value: "dashed", label: "Dash" },
            { value: "dotted", label: "Dot" },
          ]}
        />
      </ResponsiveStyleRow>
    </CollapsibleSection>
  )
}
