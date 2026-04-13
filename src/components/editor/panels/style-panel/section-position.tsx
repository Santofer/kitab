"use client"

import { CollapsibleSection, CompactInput, SegmentedControl, StyleRow, SliderInput, ResponsiveStyleRow, type ResponsiveSectionProps } from "./shared"
import { Move } from "lucide-react"
import { cn } from "@/lib/utils"

interface PositionSectionProps extends ResponsiveSectionProps {
  styles: Record<string, unknown>
  onStyleChange: (key: string, value: unknown) => void
  onBlur: () => void
}

export function PositionSection({ styles, onStyleChange, onBlur, isResponsive, hasOverride, resetOverride, overrideDotVariant }: PositionSectionProps) {
  const position = (styles.position as string) || "static"
  const showInsets = position !== "static"
  const isAbsolute = position === "absolute" || position === "fixed"

  // Detect which constraints are active (have a value)
  const hasTop = !!(styles.top as string)
  const hasRight = !!(styles.right as string)
  const hasBottom = !!(styles.bottom as string)
  const hasLeft = !!(styles.left as string)

  return (
    <CollapsibleSection title="Position" icon={Move} defaultOpen={false}>
      <ResponsiveStyleRow label="Position" overridden={isResponsive ? hasOverride?.("position") : false} onReset={() => resetOverride?.("position")} variant={overrideDotVariant}>
        <SegmentedControl
          value={position}
          onChange={(v) => onStyleChange("position", v)}
          options={[
            { value: "static", label: "Static" },
            { value: "relative", label: "Rel" },
            { value: "absolute", label: "Abs" },
            { value: "fixed", label: "Fix" },
            { value: "sticky", label: "Sticky" },
          ]}
        />
      </ResponsiveStyleRow>

      {/* Constraint diagram (for absolute/fixed) */}
      {isAbsolute && (
        <div className="flex justify-center py-2">
          <div className="relative w-[100px] h-[70px]">
            {/* Parent box */}
            <div className="absolute inset-0 border border-dashed border-muted-foreground/30 rounded-md" />

            {/* Child box */}
            <div className="absolute inset-[18px] border-2 border-foreground/20 rounded bg-foreground/5" />

            {/* Constraint toggles — clickable edges */}
            {/* Top */}
            <button
              type="button"
              onClick={() => onStyleChange("top", hasTop ? "" : "0px")}
              className={cn(
                "absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-1.5 rounded-full transition-colors",
                hasTop ? "bg-blue-500" : "bg-muted-foreground/20 hover:bg-muted-foreground/40"
              )}
              title={hasTop ? "Remove top constraint" : "Pin to top"}
            />
            {/* Bottom */}
            <button
              type="button"
              onClick={() => onStyleChange("bottom", hasBottom ? "" : "0px")}
              className={cn(
                "absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-5 h-1.5 rounded-full transition-colors",
                hasBottom ? "bg-blue-500" : "bg-muted-foreground/20 hover:bg-muted-foreground/40"
              )}
              title={hasBottom ? "Remove bottom constraint" : "Pin to bottom"}
            />
            {/* Left */}
            <button
              type="button"
              onClick={() => onStyleChange("left", hasLeft ? "" : "0px")}
              className={cn(
                "absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-1.5 rounded-full transition-colors",
                hasLeft ? "bg-blue-500" : "bg-muted-foreground/20 hover:bg-muted-foreground/40"
              )}
              title={hasLeft ? "Remove left constraint" : "Pin to left"}
            />
            {/* Right */}
            <button
              type="button"
              onClick={() => onStyleChange("right", hasRight ? "" : "0px")}
              className={cn(
                "absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 h-5 w-1.5 rounded-full transition-colors",
                hasRight ? "bg-blue-500" : "bg-muted-foreground/20 hover:bg-muted-foreground/40"
              )}
              title={hasRight ? "Remove right constraint" : "Pin to right"}
            />
          </div>
        </div>
      )}

      {showInsets && (
        <div className="grid grid-cols-2 gap-1.5">
          <CompactInput
            label="Top"
            value={(styles.top as string) || ""}
            onChange={(e) => onStyleChange("top", e.target.value)}
            onBlur={onBlur}
            placeholder="auto"
          />
          <CompactInput
            label="Right"
            value={(styles.right as string) || ""}
            onChange={(e) => onStyleChange("right", e.target.value)}
            onBlur={onBlur}
            placeholder="auto"
          />
          <CompactInput
            label="Bottom"
            value={(styles.bottom as string) || ""}
            onChange={(e) => onStyleChange("bottom", e.target.value)}
            onBlur={onBlur}
            placeholder="auto"
          />
          <CompactInput
            label="Left"
            value={(styles.left as string) || ""}
            onChange={(e) => onStyleChange("left", e.target.value)}
            onBlur={onBlur}
            placeholder="auto"
          />
        </div>
      )}

      <ResponsiveStyleRow label="Z-Index" overridden={isResponsive ? hasOverride?.("zIndex") : false} onReset={() => resetOverride?.("zIndex")} variant={overrideDotVariant}>
        <CompactInput
          value={styles.zIndex !== undefined ? String(styles.zIndex) : ""}
          onChange={(e) => onStyleChange("zIndex", e.target.value ? Number(e.target.value) : undefined)}
          onBlur={onBlur}
          placeholder="auto"
        />
      </ResponsiveStyleRow>
    </CollapsibleSection>
  )
}
