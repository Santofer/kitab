// ============================================================
// Layer Styles — Reusable style presets (like Figma layer styles)
// ============================================================

import type { NodeStyles } from "./editor-nodes"

export type LayerStyleCategory = "text" | "container" | "button" | "image" | "custom"

export const LAYER_STYLE_CATEGORIES: { value: LayerStyleCategory; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "container", label: "Container" },
  { value: "button", label: "Button" },
  { value: "image", label: "Image" },
  { value: "custom", label: "Custom" },
]

export interface LayerStyle {
  id: string
  name: string
  category: LayerStyleCategory
  styles: Partial<NodeStyles>
  createdAt: string
  updatedAt: string
}
