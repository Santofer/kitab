// ============================================================
// Kitab — Element Tree Model
// Replaces the block/variant system with composable primitives
// ============================================================

// ---- Node Types ----

export const NODE_TYPES = [
  "section",
  "container",
  "flex",
  "grid",
  "columns",
  "marquee",
  "heading",
  "text",
  "image",
  "button",
  "icon",
  "video",
  "divider",
  "spacer",
  "link-block",
  "form",
  "code-embed",
  "navbar",
  "note",
  "locale-selector",
  "search-bar",
  "cookie-banner",
  "blog-list",
  "portfolio-grid",
  "services-list",
  "accordion",
  "tabs",
  "social-icons",
  "counter",
  "blog-content",
  "portfolio-content",
  "service-content",
  "related-content",
  "gallery",
  "lottie",
  "map",
  "modal",
  "pricing-table",
  "progress-bar",
  "countdown",
  "scroll-progress",
] as const

export type NodeType = (typeof NODE_TYPES)[number]

// ---- Node Styles ----

export interface NodeStyles {
  // Layout
  display?: "flex" | "grid" | "block" | "inline-block" | "inline-flex" | "none"
  flexDirection?: "row" | "column" | "row-reverse" | "column-reverse"
  justifyContent?: "flex-start" | "flex-end" | "center" | "space-between" | "space-around" | "space-evenly"
  alignItems?: "flex-start" | "flex-end" | "center" | "stretch" | "baseline"
  gap?: string
  flexWrap?: "wrap" | "nowrap" | "wrap-reverse"
  flexGrow?: number
  flexShrink?: number
  flexBasis?: string
  gridTemplateColumns?: string
  gridTemplateRows?: string
  gridColumn?: string
  gridRow?: string
  position?: "relative" | "absolute" | "fixed" | "sticky" | "static"
  top?: string
  right?: string
  bottom?: string
  left?: string
  zIndex?: number
  overflow?: "visible" | "hidden" | "auto" | "scroll"
  overflowX?: "visible" | "hidden" | "auto" | "scroll"
  overflowY?: "visible" | "hidden" | "auto" | "scroll"

  // Sizing
  width?: string
  height?: string
  minWidth?: string
  maxWidth?: string
  minHeight?: string
  maxHeight?: string
  aspectRatio?: string

  // Spacing
  marginTop?: string
  marginRight?: string
  marginBottom?: string
  marginLeft?: string
  paddingTop?: string
  paddingRight?: string
  paddingBottom?: string
  paddingLeft?: string

  // Typography
  fontFamily?: string
  fontSize?: string
  fontWeight?: string
  fontStyle?: "normal" | "italic"
  lineHeight?: string
  letterSpacing?: string
  textAlign?: "left" | "center" | "right" | "justify"
  textDecoration?: "none" | "underline" | "line-through"
  textTransform?: "none" | "uppercase" | "lowercase" | "capitalize"
  whiteSpace?: "normal" | "nowrap" | "pre" | "pre-wrap"
  wordBreak?: "normal" | "break-all" | "break-word"
  color?: string

  // Background
  backgroundColor?: string
  backgroundImage?: string
  backgroundSize?: string
  backgroundPosition?: string
  backgroundRepeat?: string
  backgroundGradient?: string // Custom: "linear-gradient(...)" or Tailwind class

  // Border
  borderWidth?: string
  borderTopWidth?: string
  borderRightWidth?: string
  borderBottomWidth?: string
  borderLeftWidth?: string
  borderStyle?: "none" | "solid" | "dashed" | "dotted"
  borderColor?: string
  borderRadius?: string
  borderTopLeftRadius?: string
  borderTopRightRadius?: string
  borderBottomRightRadius?: string
  borderBottomLeftRadius?: string

  // Effects
  opacity?: number
  boxShadow?: string
  filter?: string
  backdropFilter?: string
  transform?: string
  transition?: string
  cursor?: string
  mixBlendMode?: string

  // Advanced Effects
  perspective?: string            // e.g. "800px"
  transformOrigin?: string        // e.g. "center center"
  clipPath?: string               // e.g. "circle(50%)", "polygon(...)"
  borderImage?: string            // gradient border: "linear-gradient(...) 1"
  textureOverlay?: string         // noise/grain SVG data URI or preset name

