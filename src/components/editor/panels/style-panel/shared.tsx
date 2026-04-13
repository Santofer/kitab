"use client";

import React, { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { ChevronRight, Variable, type LucideIcon } from "lucide-react";
import { AcssVariableMenu } from "./acss-variable-menu";
import { useEditorStore } from "@/stores/editor-store";
import type { DesignTokenCategory } from "@/types/design-tokens";

// ─── CollapsibleSection ──────────────────────────────────────────────

interface CollapsibleSectionProps {
  title: string;
  icon?: LucideIcon;
  defaultOpen?: boolean;
  children: React.ReactNode;
  action?: React.ReactNode;
}

export function CollapsibleSection({
  title,
  icon: Icon,
  defaultOpen = true,
  children,
  action,
}: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <div className="flex w-full items-center">
        <CollapsibleTrigger className="flex flex-1 items-center gap-2.5 py-3 px-2 rounded-md group hover:bg-muted/50 transition-colors">
          <ChevronRight
            className={cn(
              "size-3.5 text-muted-foreground transition-transform duration-150",
              open && "rotate-90"
            )}
          />
          {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {title}
          </span>
        </CollapsibleTrigger>
        {action && <div className="flex items-center">{action}</div>}
      </div>
      <CollapsibleContent className="px-2 pb-4 pt-1">{children}</CollapsibleContent>
    </Collapsible>
  );
}

// ─── CompactInput ────────────────────────────────────────────────────

interface CompactInputProps
  extends Omit<React.ComponentProps<"input">, "className"> {
  suffix?: string;
  label?: string;
  className?: string;
  /** Enable right-click ACSS variable picker. When true, right-click opens variable menu. */
  enableAcssMenu?: boolean;
}

export function CompactInput({ suffix, label, className, enableAcssMenu = true, onChange, ...props }: CompactInputProps) {
  const [acssMenu, setAcssMenu] = useState<{ x: number; y: number } | null>(null);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    if (!enableAcssMenu) return;
    e.preventDefault();
    setAcssMenu({ x: e.clientX, y: e.clientY });
  }, [enableAcssMenu]);

  const handleAcssSelect = useCallback((cssValue: string) => {
    // Simulate an onChange event with the CSS variable value
    if (onChange) {
      const syntheticEvent = {
        target: { value: cssValue },
      } as React.ChangeEvent<HTMLInputElement>;
      onChange(syntheticEvent);
    }
    setAcssMenu(null);
  }, [onChange]);

  return (
    <div className={cn("flex flex-col gap-0.5", className)}>
      {label && (
        <span className="text-[11px] text-muted-foreground">{label}</span>
      )}
      <div className="relative">
        <Input
          {...props}
          onChange={onChange}
          onContextMenu={handleContextMenu}
          className={cn(
            "h-8 rounded-md border-border/50 bg-muted/50 px-2 text-xs shadow-none",
            "focus-visible:ring-1 focus-visible:ring-ring/30 focus-visible:border-ring",
            suffix && "pr-6"
          )}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[11px] text-muted-foreground">
            {suffix}
          </span>
        )}
      </div>
      {acssMenu && (
        <AcssVariableMenu
          x={acssMenu.x}
          y={acssMenu.y}
          onSelect={handleAcssSelect}
          onClose={() => setAcssMenu(null)}
        />
      )}
    </div>
  );
}

// ─── ColorSwatch ─────────────────────────────────────────────────────

const DEFAULT_PRESETS = [
  "#000000",
  "#ffffff",
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#6b7280",
  "#0ea5e9",
  "#14b8a6",
];

export interface ThemeColor {
  label: string;
  value: string;
  cssVar?: string;
  variants?: { label: string; cssVar: string; color: string }[];
}

interface ColorSwatchProps {
  value: string;
  onChange: (color: string) => void;
  onBlur?: () => void;
  presets?: string[];
  themeColors?: ThemeColor[];
}

function parseColorValue(value: string): { hex: string; opacity: number } {
  // Handle 8-digit hex (#RRGGBBAA)
  if (/^#[0-9a-fA-F]{8}$/.test(value)) {
    const hex = value.slice(0, 7);
    const alpha = parseInt(value.slice(7, 9), 16);
    return { hex, opacity: Math.round((alpha / 255) * 100) };
  }
  // Handle rgba
  const rgbaMatch = value.match(
    /rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/
  );
  if (rgbaMatch) {
    const r = parseInt(rgbaMatch[1]).toString(16).padStart(2, "0");
    const g = parseInt(rgbaMatch[2]).toString(16).padStart(2, "0");
    const b = parseInt(rgbaMatch[3]).toString(16).padStart(2, "0");
    const a = rgbaMatch[4] !== undefined ? parseFloat(rgbaMatch[4]) : 1;
    return { hex: `#${r}${g}${b}`, opacity: Math.round(a * 100) };
  }
  // Default: treat as 6-digit hex
  return { hex: value || "#000000", opacity: 100 };
}

