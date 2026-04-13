"use client"

import { useState } from "react"
import { CollapsibleSection, ColorSwatch, CompactInput, StyleRow, ResponsiveStyleRow, type ThemeColor, type ResponsiveSectionProps } from "./shared"
import { GradientPicker } from "./gradient-picker"
import { ImagePickerField } from "@/components/editor/shared/image-picker"
import { cn } from "@/lib/utils"
import { Database, X, Link2, Paintbrush } from "lucide-react"
import { TokenColorPicker } from "./token-color-picker"
import { useEditorStore } from "@/stores/editor-store"
import { TEMPLATE_VARIABLES, getVariablesForType, type TemplateType } from "@/lib/template-variables"
import type { EditorNode } from "@/types/editor-nodes"

interface FillSectionProps extends ResponsiveSectionProps {
  styles: Record<string, unknown>
  onStyleChange: (key: string, value: unknown) => void
  onBlur: () => void
  themeColors?: ThemeColor[]
  node?: EditorNode
  onPropChange?: (key: string, value: unknown) => void
  pushHistory?: () => void
}

function extractBgUrl(cssValue: string): string {
  if (!cssValue) return ""
  const match = cssValue.match(/url\(['"]?(.+?)['"]?\)/)
  return match ? match[1] : cssValue
}

function isImageVariable(key: string): boolean {
  const v = TEMPLATE_VARIABLES.find((v) => v.key === key)
  return v?.type === "image"
}

function getTemplateType(pageId: string | null): TemplateType | null {
  if (!pageId) return null
  const match = pageId.match(/^template-(\w+)$/)
  return match ? (match[1] as TemplateType) : null
}

export function FillSection({ styles, onStyleChange, onBlur, themeColors, node, onPropChange, pushHistory, isResponsive, hasOverride, resetOverride, overrideDotVariant }: FillSectionProps) {
  const hasGradient = !!(styles.backgroundGradient as string)
  const hasBgImage = !!(styles.backgroundImage as string)
  const [tab, setTab] = useState<"color" | "gradient" | "image">(
    hasGradient ? "gradient" : hasBgImage ? "image" : "color"
  )

  const pageId = useEditorStore((s) => s.pageId)
  const templateType = getTemplateType(pageId)

  // Check if this section has an image variable binding
  const variableBinding = (node?.props?.variableBinding as string) || ""
  const hasImageBinding = variableBinding && isImageVariable(variableBinding)

  // Auto-switch to image tab when variable binding is set
  const effectiveTab = hasImageBinding ? "image" : tab

  // Get available image variables for the template type
  const imageVariables = templateType && node?.type === "section"
    ? getVariablesForType(templateType, "section")
    : []

  const previewBg = (styles.backgroundGradient as string)
    || (styles.backgroundColor as string)
    || "transparent"

  return (
    <CollapsibleSection title="Fill" icon={Paintbrush} defaultOpen={true}>
      {/* Live preview strip */}
      <div
        className="h-6 w-full rounded-md border border-border/30 mb-2"
        style={{ background: previewBg }}
      />

      {/* Tab selector */}
      <div className="inline-flex h-6 items-center gap-0 rounded-md border border-border/50 bg-muted/40 p-0.5 mb-2 w-full">
        {(["color", "gradient", "image"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              "flex-1 h-full rounded-sm text-[10px] capitalize transition-colors",
              effectiveTab === t
                ? "bg-foreground/10 text-foreground font-medium shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t === "image" && hasImageBinding ? "image {}" : t}
          </button>
        ))}
      </div>

      {effectiveTab === "color" && (
        <ResponsiveStyleRow label="Color" overridden={isResponsive ? hasOverride?.("backgroundColor") : false} onReset={() => resetOverride?.("backgroundColor")} variant={overrideDotVariant}>
          <div className="flex items-center gap-1.5">
            <ColorSwatch
              value={(styles.backgroundColor as string) || ""}
              onChange={(v) => onStyleChange("backgroundColor", v)}
              onBlur={onBlur}
              themeColors={themeColors}
            />
            <CompactInput
              value={(styles.backgroundColor as string) || ""}
              onChange={(e) => onStyleChange("backgroundColor", e.target.value)}
              onBlur={onBlur}
              placeholder="transparent"
              className="flex-1"
            />
            <TokenColorPicker
              currentValue={(styles.backgroundColor as string) || ""}
              onSelect={(v) => onStyleChange("backgroundColor", v)}
            />
          </div>
        </ResponsiveStyleRow>
      )}

      {effectiveTab === "gradient" && (
        <ResponsiveStyleRow label="Gradient" overridden={isResponsive ? hasOverride?.("backgroundGradient") : false} onReset={() => resetOverride?.("backgroundGradient")} variant={overrideDotVariant}>
          <GradientPicker
            value={(styles.backgroundGradient as string) || "linear-gradient(90deg, #000000 0%, #ffffff 100%)"}
            onChange={(v) => onStyleChange("backgroundGradient", v)}
            onBlur={onBlur}
          />
        </ResponsiveStyleRow>
      )}

      {effectiveTab === "image" && (
        <>
          {/* Variable binding indicator */}
          {hasImageBinding ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2 bg-blue-500/10 rounded-md px-3 py-2">
                <Database className="h-3.5 w-3.5 text-blue-500 flex-shrink-0" />
                <span className="text-xs font-medium text-blue-500 flex-1 truncate">
                  {`{${variableBinding}}`}
                </span>
                <button
                  onClick={() => {
                    if (pushHistory) pushHistory()
                    if (onPropChange) onPropChange("variableBinding", undefined)
                  }}
                  className="text-muted-foreground hover:text-red-500 transition-colors flex-shrink-0"
                  title="Supprimer le binding"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
              <p className="text-[10px] text-muted-foreground px-1">
                The background image will be dynamically loaded from this variable on the public site.
              </p>
            </div>
          ) : (
            <>
              <ImagePickerField
                value={extractBgUrl((styles.backgroundImage as string) || "")}
                onChange={(url) => {
                  const cssValue = url && !url.startsWith("linear-gradient") && !url.startsWith("radial-gradient")
                    ? `url('${url}')`
                    : url
                  onStyleChange("backgroundImage", cssValue || "")
                }}
                onBlur={onBlur}
                label="Image"
                placeholder="Background image"
              />

              {/* Quick bind to variable for sections in template pages */}
              {imageVariables.length > 0 && onPropChange && pushHistory && (
                <div className="mt-2 pt-2 border-t border-border/20">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <Link2 className="h-3 w-3 text-muted-foreground" />
                    <span className="text-[10px] text-muted-foreground font-medium">
                      Or bind to a dynamic variable
                    </span>
                  </div>
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) {
                        pushHistory()
                        onPropChange("variableBinding", e.target.value)
                      }
                    }}
                    className="w-full rounded-md border border-border bg-background px-2 py-1 text-[11px] focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="">Select a variable...</option>
                    {imageVariables.map((v) => (
                      <option key={v.key} value={v.key}>
                        {`{${v.key}}`} — {v.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </>
          )}
        </>
      )}
    </CollapsibleSection>
  )
}