  // Text Effects
  WebkitTextStroke?: string           // e.g. "1px #000" for text outline
  WebkitBackgroundClip?: string       // "text" for gradient text
  WebkitTextFillColor?: string        // "transparent" for gradient text
  textShadow?: string                 // structured text shadow

  // Custom CSS escape hatch
  [key: string]: unknown
}

// ---- Responsive Styles ----
// Keys are breakpoint IDs (e.g., "tablet", "mobile", or custom IDs)

export interface ResponsiveStyles {
  [breakpointId: string]: Partial<NodeStyles>
}

// ---- Interactions ----

export type InteractionTrigger =
  | { type: "click" }
  | { type: "hover" }
  | { type: "scroll-into-view"; threshold?: number }
  | { type: "timer"; delay: number }

export type InteractionAction =
  | { type: "navigate"; url: string; newTab?: boolean }
  | { type: "scroll-to"; targetNodeId: string; smooth?: boolean }
  | { type: "show"; targetNodeId: string }
  | { type: "hide"; targetNodeId: string }
  | { type: "toggle-visibility"; targetNodeId: string }
  | { type: "add-class"; targetNodeId: string; className: string }
  | { type: "remove-class"; targetNodeId: string; className: string }
  | { type: "toggle-class"; targetNodeId: string; className: string }
  | { type: "set-style"; targetNodeId: string; property: string; value: string }
  | { type: "animate"; targetNodeId: string; animation: string; duration?: string }
  | { type: "open-url"; url: string; newTab?: boolean }

export interface Interaction {
  id: string
  trigger: InteractionTrigger
  actions: InteractionAction[]
  enabled?: boolean
}

// ---- Editor Node ----

export interface EditorNode {
  id: string
  type: NodeType
  parentId: string | null // null = root level (section)
  children: string[] // ordered child node IDs
  props: NodeProps // element-specific props
  styles: NodeStyles
  responsiveStyles?: ResponsiveStyles
  tag?: string // HTML tag override (div, section, article, span, etc.)
  className?: string // custom CSS class
  locked?: boolean
  hidden?: boolean
  label?: string // custom display label in navigator

  // Component instance fields
  componentId?: string       // if set, this node is an instance of a saved component
  componentOverrides?: {     // per-child-id overrides for this instance
    [relativeChildId: string]: {
      props?: Partial<NodeProps>
      styles?: Partial<NodeStyles>
    }
  }

  // Layer style link
  layerStyleId?: string      // if set, this node was styled from a layer style preset

  // Interactions chain
  interactions?: Interaction[]
}

// ---- Node Props (element-specific) ----

export interface NodeProps {
  // Text content (heading, text, button)
  text?: string
  richText?: string // HTML rich text content

  // Heading
  level?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6"

  // Image
  src?: string
  alt?: string
  objectFit?: "cover" | "contain" | "fill" | "none"

  // Button / Link
  href?: string
  target?: "_self" | "_blank"
  variant?: "primary" | "secondary" | "outline" | "ghost" | "gradient"
  size?: "sm" | "md" | "lg"

  // Icon
  iconName?: string // Lucide icon name
  iconSize?: number

  // Video
  videoUrl?: string
  videoType?: "youtube" | "vimeo" | "html5" | "gumlet"
  autoplay?: boolean
  muted?: boolean
  loop?: boolean
  posterImage?: string

  // Form
  formFields?: FormField[]
  submitText?: string
  successMessage?: string
  formLayout?: "stacked" | "inline"    // stacked=vertical (default), inline=horizontal row
  formWebhookUrl?: string              // per-form webhook endpoint
  formStepLabels?: string[]            // labels for multi-step form steps (e.g. ["Details", "Preferences", "Confirm"])

  // CSS Grid visual editor props
  gridTemplateColumns?: string   // e.g., "1fr 2fr 1fr"
  gridTemplateRows?: string      // e.g., "auto 1fr auto"
  gridTemplateAreas?: string     // e.g., "'header header' 'sidebar main' 'footer footer'"
  gridNamedAreas?: { name: string; color: string }[]  // Named areas with colors for visual editor

