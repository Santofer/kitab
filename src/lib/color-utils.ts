// ============================================================
// Color manipulation utilities
// Extracted from global-styles-injector for reuse
// ============================================================

export function hexToHSL(hex: string): { h: number; s: number; l: number } | null {
  const h = hex.replace("#", "")
  if (h.length !== 6) return null
  const r = parseInt(h.substring(0, 2), 16) / 255
  const g = parseInt(h.substring(2, 4), 16) / 255
  const b = parseInt(h.substring(4, 6), 16) / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  let s = 0
  let hue = 0

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: hue = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
      case g: hue = ((b - r) / d + 2) / 6; break
      case b: hue = ((r - g) / d + 4) / 6; break
    }
  }

  return { h: Math.round(hue * 360), s: Math.round(s * 100), l: Math.round(l * 100) }
}

export function hslToHex(h: number, s: number, l: number): string {
  const sNorm = s / 100
  const lNorm = l / 100
  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = lNorm - c / 2
  let r = 0, g = 0, b = 0

  if (h < 60) { r = c; g = x }
  else if (h < 120) { r = x; g = c }
  else if (h < 180) { g = c; b = x }
  else if (h < 240) { g = x; b = c }
  else if (h < 300) { r = x; b = c }
  else { r = c; b = x }

  const toHex = (n: number) => Math.round((n + m) * 255).toString(16).padStart(2, "0")
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

export function lightenHex(hex: string, amount: number): string {
  const hsl = hexToHSL(hex)
  if (!hsl) return hex
  return hslToHex(hsl.h, hsl.s, Math.min(100, hsl.l + amount))
}

export function darkenHex(hex: string, amount: number): string {
  const hsl = hexToHSL(hex)
  if (!hsl) return hex
  return hslToHex(hsl.h, hsl.s, Math.max(0, hsl.l - amount))
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const h = hex.replace("#", "")
  if (h.length !== 6) return null
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16),
  }
}

/** Generate an array of variant entries for preview display — ACSS naming */
export interface ColorVariant {
  label: string
  cssVar: string
  color: string
}

export function getColorVariants(name: string, hex: string): ColorVariant[] {
  const rgb = hexToRgb(hex)
  if (!rgb) return [{ label: "Base", cssVar: `var(--${name})`, color: hex }]
  return [
    { label: "Ultra Light", cssVar: `var(--${name}-ultra-light)`, color: lightenHex(hex, 30) },
    { label: "Light", cssVar: `var(--${name}-light)`, color: lightenHex(hex, 15) },
    { label: "Medium", cssVar: `var(--${name}-medium)`, color: lightenHex(hex, 7) },
    { label: "Base", cssVar: `var(--${name})`, color: hex },
    { label: "Hover", cssVar: `var(--${name}-hover)`, color: darkenHex(hex, 8) },
    { label: "Dark", cssVar: `var(--${name}-dark)`, color: darkenHex(hex, 15) },
    { label: "Ultra Dark", cssVar: `var(--${name}-ultra-dark)`, color: darkenHex(hex, 30) },
    { label: "10%", cssVar: `var(--${name}-trans-10)`, color: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1)` },
    { label: "20%", cssVar: `var(--${name}-trans-20)`, color: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.2)` },
    { label: "30%", cssVar: `var(--${name}-trans-30)`, color: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.3)` },
    { label: "40%", cssVar: `var(--${name}-trans-40)`, color: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.4)` },
    { label: "50%", cssVar: `var(--${name}-trans-50)`, color: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.5)` },
    { label: "60%", cssVar: `var(--${name}-trans-60)`, color: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.6)` },
    { label: "70%", cssVar: `var(--${name}-trans-70)`, color: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.7)` },
    { label: "80%", cssVar: `var(--${name}-trans-80)`, color: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.8)` },
    { label: "90%", cssVar: `var(--${name}-trans-90)`, color: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.9)` },
  ]
}
