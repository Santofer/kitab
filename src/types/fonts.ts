export interface FontConfig {
  family: string
  source: "google" | "custom" | "system"
  weights: number[]
  url?: string // For custom fonts
}

export const DEFAULT_FONT: FontConfig = {
  family: "Inter",
  source: "google",
  weights: [300, 400, 500, 600, 700],
}

export const SYSTEM_FONTS: FontConfig[] = [
  { family: "Inter", source: "system", weights: [400, 500, 600, 700] },
  { family: "system-ui", source: "system", weights: [400, 500, 600, 700] },
  { family: "Arial", source: "system", weights: [400, 700] },
  { family: "Georgia", source: "system", weights: [400, 700] },
  { family: "monospace", source: "system", weights: [400] },
]

export interface GoogleFont {
  family: string
  variants: string[]
  category: string
}