  // Columns preset
  columnsLayout?: string // e.g., "1fr 1fr", "1fr 2fr", "1fr 1fr 1fr"

  // Divider
  dividerStyle?: "solid" | "dashed" | "dotted" | "gradient"

  // Spacer
  spacerHeight?: string

  // Section-specific
  fullWidth?: boolean
  backgroundOverlay?: number // 0-100 opacity
  backgroundPattern?: "none" | "dots" | "grid" | "diagonal"
  stickyNav?: boolean

  // Code Embed
  codeContent?: string // raw HTML/CSS/JS
  codeLanguage?: "html" | "css" | "mixed"

  // Animation — Appear (scroll-triggered entrance)
  animation?: "none" | "fade-in" | "slide-up" | "slide-down" | "slide-left" | "slide-right" | "scale-up" | "scale-down" | "blur-in" | "rotate-in" | "bounce-in" | "gsap-text-reveal" | "gsap-counter" | "gsap-scroll-pin" | "gsap-parallax-deep" | "gsap-stagger-grid"
  animationDuration?: string  // e.g. "0.6s"
  animationDelay?: string     // e.g. "0s"
  animationEasing?: "ease" | "ease-in" | "ease-out" | "ease-in-out" | "linear" | "spring"
  animationStagger?: string   // delay between children e.g. "0.1s"

  // GSAP Animation Props
  gsapScrub?: boolean           // attach animation to scroll progress
  gsapPinDuration?: string      // how long to pin (e.g. "100vh", "500px")
  gsapStaggerPattern?: "linear" | "center" | "edges" | "random"  // stagger direction
  gsapCounterFrom?: number      // counter start value (default 0)
  gsapCounterTo?: number        // counter end value
  gsapCounterSuffix?: string    // e.g. "+", "%", "k"
  gsapTextSplit?: "chars" | "words" | "lines"  // how to split text for reveal

  // Animation — Hover
  hoverScale?: number          // e.g. 1.05
  hoverRotate?: number         // degrees, e.g. 5
  hoverOpacity?: number        // 0-1
  hoverY?: number              // translateY px, e.g. -4
  hoverX?: number              // translateX px
  hoverShadow?: string         // box-shadow on hover
  hoverBackground?: string     // bg color on hover
  hoverColor?: string          // text color on hover
  hoverBorderColor?: string    // border color on hover
  hoverTransition?: string     // e.g. "0.3s" — default transition duration

  // Animation — Tap/Click
  tapScale?: number            // e.g. 0.95
  tapRotate?: number           // degrees
  tapOpacity?: number          // 0-1

  // Scroll Effects
  scrollParallax?: number      // parallax speed factor: -50 to 50 (% of scroll), 0 = off
  scrollRotate?: number        // rotate as you scroll (degrees per 100vh)
  scrollScale?: number         // scale factor at scroll extremes e.g. 0.8
  scrollOpacity?: number       // opacity at top of viewport (fades to 1 at trigger), 0-1
  scrollSticky?: boolean       // make element sticky within parent
  scrollStickyOffset?: string  // top offset for sticky e.g. "80px"

  // Marquee
  marqueeSpeed?: string           // e.g. "30s" — animation duration
  marqueeDirection?: "left" | "right"
  marqueePauseOnHover?: boolean
  marqueeGap?: string             // e.g. "24px"

  // Dropdown
  dropdownTrigger?: boolean       // marks this element as a hover trigger
  dropdownContentId?: string      // ID of the child/sibling node to show on hover
  dropdownPosition?: "below" | "below-left" | "below-right" | "center"

  // Navbar
  logoSrc?: string                // navbar logo image URL
  logoText?: string               // navbar logo text fallback
  logoHref?: string               // logo link (default "/")
  menuItems?: NavMenuItem[]       // inline menu items
  navVariant?: "centered" | "left-logo" | "transparent" | "minimal"
  navSticky?: boolean             // sticky position
  navMobileBreakpoint?: number    // px where hamburger shows (default 768)
  navMobileStyle?: "dropdown" | "sidebar" | "fullscreen"  // mobile menu style
  navMenuId?: string              // link to CMS Navigation model for dynamic menu
  navShowButton?: boolean         // show CTA button in navbar
  navButtonText?: string          // CTA button label (default "Contact")
  navButtonHref?: string          // CTA button link
  navButtonStyle?: "primary" | "outline" | "ghost"  // CTA button visual style
  navButtonBg?: string             // CTA button background color
  navButtonColor?: string          // CTA button text color