function buildColorValue(hex: string, opacity: number): string {
  if (opacity >= 100) return hex;
  const alphaHex = Math.round((opacity / 100) * 255)
    .toString(16)
    .padStart(2, "0");
  return `${hex}${alphaHex}`;
}

function isCssVar(v: string): boolean {
  return typeof v === "string" && v.startsWith("var(");
}

/** Find the display color for a CSS var by scanning themeColors + their variants */
function resolveDisplayColor(value: string, themeColors?: ThemeColor[]): string {
  if (!isCssVar(value) || !themeColors) return value;
  for (const tc of themeColors) {
    if (tc.cssVar === value) return tc.value;
    if (tc.variants) {
      for (const v of tc.variants) {
        if (v.cssVar === value) return v.color;
      }
    }
  }
  return value;
}

/** Find the label for a CSS var */
function resolveCssVarLabel(value: string, themeColors?: ThemeColor[]): string | null {
  if (!isCssVar(value) || !themeColors) return null;
  for (const tc of themeColors) {
    if (tc.cssVar === value) return tc.label;
    if (tc.variants) {
      for (const v of tc.variants) {
        if (v.cssVar === value) return `${tc.label} ${v.label}`;
      }
    }
  }
  return null;
}

export function ColorSwatch({
  value,
  onChange,
  onBlur,
  presets = DEFAULT_PRESETS,
  themeColors,
}: ColorSwatchProps) {
  const isVar = isCssVar(value);
  const displayColor = resolveDisplayColor(value, themeColors);
  const { hex, opacity } = parseColorValue(isVar ? displayColor : value);
  const [localHex, setLocalHex] = useState(hex);
  const [localOpacity, setLocalOpacity] = useState(opacity);

  // Sync local state when value prop changes
  React.useEffect(() => {
    const resolved = resolveDisplayColor(value, themeColors);
    const parsed = parseColorValue(isCssVar(value) ? resolved : value);
    setLocalHex(parsed.hex);
    setLocalOpacity(parsed.opacity);
  }, [value, themeColors]);

  function commitColor(newHex: string, newOpacity: number) {
    onChange(buildColorValue(newHex, newOpacity));
  }

  function handleHexChange(e: React.ChangeEvent<HTMLInputElement>) {
    let v = e.target.value;
    if (!v.startsWith("#")) v = `#${v}`;
    setLocalHex(v);
    if (/^#[0-9a-fA-F]{6}$/.test(v)) {
      commitColor(v, localOpacity);
    }
  }

  function handleOpacityChange(val: number[]) {
    const o = val[0];
    setLocalOpacity(o);
    commitColor(localHex, o);
  }

  function handlePresetClick(preset: string) {
    setLocalHex(preset);
    commitColor(preset, localOpacity);
  }

  const varLabel = resolveCssVarLabel(value, themeColors);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="size-7 shrink-0 rounded-full border border-border/60 shadow-sm transition-shadow hover:ring-2 hover:ring-ring/20"
          style={{ backgroundColor: displayColor }}
          aria-label="Pick color"
        />
      </PopoverTrigger>
      <PopoverContent
        side="left"
        align="start"
        className="w-60 p-4"
        onCloseAutoFocus={() => onBlur?.()}
      >
        {/* Hex input or CSS var label */}
        <div className="flex items-center gap-2">
          <div
            className="size-8 shrink-0 rounded-lg border border-border/60"
            style={{ backgroundColor: displayColor }}
          />
          {isVar && varLabel ? (
            <div className="flex flex-col gap-0.5 flex-1 min-w-0">
              <span className="text-xs font-medium truncate">{varLabel}</span>
              <button
                type="button"
                onClick={() => {
                  // Clear CSS var, revert to resolved hex
                  commitColor(localHex, localOpacity);
                }}
                className="text-[10px] text-muted-foreground hover:text-foreground text-left"
              >
                Detach from theme
              </button>
            </div>
          ) : (
            <Input
              value={localHex}
              onChange={handleHexChange}
              className="h-8 flex-1 rounded-md bg-muted/50 px-2 text-xs font-mono shadow-none focus-visible:ring-1 focus-visible:ring-ring/30"
              spellCheck={false}
            />
          )}
        </div>

        {/* Opacity slider — hidden when using CSS var */}
        {!isVar && (
          <div className="mt-3 flex items-center gap-2">
            <span className="text-[11px] text-muted-foreground w-12">
              Opacity
            </span>
            <Slider
              min={0}
              max={100}
              value={[localOpacity]}
              onValueChange={handleOpacityChange}
              className="flex-1"
            />
            <span className="text-[11px] text-muted-foreground w-8 text-right tabular-nums">
              {localOpacity}%
            </span>
          </div>
        )}

        {/* Theme colors with variants */}
        {themeColors && themeColors.length > 0 && (
          <div className="mt-3">
            <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Theme</span>
            <div className="mt-1.5 space-y-2">
              {themeColors.map((tc) => (
                <div key={tc.label}>
                  {/* Base color row */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => tc.cssVar ? onChange(tc.cssVar) : handlePresetClick(tc.value)}
                      className={cn(
                        "size-5 rounded-full border border-border/40 transition-transform hover:scale-110 shrink-0",
                        value === tc.cssVar &&
                          "ring-2 ring-ring ring-offset-1 ring-offset-background"
                      )}
                      style={{ backgroundColor: tc.value }}
                      aria-label={`Theme ${tc.label}`}
                    />
                    <span className="text-[10px] text-muted-foreground">{tc.label}</span>
                  </div>
                  {/* Variant swatches */}
                  {tc.variants && tc.variants.length > 0 && (
                    <div className="flex flex-wrap gap-0.5 mt-1 ml-0.5">
                      {tc.variants.map((v) => (
                        <button
                          key={v.cssVar}
                          type="button"
                          onClick={() => onChange(v.cssVar)}
                          className={cn(
                            "size-3.5 rounded-sm border border-border/30 transition-transform hover:scale-125",
                            value === v.cssVar &&
                              "ring-1.5 ring-ring ring-offset-1 ring-offset-background"
                          )}
                          style={{ backgroundColor: v.color }}
                          aria-label={`${tc.label} ${v.label}`}
                          title={`${tc.label} ${v.label}`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Preset swatches */}
        {presets.length > 0 && (
          <div className="mt-3">
            <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Presets</span>
            <div className="mt-1 grid grid-cols-6 gap-1.5">
              {presets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handlePresetClick(preset)}
                  className={cn(
                    "size-5 rounded-full border border-border/40 transition-transform hover:scale-110",
                    !isVar && localHex.toLowerCase() === preset.toLowerCase() &&
                      "ring-2 ring-ring ring-offset-1 ring-offset-background"
                  )}
                  style={{ backgroundColor: preset }}
                  aria-label={`Color ${preset}`}
                />
              ))}
            </div>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

// ─── SegmentedControl ────────────────────────────────────────────────

interface SegmentedControlOption {
  value: string;
  label: string;
  icon?: LucideIcon;
}

interface SegmentedControlProps {
  value: string;
  onChange: (value: string) => void;
  options: SegmentedControlOption[];
}

export function SegmentedControl({
  value,
  onChange,
  options,
}: SegmentedControlProps) {
  return (
    <div className="inline-flex h-8 items-center gap-0 rounded-lg border border-border/50 bg-muted/40 p-0.5">
      {options.map((option) => {
        const isActive = option.value === value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex h-full items-center justify-center gap-1 rounded-md px-2.5 text-[11px] transition-colors",
              isActive
                ? "bg-foreground/10 text-foreground font-medium shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {Icon && <Icon className="size-4" />}
            {(!Icon || option.label) && <span>{option.label}</span>}
          </button>
        );
      })}
    </div>
  );
}

// ─── SliderInput ─────────────────────────────────────────────────────

interface SliderInputProps {
  label?: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  onChange: (value: number) => void;
  onCommit?: () => void;
}

export function SliderInput({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  suffix,
  onChange,
  onCommit,
}: SliderInputProps) {
  const [localText, setLocalText] = useState(String(value));

  React.useEffect(() => {
    setLocalText(String(value));
  }, [value]);

  function handleSliderChange(vals: number[]) {
    onChange(vals[0]);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    setLocalText(e.target.value);
    const parsed = parseFloat(e.target.value);
    if (!isNaN(parsed)) {
      onChange(Math.max(min, Math.min(max, parsed)));
    }
  }

  function handleInputBlur() {
    const parsed = parseFloat(localText);
    if (!isNaN(parsed)) {
      onChange(Math.max(min, Math.min(max, parsed)));
    }
    setLocalText(String(value));
    onCommit?.();
  }

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <span className="text-[11px] text-muted-foreground">{label}</span>
      )}
      <div className="flex items-center gap-2.5">
        <Slider
          value={[value]}
          min={min}
          max={max}
          step={step}
          onValueChange={handleSliderChange}
          onValueCommit={() => onCommit?.()}
          className="flex-[7]"
        />
        <div className="relative flex-[3] min-w-[52px]">
          <Input
            value={localText}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            onKeyDown={(e) => e.key === "Enter" && handleInputBlur()}
            className={cn(
              "h-8 rounded-md border-border/50 bg-muted/50 px-2 text-xs shadow-none text-right tabular-nums",
              "focus-visible:ring-1 focus-visible:ring-ring/30 focus-visible:border-ring",
              suffix && "pr-6"
            )}
          />
          {suffix && (
            <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[11px] text-muted-foreground">
              {suffix}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── AlignmentGrid ──────────────────────────────────────────────────

interface AlignmentGridProps {
  justify: string;
  align: string;
  onChange: (justify: string, align: string) => void;
}

export function AlignmentGrid({ justify, align, onChange }: AlignmentGridProps) {
  const justifyValues = ["flex-start", "center", "flex-end"];
  const alignValues = ["flex-start", "center", "flex-end"];

  return (
    <div className="inline-grid grid-cols-3 gap-px rounded-lg border border-border/50 bg-muted/40 p-1.5">
      {alignValues.map((a) =>
        justifyValues.map((j) => {
          const isActive = justify === j && align === a;
          return (
            <button
              key={`${a}-${j}`}
              type="button"
              onClick={() => onChange(j, a)}
              className={cn(
                "flex items-center justify-center size-6 rounded-md transition-colors",
                isActive ? "bg-foreground" : "hover:bg-foreground/10"
              )}
            >
              <div
                className={cn(
                  "size-2 rounded-full",
                  isActive
                    ? "bg-background"
                    : "bg-muted-foreground/40"
                )}
              />
            </button>
          );
        })
      )}
    </div>
  );
}

// ─── StyleRow ────────────────────────────────────────────────────────

interface StyleRowProps {
  label: string;
  children: React.ReactNode;
}

export function StyleRow({ label, children }: StyleRowProps) {
  return (
    <div className="flex items-center gap-3 py-1 min-h-[32px]">
      <span className="w-16 shrink-0 text-xs text-muted-foreground">
        {label}
      </span>
      <div className="flex flex-1 items-center gap-2">{children}</div>
    </div>
  );
}

// ─── Responsive Section Props ─────────────────────────────────────────
// Common interface passed to all style sections for responsive override indicators.

export interface ResponsiveSectionProps {
  /** Whether we are editing a non-base breakpoint */
  isResponsive?: boolean;
  /** Check if a specific style key has a responsive override */
  hasOverride?: (key: string) => boolean;
  /** Reset a specific style key's responsive override */
  resetOverride?: (key: string) => void;
  /** Color variant for the override dot */
  overrideDotVariant?: "amber" | "rose";
}

// ─── OverrideDot ──────────────────────────────────────────────────────
// Small colored dot indicating a responsive override exists for a property.
// Click to reset that specific override back to base.

interface OverrideDotProps {
  /** Whether this property has a responsive override */
  overridden: boolean;
  /** Callback to reset this override */
  onReset?: () => void;
  /** Color variant: amber for tablet-ish, rose for mobile */
  variant?: "amber" | "rose";
}

export function OverrideDot({ overridden, onReset, variant = "amber" }: OverrideDotProps) {
  if (!overridden) return null;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onReset?.();
      }}
      className={cn(
        "w-2 h-2 rounded-full shrink-0 transition-colors",
        variant === "amber"
          ? "bg-amber-400 hover:bg-red-400"
          : "bg-rose-400 hover:bg-red-500"
      )}
      title="Reset to base style"
    />
  );
}

// ─── ResponsiveStyleRow ──────────────────────────────────────────────
// Like StyleRow but with an optional responsive override indicator dot.

interface ResponsiveStyleRowProps {
  label: string;
  /** Whether this property has a responsive override for the active breakpoint */
  overridden?: boolean;
  /** Callback to reset this property's override */
  onReset?: () => void;
  /** Dot color variant */
  variant?: "amber" | "rose";
  children: React.ReactNode;
}

export function ResponsiveStyleRow({
  label,
  overridden = false,
  onReset,
  variant = "amber",
  children,
}: ResponsiveStyleRowProps) {
  return (
    <div className="flex items-center gap-3 py-1 min-h-[32px]">
      <span className="w-16 shrink-0 text-xs text-muted-foreground flex items-center gap-1">
        <OverrideDot overridden={overridden} onReset={onReset} variant={variant} />
        {label}
      </span>
      <div className="flex flex-1 items-center gap-2">{children}</div>
    </div>
  );
}
