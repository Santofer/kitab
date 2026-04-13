import type { GlobalStyles } from "@/types"

interface GlobalStylesInjectorProps {
  globalStyles: GlobalStyles
  scopeSelector?: string
}

// ---- Color manipulation utilities ----

function hexToHSL(hex: string): { h: number; s: number; l: number } | null {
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

function hslToHex(h: number, s: number, l: number): string {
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

function lightenHex(hex: string, amount: number): string {
  const hsl = hexToHSL(hex)
  if (!hsl) return hex
  return hslToHex(hsl.h, hsl.s, Math.min(100, hsl.l + amount))
}

function darkenHex(hex: string, amount: number): string {
  const hsl = hexToHSL(hex)
  if (!hsl) return hex
  return hslToHex(hsl.h, hsl.s, Math.max(0, hsl.l - amount))
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const h = hex.replace("#", "")
  if (h.length !== 6) return null
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16),
  }
}

/**
 * Generate CSS variables for a color with ACSS naming:
 * --{name}, --{name}-ultra-light, --{name}-light, --{name}-medium, --{name}-dark,
 * --{name}-ultra-dark, --{name}-hover, --{name}-rgb,
 * --{name}-trans-10 through --{name}-trans-90 (9 levels)
 */
function generateColorVariants(prefix: string, hex: string): string[] {
  const rgb = hexToRgb(hex)
  if (!rgb) return [`${prefix}: ${hex}`]

  return [
    `${prefix}: ${hex}`,
    `${prefix}-ultra-light: ${lightenHex(hex, 30)}`,
    `${prefix}-light: ${lightenHex(hex, 15)}`,
    `${prefix}-medium: ${lightenHex(hex, 7)}`,
    `${prefix}-dark: ${darkenHex(hex, 15)}`,
    `${prefix}-ultra-dark: ${darkenHex(hex, 30)}`,
    `${prefix}-hover: ${darkenHex(hex, 8)}`,
    `${prefix}-rgb: ${rgb.r}, ${rgb.g}, ${rgb.b}`,
    `${prefix}-trans-10: rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1)`,
    `${prefix}-trans-20: rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.2)`,
    `${prefix}-trans-30: rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.3)`,
    `${prefix}-trans-40: rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.4)`,
    `${prefix}-trans-50: rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.5)`,
    `${prefix}-trans-60: rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.6)`,
    `${prefix}-trans-70: rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.7)`,
    `${prefix}-trans-80: rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.8)`,
    `${prefix}-trans-90: rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.9)`,
  ]
}

// ---- Custom Fonts (@font-face) ----

function buildCustomFontFaces(gs: GlobalStyles): string {
  if (!gs.customFonts || gs.customFonts.length === 0) return ""
  return gs.customFonts.map((f) => {
    const fmt = f.url.endsWith(".woff2") ? "woff2"
      : f.url.endsWith(".woff") ? "woff"
      : f.url.endsWith(".ttf") ? "truetype"
      : f.url.endsWith(".otf") ? "opentype"
      : "woff2"
    return `@font-face {
  font-family: '${f.family}';
  src: url('${f.url}') format('${fmt}');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}`
  }).join("\n")
}

// ---- Google Fonts ----

function buildGoogleFontsUrl(gs: GlobalStyles): string | null {
  const customFamilies = new Set((gs.customFonts || []).map((f) => f.family))
  const families: string[] = []
  const weights = "300;400;500;600;700"
  if (gs.fonts?.heading && !customFamilies.has(gs.fonts.heading)) families.push(`family=${encodeURIComponent(gs.fonts.heading)}:wght@${weights}`)
  if (gs.fonts?.body && gs.fonts.body !== gs.fonts.heading && !customFamilies.has(gs.fonts.body)) families.push(`family=${encodeURIComponent(gs.fonts.body)}:wght@${weights}`)
  if (gs.fonts?.accent && gs.fonts.accent !== gs.fonts.heading && gs.fonts.accent !== gs.fonts.body && !customFamilies.has(gs.fonts.accent)) families.push(`family=${encodeURIComponent(gs.fonts.accent)}:wght@${weights}`)
  if (families.length === 0) return null
  return `https://fonts.googleapis.com/css2?${families.join("&")}&display=swap`
}