  // Template variable binding
  variableBinding?: string         // e.g., "title", "featured_image", "content"
  variableFormat?: string          // e.g., "date:fr", "truncate:100", "uppercase"

  // Note (editor-only annotation)
  noteText?: string
  noteColor?: "yellow" | "blue" | "green" | "pink"

  // Marquee fade gradient
  marqueeFade?: boolean           // show transparent gradient on edges
  marqueeFadeWidth?: string       // e.g. "60px"

  // Video — Gumlet
  // videoType already exists, add "gumlet" as option

  // Locale Selector
  localeLanguages?: { code: string; label: string }[]
  localeStyle?: "dropdown" | "flags" | "pills"

  // Search Bar
  searchPlaceholder?: string
  searchScope?: "pages" | "blog" | "portfolio" | "services" | "all"

  // Cookie Banner
  cookieMessage?: string
  cookieAcceptText?: string
  cookieDeclineText?: string
  cookiePosition?: "bottom" | "bottom-left" | "bottom-right" | "top"
  cookiePolicyUrl?: string

  // Icon family support
  iconFamily?: "lucide" | "custom"

  // Blog Content (detail template)
  showBlogTitle?: boolean
  showBlogImage?: boolean
  showBlogMeta?: boolean
  showBlogContent?: boolean
  showBlogTags?: boolean

  // Portfolio Content (detail template)
  showPortfolioTitle?: boolean
  showPortfolioImage?: boolean
  showPortfolioGallery?: boolean
  showPortfolioDescription?: boolean
  showPortfolioResults?: boolean
  showPortfolioTestimonial?: boolean

  // Service Content (detail template)
  showServiceTitle?: boolean
  showServiceImage?: boolean
  showServiceDescription?: boolean
  showServiceIcon?: boolean

  // Related Content
  relatedModel?: "blog" | "portfolio" | "services"
  relatedBy?: "tags" | "category" | "same-client"
  relatedLimit?: number         // default 3
  relatedLayout?: "grid" | "list"
  relatedShowImage?: boolean
  relatedShowExcerpt?: boolean

  // Lottie Animation
  lottieUrl?: string
  lottieLoop?: boolean
  lottieAutoplay?: boolean
  lottieSpeed?: number

  // Map
  mapMode?: "embed" | "image"
  mapAddress?: string
  mapLat?: number
  mapLng?: number
  mapZoom?: number
  mapStyle?: "roadmap" | "satellite" | "terrain" | "dark"

  // Modal/Popup
  modalTriggerText?: string
  modalTriggerStyle?: "button" | "link" | "icon"
  modalTitle?: string
  modalContent?: string
  modalSize?: "sm" | "md" | "lg" | "full"
  modalPosition?: "center" | "top" | "bottom" | "left" | "right"
  modalCloseOnOverlay?: boolean
  modalShowClose?: boolean
  modalAnimation?: "fade" | "slide-up" | "scale" | "none"

  // Pricing Table
  pricingPlans?: PricingPlan[]
  pricingColumns?: 2 | 3 | 4
  pricingToggle?: boolean
  pricingAnnualDiscount?: number

  // Progress Bar
  progressValue?: number
  progressMax?: number
  progressLabel?: string
  progressShowValue?: boolean
  progressVariant?: "linear" | "circular"
  progressSize?: "sm" | "md" | "lg"
  progressColor?: string
  progressTrackColor?: string
  progressAnimated?: boolean
  progressStriped?: boolean

  // Countdown Timer
  countdownTarget?: string
  countdownFormat?: "full" | "compact" | "minimal"
  countdownShowLabels?: boolean
  countdownLabels?: { days: string; hours: string; minutes: string; seconds: string }
  countdownFinishedText?: string
  countdownSeparator?: string
  countdownStyle?: "cards" | "inline" | "flip"

