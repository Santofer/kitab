// ============================================
// Shared TypeScript types for Kitab
// ============================================

// User roles
export type UserRole = "super_admin" | "owner" | "admin" | "editor" | "viewer"

// Site statuses
export type SiteStatus = "draft" | "published" | "maintenance"

// Page types
export type PageType =
  | "home"
  | "service"
  | "blog"
  | "portfolio"
  | "contact"
  | "custom"
  | "about"

// Section visibility
export type SectionVisibility = "all" | "desktop" | "tablet" | "mobile"

// Tenant plans
export type TenantPlan = "free" | "starter" | "pro" | "enterprise"

// Block types (legacy — kept for backward compatibility with existing DB records)
export type BlockType = string

// JSON structures for Section content/styles
export interface SectionContent {
  [key: string]: unknown
}

export interface SectionStyles {
  background_color?: string
  text_color?: string
  accent_color?: string
  heading_color?: string
  button_text_color?: string
  padding_top?: string
  padding_bottom?: string
  text_align?: "left" | "center" | "right"
  overlay_opacity?: number
  animation?: string
  border_radius?: string
  max_width?: string
  background_gradient?: string
  background_image?: string
  background_pattern?: "dots" | "grid" | "none" | string
  [key: string]: unknown
}

// SEO fields common to pages and posts
export interface SeoFields {
  seoTitle?: string | null
  seoDescription?: string | null
  focusKeyword?: string | null
  ogImage?: string | null
  canonicalUrl?: string | null
}

// Global site styles JSON structure
export interface GlobalStyles {
  fonts?: {
    heading?: string
    body?: string
    accent?: string
  }
  colors?: {
    primary?: string
    secondary?: string
    accent?: string
    base?: string
    neutral?: string
    background?: string
    foreground?: string
    muted?: string
    success?: string
    danger?: string
    warning?: string
    info?: string
  }
  spacing?: {
    sectionPadding?: string
    maxWidth?: string
  }
  layout?: {
    mode?: "fullscreen" | "canvas"
    canvasMaxWidth?: string
    canvasBackground?: string
  }
  animationStyle?: "none" | "subtle" | "moderate" | "dramatic"
  darkMode?: boolean
  customPresets?: ThemePreset[]
  customFonts?: Array<{ family: string; url: string }>
}

export interface ThemePreset {
  id: string
  name: string
  colors: GlobalStyles["colors"]
  fonts?: GlobalStyles["fonts"]
}

// Brand colors JSON structure
export interface BrandColors {
  primary?: string
  secondary?: string
  accent?: string
}

// Form submission data structure
export interface FormData {
  [fieldName: string]: string | number | boolean | string[]
}

// Portfolio project results
export interface ProjectResult {
  metric: string
  value: string
  description?: string
}

// Portfolio testimonial
export interface ProjectTestimonial {
  quote: string
  author: string
}
