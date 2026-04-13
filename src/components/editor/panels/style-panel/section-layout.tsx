"use client"

import { CollapsibleSection, SegmentedControl, CompactInput, StyleRow, SliderInput, AlignmentGrid, ResponsiveStyleRow, type ResponsiveSectionProps } from "./shared"
import { ArrowRight, ArrowDown, ArrowLeft, ArrowUp, LayoutGrid } from "lucide-react"
import { cn } from "@/lib/utils"
import { GridVisualEditor } from "./grid-visual-editor"
import type { NodeType } from "@/types/editor-nodes"

interface LayoutSectionProps extends ResponsiveSectionProps {
  styles: Record<string, unknown>
  onStyleChange: (key: string, value: unknown) => void
  onBlur?: () => void
  defaultOpen?: boolean
  /** The type of the selected node — used to show the grid visual editor for grid elements */
  nodeType?: NodeType
}

export function LayoutSection({ styles, onStyleChange, onBlur, defaultOpen = true, isResponsive, hasOverride, resetOverride, overrideDotVariant, nodeType }: LayoutSectionProps) {
  const display = (styles.display as string) || "flex"
  const isFlex = display === "flex" || !styles.display
  const isGrid = display === "grid"
  const justifyContent = (styles.justifyContent as string) || "flex-start"
  const alignItems = (styles.alignItems as string) || "stretch"

  // Parse gap to number
  const gapStr = (styles.gap as string) || "0"
  const gapNum = parseFloat(gapStr) || 0

  // Check if justify value is representable in 3x3 grid
  const isSimpleJustify = ["flex-start", "center", "flex-end"].includes(justifyContent)
  const isSimpleAlign = ["flex-start", "center", "flex-end"].includes(alignItems)
  const canUseGrid = isSimpleJustify && isSimpleAlign

  // Helper for override props on a specific style key
  const o = (key: string) =>
    isResponsive
      ? { overridden: hasOverride?.(key) ?? false, onReset: () => resetOverride?.(key), variant: overrideDotVariant }
      : {}

  return (
    <CollapsibleSection title="Layout" icon={LayoutGrid} defaultOpen={defaultOpen}>
      <ResponsiveStyleRow label="Display" {...o("display")}>
        <SegmentedControl
          value={display}
          onChange={(v) => onStyleChange("display", v)}
          options={[
            { value: "flex", label: "Flex" },
            { value: "grid", label: "Grid" },
            { value: "block", label: "Block" },
            { value: "none", label: "None" },
          ]}
        />
      </ResponsiveStyleRow>

      {isFlex && (
        <>
          <ResponsiveStyleRow label="Direction" {...o("flexDirection")}>
            <SegmentedControl
              value={(styles.flexDirection as string) || "column"}
              onChange={(v) => onStyleChange("flexDirection", v)}
              options={[
                { value: "row", label: "", icon: ArrowRight },
                { value: "column", label: "", icon: ArrowDown },
                { value: "row-reverse", label: "", icon: ArrowLeft },
                { value: "column-reverse", label: "", icon: ArrowUp },
              ]}
            />
          </ResponsiveStyleRow>

          {canUseGrid ? (
            <StyleRow label="Align">
              <AlignmentGrid
                justify={justifyContent}
                align={alignItems}
                onChange={(j, a) => {
                  onStyleChange("justifyContent", j)
                  onStyleChange("alignItems", a)
                }}
              />
            </StyleRow>
          ) : (
            <>
              <ResponsiveStyleRow label="Align" {...o("alignItems")}>
                <SegmentedControl
                  value={alignItems}
                  onChange={(v) => onStyleChange("alignItems", v)}
                  options={[
                    { value: "flex-start", label: "Start" },
                    { value: "center", label: "Center" },
                    { value: "flex-end", label: "End" },
                    { value: "stretch", label: "Stretch" },
                    { value: "baseline", label: "Base" },
                  ]}
                />
              </ResponsiveStyleRow>
              <ResponsiveStyleRow label="Justify" {...o("justifyContent")}>
                <SegmentedControl
                  value={justifyContent}
                  onChange={(v) => onStyleChange("justifyContent", v)}
                  options={[
                    { value: "flex-start", label: "Start" },
                    { value: "center", label: "Center" },
                    { value: "flex-end", label: "End" },
                    { value: "space-between", label: "Between" },
                    { value: "space-around", label: "Around" },
                  ]}
                />
              </ResponsiveStyleRow>
            </>
          )}

          <ResponsiveStyleRow label="Wrap" {...o("flexWrap")}>
            <SegmentedControl
              value={(styles.flexWrap as string) || "nowrap"}
              onChange={(v) => onStyleChange("flexWrap", v)}
              options={[
                { value: "nowrap", label: "No" },
                { value: "wrap", label: "Wrap" },
              ]}
            />
          </ResponsiveStyleRow>
        </>
      )}

      {isGrid && (
        <div className="py-1">
          <GridVisualEditor
            gridTemplateColumns={(styles.gridTemplateColumns as string) || "repeat(3, 1fr)"}
            gridTemplateRows={(styles.gridTemplateRows as string) || ""}
            gap={(styles.gap as string) || "24px"}
            onStyleChange={onStyleChange}
          />
        </div>
      )}

      <ResponsiveStyleRow label="Gap" {...o("gap")}>
        <SliderInput
          value={gapNum}
          min={0}
          max={120}
          step={1}
          suffix="px"
          onChange={(v) => onStyleChange("gap", `${v}px`)}
          onCommit={onBlur}
        />
      </ResponsiveStyleRow>

      {/* Overflow */}
      <ResponsiveStyleRow label="Overflow" {...o("overflow")}>
        <SegmentedControl
          value={(styles.overflow as string) || "visible"}
          onChange={(v) => onStyleChange("overflow", v)}
          options={[
            { value: "visible", label: "Show" },
            { value: "hidden", label: "Hide" },
            { value: "auto", label: "Scroll" },
          ]}
        />
      </ResponsiveStyleRow>
    </CollapsibleSection>
  )
}
