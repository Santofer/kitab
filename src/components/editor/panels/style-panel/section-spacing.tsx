"use client"

import { useState } from "react"
import { CollapsibleSection, type ResponsiveSectionProps } from "./shared"
import { Space } from "lucide-react"
import { cn } from "@/lib/utils"

interface SpacingSectionProps extends ResponsiveSectionProps {
  styles: Record<string, unknown>
  onStyleChange: (key: string, value: unknown) => void
  onBlur: () => void
}

export function SpacingSection({ styles, onStyleChange, onBlur, isResponsive, hasOverride, resetOverride, overrideDotVariant }: SpacingSectionProps) {
  return (
    <CollapsibleSection title="Spacing" icon={Space} defaultOpen={true}>
      <div className="relative select-none">
        {/* Margin box */}
        <div className="border border-dashed border-border rounded-md bg-muted/30 p-1">
          <div className="text-[9px] text-muted-foreground/60 uppercase tracking-wider text-center mb-0.5">Margin</div>
          <div className="flex items-center">
            <SpacingInput
              value={(styles.marginLeft as string) || ""}
              onChange={(v) => onStyleChange("marginLeft", v)}
              onBlur={onBlur}
              className="text-muted-foreground"
              overridden={isResponsive && hasOverride?.("marginLeft")}
              overrideVariant={overrideDotVariant}
            />
            <div className="flex-1">
              <div className="flex justify-center mb-0.5">
                <SpacingInput
                  value={(styles.marginTop as string) || ""}
                  onChange={(v) => onStyleChange("marginTop", v)}
                  onBlur={onBlur}
                  className="text-muted-foreground"
                  overridden={isResponsive && hasOverride?.("marginTop")}
                  overrideVariant={overrideDotVariant}
                />
              </div>
              {/* Padding box */}
              <div className="border border-dashed border-border/60 rounded bg-muted/50 p-1 mx-2">
                <div className="text-[9px] text-muted-foreground/60 uppercase tracking-wider text-center mb-0.5">Padding</div>
                <div className="flex justify-center mb-0.5">
                  <SpacingInput
                    value={(styles.paddingTop as string) || ""}
                    onChange={(v) => onStyleChange("paddingTop", v)}
                    onBlur={onBlur}
                    className="text-foreground/70"
                    overridden={isResponsive && hasOverride?.("paddingTop")}
                    overrideVariant={overrideDotVariant}
                  />
                </div>
                <div className="flex items-center">
                  <SpacingInput
                    value={(styles.paddingLeft as string) || ""}
                    onChange={(v) => onStyleChange("paddingLeft", v)}
                    onBlur={onBlur}
                    className="text-foreground/70"
                    overridden={isResponsive && hasOverride?.("paddingLeft")}
                    overrideVariant={overrideDotVariant}
                  />
                  <div className="flex-1 text-center text-[9px] text-muted-foreground/50 py-2">
                    content
                  </div>
                  <SpacingInput
                    value={(styles.paddingRight as string) || ""}
                    onChange={(v) => onStyleChange("paddingRight", v)}
                    onBlur={onBlur}
                    className="text-foreground/70"
                    overridden={isResponsive && hasOverride?.("paddingRight")}
                    overrideVariant={overrideDotVariant}
                  />
                </div>
                <div className="flex justify-center mt-0.5">
                  <SpacingInput
                    value={(styles.paddingBottom as string) || ""}
                    onChange={(v) => onStyleChange("paddingBottom", v)}
                    onBlur={onBlur}
                    className="text-foreground/70"
                    overridden={isResponsive && hasOverride?.("paddingBottom")}
                    overrideVariant={overrideDotVariant}
                  />
                </div>
              </div>
              <div className="flex justify-center mt-0.5">
                <SpacingInput
                  value={(styles.marginBottom as string) || ""}
                  onChange={(v) => onStyleChange("marginBottom", v)}
                  onBlur={onBlur}
                  className="text-muted-foreground"
                  overridden={isResponsive && hasOverride?.("marginBottom")}
                  overrideVariant={overrideDotVariant}
                />
              </div>
            </div>
            <SpacingInput
              value={(styles.marginRight as string) || ""}
              onChange={(v) => onStyleChange("marginRight", v)}
              onBlur={onBlur}
              className="text-muted-foreground"
              overridden={isResponsive && hasOverride?.("marginRight")}
              overrideVariant={overrideDotVariant}
            />
          </div>
        </div>
      </div>
    </CollapsibleSection>
  )
}

function SpacingInput({
  value,
  onChange,
  onBlur,
  className,
  overridden,
  overrideVariant = "amber",
}: {
  value: string
  onChange: (v: string) => void
  onBlur: () => void
  className?: string
  overridden?: boolean
  overrideVariant?: "amber" | "rose"
}) {
  const [editing, setEditing] = useState(false)
  const [localValue, setLocalValue] = useState(value)

  const displayValue = value ? value.replace("px", "") : "–"

  if (editing) {
    return (
      <input
        autoFocus
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        onBlur={() => {
          setEditing(false)
          let val = localValue.trim()
          if (val && /^\d+(\.\d+)?$/.test(val)) val = `${val}px`
          onChange(val)
          onBlur()
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            setEditing(false)
            let val = localValue.trim()
            if (val && /^\d+(\.\d+)?$/.test(val)) val = `${val}px`
            onChange(val)
            onBlur()
          }
          if (e.key === "Escape") {
            setEditing(false)
            setLocalValue(value)
          }
        }}
        className={cn(
          "w-8 h-5 text-center text-[10px] bg-transparent border border-border rounded outline-none focus:ring-1 focus:ring-primary",
          overridden && overrideVariant === "amber" && "border-amber-400/60",
          overridden && overrideVariant === "rose" && "border-rose-400/60",
          className
        )}
      />
    )
  }

  return (
    <button
      onClick={() => {
        setLocalValue(value)
        setEditing(true)
      }}
      className={cn(
        "w-8 h-5 text-center text-[10px] hover:bg-foreground/5 rounded cursor-text transition-colors",
        overridden && overrideVariant === "amber" && "ring-1 ring-amber-400/60 bg-amber-400/10",
        overridden && overrideVariant === "rose" && "ring-1 ring-rose-400/60 bg-rose-400/10",
        className
      )}
    >
      {displayValue}
    </button>
  )
}