// ---- Main Component ----

export function GlobalStylesInjector({ globalStyles: gs, scopeSelector }: GlobalStylesInjectorProps) {
  const fontsUrl = buildGoogleFontsUrl(gs)
  const customFontFaces = buildCustomFontFaces(gs)

  const cssVarLines: string[] = []

  // Fonts
  if (gs.fonts?.heading) cssVarLines.push(`--gs-font-heading: '${gs.fonts.heading}', sans-serif`)
  if (gs.fonts?.body) cssVarLines.push(`--gs-font-body: '${gs.fonts.body}', sans-serif`)
  if (gs.fonts?.accent) cssVarLines.push(`--gs-font-accent: '${gs.fonts.accent}', sans-serif`)

  // Color variants — ACSS naming (--primary, --secondary, --accent, --base, --neutral)
  if (gs.colors?.primary) cssVarLines.push(...generateColorVariants("--primary", gs.colors.primary))
  if (gs.colors?.secondary) cssVarLines.push(...generateColorVariants("--secondary", gs.colors.secondary))
  if (gs.colors?.accent) cssVarLines.push(...generateColorVariants("--accent", gs.colors.accent))
  if (gs.colors?.base) cssVarLines.push(...generateColorVariants("--base", gs.colors.base))
  if (gs.colors?.neutral) cssVarLines.push(...generateColorVariants("--neutral", gs.colors.neutral))

  // Status colors (with variants)
  if (gs.colors?.success) cssVarLines.push(...generateColorVariants("--success", gs.colors.success))
  if (gs.colors?.danger) cssVarLines.push(...generateColorVariants("--danger", gs.colors.danger))
  if (gs.colors?.warning) cssVarLines.push(...generateColorVariants("--warning", gs.colors.warning))
  if (gs.colors?.info) cssVarLines.push(...generateColorVariants("--info", gs.colors.info))

  // Single colors
  if (gs.colors?.background) cssVarLines.push(`--background: ${gs.colors.background}`)
  if (gs.colors?.foreground) cssVarLines.push(`--foreground: ${gs.colors.foreground}`)
  if (gs.colors?.muted) cssVarLines.push(`--muted: ${gs.colors.muted}`)

  // Backward compatibility aliases: --gs-color-* → new names
  if (gs.colors?.primary) cssVarLines.push(`--gs-color-primary: var(--primary)`)
  if (gs.colors?.secondary) cssVarLines.push(`--gs-color-secondary: var(--secondary)`)
  if (gs.colors?.accent) cssVarLines.push(`--gs-color-accent: var(--accent)`)
  if (gs.colors?.background) cssVarLines.push(`--gs-color-background: var(--background)`)
  if (gs.colors?.foreground) cssVarLines.push(`--gs-color-foreground: var(--foreground)`)
  if (gs.colors?.muted) cssVarLines.push(`--gs-color-muted: var(--muted)`)
  // Also alias variant names for backward compat
  const bcGroups = ["primary", "secondary", "accent"] as const
  for (const g of bcGroups) {
    if (gs.colors?.[g]) {
      for (const suffix of ["-light", "-ultra-light", "-dark", "-ultra-dark", "-rgb", "-trans-90", "-trans-70", "-trans-50", "-trans-30", "-trans-10"]) {
        cssVarLines.push(`--gs-color-${g}${suffix}: var(--${g}${suffix})`)
      }
    }
  }

  // Spacing
  if (gs.spacing?.sectionPadding) cssVarLines.push(`--gs-section-padding: ${gs.spacing.sectionPadding}`)
  if (gs.spacing?.maxWidth) cssVarLines.push(`--gs-max-width: ${gs.spacing.maxWidth}`)

  // ACSS spacing tokens (use configured maxWidth for content-width)
  const mw = gs.spacing?.maxWidth || "1280px"
  cssVarLines.push(
    `--space-xxs: 0.25rem`, `--space-xs: 0.5rem`, `--space-s: 0.75rem`,
    `--space-m: 1.5rem`, `--space-l: 2rem`, `--space-xl: 3rem`, `--space-xxl: 4.5rem`,
    `--section-space-s: 3rem`, `--section-space-m: 5rem`, `--section-space-l: 8rem`,
    `--content-width: ${mw}`, `--website-width: ${mw}`, `--grid-width: ${mw}`,
    `--container-gap: 2rem`, `--grid-gap: 1.5rem`, `--content-gap: 0.75rem`, `--section-gap: 3rem`,
    `--header-height: 64px`,
  )

  // ACSS typography tokens
  cssVarLines.push(
    `--text-xs: 0.75rem`, `--text-s: 0.875rem`, `--text-m: 1rem`,
    `--text-l: 1.125rem`, `--text-xl: 1.25rem`, `--text-xxl: 1.5rem`, `--text-xxxl: 2rem`,
    `--h1: 3rem`, `--h2: 2.25rem`, `--h3: 1.75rem`,
    `--h4: 1.5rem`, `--h5: 1.25rem`, `--h6: 1rem`,
  )

  // ACSS radius tokens
  cssVarLines.push(
    `--radius-xs: 0.25rem`, `--radius-s: 0.375rem`, `--radius-m: 0.5rem`,
    `--radius-l: 0.75rem`, `--radius-xl: 1.5rem`,
    `--radius-circle: 50%`, `--radius-pill: 999px`,
  )

  // ACSS width tokens
  cssVarLines.push(
    `--width-xs: 20rem`, `--width-s: 30rem`, `--width-m: 40rem`,
    `--width-l: 60rem`, `--width-xl: 75rem`,
  )

  const cssVars = cssVarLines.join(";\n    ")

  const rootSel = scopeSelector || ":root"
  const bodySel = scopeSelector || "body"
  const headingSel = scopeSelector
    ? `${scopeSelector} h1, ${scopeSelector} h2, ${scopeSelector} h3, ${scopeSelector} h4, ${scopeSelector} h5, ${scopeSelector} h6`
    : "h1, h2, h3, h4, h5, h6"
  const mediaSectionSel = scopeSelector
    ? `${scopeSelector} [data-node-type="section"]`
    : `[data-node-type="section"]`
  const mediaH1Sel = scopeSelector ? `${scopeSelector} h1` : "h1"
  const mediaH2Sel = scopeSelector ? `${scopeSelector} h2` : "h2"
  const mediaImgSel = scopeSelector ? `${scopeSelector} img` : "img"

  const css = `${customFontFaces}
  ${rootSel} {
    ${cssVars};
  }
  ${bodySel} {
    ${gs.fonts?.body ? `font-family: var(--gs-font-body);` : ""}
    ${gs.colors?.background ? `background-color: var(--background);` : ""}
    ${gs.colors?.foreground ? `color: var(--foreground);` : ""}
    transition: background-color 0.3s ease, color 0.3s ease;
  }
  ${headingSel} {
    ${gs.fonts?.heading ? `font-family: var(--gs-font-heading);` : ""}
  }
  /* Responsive base styles */
  @media (max-width: 768px) {
    ${mediaSectionSel} {
      padding-left: 16px !important;
      padding-right: 16px !important;
    }
    ${mediaH1Sel} { font-size: clamp(28px, 7vw, 48px) !important; }
    ${mediaH2Sel} { font-size: clamp(24px, 5vw, 36px) !important; }
    ${mediaImgSel} { max-width: 100%; height: auto; }
  }
  @media (max-width: 480px) {
    ${mediaSectionSel} {
      padding-top: 40px !important;
      padding-bottom: 40px !important;
    }
    ${mediaH1Sel} { font-size: clamp(24px, 6vw, 36px) !important; }
    ${mediaH2Sel} { font-size: clamp(20px, 5vw, 28px) !important; }
  }`

  return (
    <>
      {fontsUrl && (
        // eslint-disable-next-line @next/next/no-page-custom-font
        <link rel="stylesheet" href={fontsUrl} />
      )}
      <style dangerouslySetInnerHTML={{ __html: css }} />
    </>
  )
}