  // Card style for grid components (blog-list, portfolio-grid, services-list)
  cardStyle?: "bordered" | "minimal" | "shadow" | "overlay" | "horizontal" | "glass"

  // Dynamic data source for components
  dataSource?: DataSource

  // Conditional visibility
  hideOnBreakpoints?: string[]  // Array of breakpoint IDs where element is hidden
  visibilityCondition?: "always" | "hover-parent" | "scroll-visible"

  // Generic key-value for future extensibility
  [key: string]: unknown
}

/** Data source configuration for dynamic components */
export interface DataSource {
  type: "static" | "dynamic"
  model?: "blog" | "portfolio" | "services" | "media" | "testimonials" | "faq"   // CMS model to fetch from
  collectionId?: string                        // custom collection ID (overrides model)
  limit?: number                               // max items to fetch
  sortBy?: "newest" | "oldest" | "title-asc" | "title-desc" | "manual" | "random"
  category?: string                            // filter by category
  featuredOnly?: boolean                       // only show featured items
  folder?: string                              // media folder filter
}

export interface FormField {
  id: string
  type: "text" | "email" | "tel" | "textarea" | "select" | "checkbox" | "number"
  label: string
  placeholder: string
  required: boolean
  options?: string[] // for select
  formStep?: number  // step index for multi-step forms (0-based, default 0)
}

export interface NavMenuItem {
  id: string
  label: string
  href: string
  targetPageId?: string // link to a CMS page
  openInNewTab?: boolean
  children?: NavMenuItem[] // nested dropdowns
  // Mega menu fields
  subtitle?: string
  icon?: string
  description?: string
  isMegaMenu?: boolean
}

export interface PricingPlan {
  name: string
  price: string
  period: string
  description: string
  features: string[]
  buttonText: string
  buttonHref: string
  highlighted: boolean
  badge?: string
}

// ---- Page Document ----

export interface PageDocument {
  version: 2
  rootNodeIds: string[] // top-level section IDs in order
  nodes: Record<string, EditorNode> // flat map of all nodes
  breakpoints?: { id: string; width: number }[] // custom breakpoints (non-base only)
}

// ---- Component Variants ----

export type VariantTrigger = "hover" | "click" | "active" | "focus" | "none"

export interface ComponentVariant {
  id: string
  name: string  // e.g., "Default", "Hover", "Active", "Disabled"
  // Style overrides per node (nodeId -> partial styles)
  styleOverrides: Record<string, Partial<NodeStyles>>
  // Prop overrides per node (nodeId -> partial props)
  propOverrides: Record<string, Record<string, unknown>>
  // When this variant should activate
  trigger: VariantTrigger
  // Transition settings
  transitionDuration: string  // e.g. "300ms"
  transitionEasing: "ease" | "ease-in" | "ease-out" | "ease-in-out" | "linear"
}

// ---- Component Definition ----

export interface ComponentDefinition {
  id: string
  name: string
  description?: string
  category?: string
  icon?: string                    // Lucide icon name
  nodes: Record<string, EditorNode>  // The master node tree
  rootId: string                     // The root node of this component
  thumbnail?: string                 // Preview image URL
  variants?: ComponentVariant[]      // Visual variants with triggers
  createdAt: string
  updatedAt: string
}

// ---- Serialization Helpers ----

export function createPageDocument(): PageDocument {
  return {
    version: 2,
    rootNodeIds: [],
    nodes: {},
  }
}

export function serializePageDocument(doc: PageDocument): string {
  return JSON.stringify(doc)
}

export function deserializePageDocument(json: string): PageDocument {
  try {
    const parsed = JSON.parse(json)
    if (parsed.version === 2) {
      return parsed as PageDocument
    }
    // Not a v2 document — return empty
    return createPageDocument()
  } catch {
    return createPageDocument()
  }
}

// ---- Node Factory ----

export function createNode(
  type: NodeType,
  overrides?: Partial<EditorNode>
): EditorNode {
  // Dynamic import would be circular, use nanoid inline
  const id = overrides?.id || crypto.randomUUID().slice(0, 12)
  return {
    id,
    type,
    parentId: null,
    children: [],
    props: {},
    styles: {},
    ...overrides,
  }
}
