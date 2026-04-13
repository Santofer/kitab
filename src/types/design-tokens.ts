// ============================================================
// Design Tokens — Reusable named values (colors, sizes, fonts, etc.)
// Similar to Framer variables or Figma design tokens
// ============================================================

export type DesignTokenCategory = "color" | "spacing" | "typography" | "shadow" | "radius"

export interface DesignToken {
  id: string
  name: string           // e.g. "Brand Blue", "Heading Size", "Card Radius"
  category: DesignTokenCategory
  value: string          // The actual CSS value: "#2563eb", "18px", "Inter", "8px", "0 4px 6px rgba(0,0,0,0.1)"
  description?: string   // Optional description

  // Typography-specific fields (only when category === "typography")
  fontFamily?: string
  fontWeight?: string
  lineHeight?: string
  letterSpacing?: string
}

export interface DesignTokenSet {
  tokens: DesignToken[]
}

// ---- Default Tokens ----

export const DEFAULT_DESIGN_TOKENS: Omit<DesignToken, "id">[] = [
  // Colors
  { name: "Primary", category: "color", value: "#0a0a0a" },
  { name: "Secondary", category: "color", value: "#737373" },
  { name: "Accent", category: "color", value: "#3b82f6" },
  { name: "Background", category: "color", value: "#ffffff" },
  { name: "Foreground", category: "color", value: "#0a0a0a" },
  { name: "Muted", category: "color", value: "#f5f5f5" },
  { name: "Success", category: "color", value: "#22c55e" },
  { name: "Warning", category: "color", value: "#f59e0b" },
  { name: "Danger", category: "color", value: "#ef4444" },

  // Spacing
  { name: "XS", category: "spacing", value: "4px" },
  { name: "SM", category: "spacing", value: "8px" },
  { name: "MD", category: "spacing", value: "16px" },
  { name: "LG", category: "spacing", value: "24px" },
  { name: "XL", category: "spacing", value: "32px" },
  { name: "2XL", category: "spacing", value: "48px" },
  { name: "3XL", category: "spacing", value: "64px" },

  // Typography
  { name: "Heading 1", category: "typography", value: "48px", fontFamily: "Inter", fontWeight: "700", lineHeight: "1.1", letterSpacing: "-0.02em" },
  { name: "Heading 2", category: "typography", value: "36px", fontFamily: "Inter", fontWeight: "700", lineHeight: "1.2", letterSpacing: "-0.01em" },
  { name: "Heading 3", category: "typography", value: "24px", fontFamily: "Inter", fontWeight: "600", lineHeight: "1.3", letterSpacing: "0" },
  { name: "Body", category: "typography", value: "16px", fontFamily: "Inter", fontWeight: "400", lineHeight: "1.6", letterSpacing: "0" },
  { name: "Caption", category: "typography", value: "14px", fontFamily: "Inter", fontWeight: "400", lineHeight: "1.4", letterSpacing: "0" },
  { name: "Small", category: "typography", value: "12px", fontFamily: "Inter", fontWeight: "400", lineHeight: "1.4", letterSpacing: "0.02em" },

  // Radius
  { name: "None", category: "radius", value: "0px" },
  { name: "SM", category: "radius", value: "4px" },
  { name: "MD", category: "radius", value: "8px" },
  { name: "LG", category: "radius", value: "12px" },
  { name: "XL", category: "radius", value: "16px" },
  { name: "Full", category: "radius", value: "9999px" },

  // Shadows
  { name: "SM", category: "shadow", value: "0 1px 2px rgba(0,0,0,0.05)" },
  { name: "MD", category: "shadow", value: "0 4px 6px rgba(0,0,0,0.07)" },
  { name: "LG", category: "shadow", value: "0 10px 15px rgba(0,0,0,0.1)" },
  { name: "XL", category: "shadow", value: "0 20px 25px rgba(0,0,0,0.15)" },
]

// Category display metadata
export const TOKEN_CATEGORIES: {
  key: DesignTokenCategory
  label: string
  icon: string // Lucide icon name
}[] = [
  { key: "color", label: "Colors", icon: "Palette" },
  { key: "spacing", label: "Spacing", icon: "Space" },
  { key: "typography", label: "Typography", icon: "Type" },
  { key: "radius", label: "Radius", icon: "Square" },
  { key: "shadow", label: "Shadows", icon: "Layers" },
]
