import {
  Navigation,
  Sparkles,
  Type,
  LayoutGrid,
  BarChart3,
  Image,
  MessageSquareQuote,
  DollarSign,
  MousePointerClick,
  HelpCircle,
  Mail,
  Footprints,
  ArrowUpDown,
  Minus,
  SlidersHorizontal,
  Video,
  Wand2,
  Users,
  ListOrdered,
  Table2,
  Building2,
  FileText,
  Newspaper,
  MoveHorizontal,
  LayoutDashboard,
  Columns3,
  Rss,
  Star,
  Tag,
  Play,
  MapPin,
  Code,
  Grid3X3,
  ClipboardList,
  Heading,
  AlignLeft,
  ImageIcon,
  MousePointer2,
  Gem,
  BadgeCheck,
  List,
  Share2,
  Blocks,
  Megaphone,
  PanelTop,
  CreditCard,
  UsersRound,
  Clock,
  Columns,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

// ============================================================
// Block Metadata
// ============================================================

export interface BlockMeta {
  type: string
  label: string
  description: string
  icon: LucideIcon
  variants: string[]
  defaultVariant: string
}

export const BLOCK_REGISTRY: Record<string, BlockMeta> = {
  // ─── Navigation ───
  navbar: {
    type: "navbar",
    label: "Navigation Bar",
    description: "Navigation with logo and links",
    icon: Navigation,
    variants: ["default", "centered", "transparent", "minimal", "pill", "split", "dark", "stacked", "modern", "bordered", "glassmorphism"],
    defaultVariant: "default",
  },

  // ─── Hero ───
  "hero-simple": {
    type: "hero-simple",
    label: "Hero Simple",
    description: "Title, subtitle and call-to-action button",
    icon: Sparkles,
    variants: ["default", "split", "left-aligned", "gradient-mesh", "minimal", "bold", "image-left", "video-bg", "glassmorphism", "wave", "parallax-layers", "startup"],
    defaultVariant: "default",
  },
  "hero-slider": {
    type: "hero-slider",
    label: "Hero Slider",
    description: "Fullscreen image carousel",
    icon: SlidersHorizontal,
    variants: ["carousel", "fade", "parallax"],
    defaultVariant: "carousel",
  },
  "hero-video": {
    type: "hero-video",
    label: "Hero Video",
    description: "Background or embedded video",
    icon: Video,
    variants: ["background", "youtube-embed", "split-video"],
    defaultVariant: "background",
  },
  "hero-animated": {
    type: "hero-animated",
    label: "Hero Animated",
    description: "Gradient, particles or typewriter animations",
    icon: Wand2,
    variants: ["gradient-anime", "particles", "typewriter"],
    defaultVariant: "gradient-anime",
  },

  // ─── Content ───
  "section-text": {
    type: "section-text",
    label: "Text Section",
    description: "Rich text content",
    icon: Type,
    variants: ["default", "two-columns", "with-sidebar"],
    defaultVariant: "default",
  },
  features: {
    type: "features",
    label: "Features",
    description: "Features grid with icons",
    icon: LayoutGrid,
    variants: ["default", "cards", "minimal", "icon-top", "bento", "alternating", "numbered", "horizontal", "highlight", "stacked", "interactive", "gradient-cards"],
    defaultVariant: "default",
  },
  about: {
    type: "about",
    label: "About",
    description: "Team, timeline and story",
    icon: Users,
    variants: ["team", "story", "stats", "timeline"],
    defaultVariant: "team",
  },
  statistics: {
    type: "statistics",
    label: "Statistics",
    description: "Key figures with counters",
    icon: BarChart3,
    variants: ["default", "cards", "minimal", "gradient", "circles", "horizontal", "icon-stats", "counter-cards", "inline", "animated-bar"],
    defaultVariant: "default",
  },
  process: {
    type: "process",
    label: "Process",
    description: "Numbered steps with icons",
    icon: ListOrdered,
    variants: ["timeline", "numbered", "icons"],
    defaultVariant: "numbered",
  },
  "comparison-table": {
    type: "comparison-table",
    label: "Comparison Table",
    description: "Feature comparison",
    icon: Table2,
    variants: ["table", "highlighted", "toggle"],
    defaultVariant: "table",
  },
  gallery: {
    type: "gallery",
    label: "Gallery",
    description: "Image grid",
    icon: Image,
    variants: ["grid", "masonry", "slider"],
    defaultVariant: "grid",
  },

  // ─── Social Proof ───
  testimonials: {
    type: "testimonials",
    label: "Testimonials",
    description: "Client reviews and testimonials",
    icon: MessageSquareQuote,
    variants: ["default", "cards", "carousel", "minimal", "masonry", "large-quote", "sidebar", "avatar-row", "speech-bubble", "logo-testimonial", "video-testimonial", "wall"],
    defaultVariant: "default",
  },
  "client-logos": {
    type: "client-logos",
    label: "Client Logos",
    description: "Partner logos in grid or scrolling",
    icon: Building2,
    variants: ["grid", "carousel", "marquee"],
    defaultVariant: "grid",
  },
  "case-studies": {
    type: "case-studies",
    label: "Case Studies",
    description: "Client case study cards",
    icon: FileText,
    variants: ["card-link", "inline-expandable"],
    defaultVariant: "card-link",
  },
  pricing: {
    type: "pricing",
    label: "Pricing",
    description: "Pricing grid",
    icon: DollarSign,
    variants: ["cards", "comparison", "simple", "gradient", "horizontal", "toggle", "compact", "enterprise", "stacked", "highlight"],
    defaultVariant: "cards",
  },

  // ─── Engagement ───

  cta: {
    type: "cta",
    label: "Call to action",
    description: "Call to action buttons",
    icon: MousePointerClick,
    variants: ["centered", "split", "banner", "gradient", "card", "countdown", "image-cta", "minimal", "full-screen", "animated"],
    defaultVariant: "centered",
  },
  faq: {
    type: "faq",
    label: "FAQ",
    description: "Frequently asked questions accordion",
    icon: HelpCircle,
    variants: ["accordion", "grid", "simple"],
    defaultVariant: "accordion",
  },
  newsletter: {
    type: "newsletter",
    label: "Newsletter",
    description: "Email signup form",
    icon: Newspaper,
    variants: ["inline", "popup", "slide-in"],
    defaultVariant: "inline",
  },
  marquee: {
    type: "marquee",
    label: "Marquee",
    description: "Infinite scrolling text or logos",
    icon: MoveHorizontal,
    variants: ["text", "logos", "mixed"],
    defaultVariant: "text",
  },

  // ─── Portfolio ───
  "portfolio-grid": {
    type: "portfolio-grid",
    label: "Portfolio Grid",
    description: "Dynamic project grid",
    icon: LayoutDashboard,
    variants: ["masonry", "grid", "filterable"],
    defaultVariant: "grid",
  },
  "portfolio-slider": {
    type: "portfolio-slider",
    label: "Portfolio Slider",
    description: "Project slider",
    icon: Columns3,
    variants: ["fullwidth", "cards", "coverflow"],
    defaultVariant: "cards",
  },

  // ─── Blog ───
  "blog-grid": {
    type: "blog-grid",
    label: "Blog Grid",
    description: "Dynamic article grid",
    icon: Rss,
    variants: ["cards-2", "cards-3", "list", "magazine"],
    defaultVariant: "cards-3",
  },
  "blog-featured": {
    type: "blog-featured",
    label: "Featured Post",
    description: "Highlighted article",
    icon: Star,
    variants: ["large-card", "hero", "spotlight"],
    defaultVariant: "large-card",
  },
  "blog-categories": {
    type: "blog-categories",
    label: "Categories",
    description: "Blog tags and categories",
    icon: Tag,
    variants: ["chips", "sidebar", "cloud"],
    defaultVariant: "chips",
  },

  // ─── Contact & Forms ───
  contact: {
    type: "contact",
    label: "Contact",
    description: "Contact form and information",
    icon: Mail,
    variants: ["form-info", "form-only", "split"],
    defaultVariant: "form-info",
  },
  form: {
    type: "form",
    label: "Form",
    description: "Custom form with dynamic fields",
    icon: ClipboardList,
    variants: ["simple", "multi-step", "file-upload"],
    defaultVariant: "simple",
  },

  // ─── Media ───
  "video-embed": {
    type: "video-embed",
    label: "Video Embed",
    description: "YouTube, Vimeo or other video",
    icon: Play,
    variants: ["youtube", "vimeo", "self-hosted"],
    defaultVariant: "youtube",
  },
  map: {
    type: "map",
    label: "Map",
    description: "Google Maps or OpenStreetMap",
    icon: MapPin,
    variants: ["google", "openstreetmap", "static"],
    defaultVariant: "google",
  },

  // ─── Utility ───
  "code-embed": {
    type: "code-embed",
    label: "Code Embed",
    description: "HTML/CSS/JS custom",
    icon: Code,
    variants: ["default", "sandboxed"],
    defaultVariant: "default",
  },
  "bento-grid": {
    type: "bento-grid",
    label: "Bento Grid",
    description: "Asymmetric bento-style grid",
    icon: Grid3X3,
    variants: ["2x2", "3x3", "asymmetric"],
    defaultVariant: "2x2",
  },
  footer: {
    type: "footer",
    label: "Footer",
    description: "Footer with links and social media",
    icon: Footprints,
    variants: ["multi-column", "simple", "minimal", "centered", "split", "dark-gradient", "newsletter", "mega", "wave", "glass"],
    defaultVariant: "multi-column",
  },
  spacer: {
    type: "spacer",
    label: "Spacer",
    description: "Configurable vertical space",
    icon: ArrowUpDown,
    variants: ["default"],
    defaultVariant: "default",
  },
  divider: {
    type: "divider",
    label: "Divider",
    description: "Separator line between sections",
    icon: Minus,
    variants: ["line", "gradient", "dots", "wave", "angle", "curve"],
    defaultVariant: "line",
  },

  // ─── Composable ───
  "custom-section": {
    type: "custom-section",
    label: "Custom Section",
    description: "Composable block with nested elements",
    icon: Blocks,
    variants: ["1-col", "2-col", "3-col", "2-col-wide-left", "2-col-wide-right"],
    defaultVariant: "1-col",
  },

  // ─── Announcement ───
  announcement: {
    type: "announcement",
    label: "Announcement",
    description: "Announcement bar or notification",
    icon: Megaphone,
    variants: ["bar", "banner", "floating"],
    defaultVariant: "bar",
  },

  // ─── Tabs ───
  "tabs-section": {
    type: "tabs-section",
    label: "Tabbed section",
    description: "Content organized in tabs",
    icon: PanelTop,
    variants: ["default", "pills", "underline", "vertical"],
    defaultVariant: "default",
  },

  // ─── Cards ───
  cards: {
    type: "cards",
    label: "Cards",
    description: "Customizable card grid",
    icon: CreditCard,
    variants: ["default", "image-top", "horizontal", "minimal", "gradient", "hover-lift"],
    defaultVariant: "default",
  },

  // ─── Team ───
  team: {
    type: "team",
    label: "Team",
    description: "Team members with photos and roles",
    icon: UsersRound,
    variants: ["grid", "cards", "minimal", "circular"],
    defaultVariant: "grid",
  },

  // ─── Timeline ───
  timeline: {
    type: "timeline",
    label: "Timeline",
    description: "Vertical or horizontal timeline",
    icon: Clock,
    variants: ["vertical", "alternating", "horizontal", "minimal"],
    defaultVariant: "vertical",
  },

  // ─── Elements ───
  "element-heading": {
    type: "element-heading",
    label: "Title",
    description: "Simple heading element with variants",
    icon: Heading,
    variants: ["default", "gradient", "underline", "badge", "highlighted", "outlined"],
    defaultVariant: "default",
  },
  "element-text": {
    type: "element-text",
    label: "Text",
    description: "Text paragraph with variants",
    icon: AlignLeft,
    variants: ["default", "lead", "columns", "dropcap", "quote", "callout"],
    defaultVariant: "default",
  },
  "element-image": {
    type: "element-image",
    label: "Image",
    description: "Single image with visual effects",
    icon: ImageIcon,
    variants: ["default", "rounded", "shadow", "frame", "parallax", "caption"],
    defaultVariant: "default",
  },
  "element-button": {
    type: "element-button",
    label: "Button",
    description: "Action button with variants",
    icon: MousePointer2,
    variants: ["default", "outline", "ghost", "gradient", "pill", "icon-btn"],
    defaultVariant: "default",
  },
  "element-icon": {
    type: "element-icon",
    label: "Icon",
    description: "Icon decorative with background",
    icon: Gem,
    variants: ["default", "circle", "square", "outline-circle", "gradient", "floating"],
    defaultVariant: "default",
  },
  "element-badge": {
    type: "element-badge",
    label: "Badge",
    description: "Badge or status label",
    icon: BadgeCheck,
    variants: ["default", "outline", "gradient", "dot", "counter", "status"],
    defaultVariant: "default",
  },
  "element-list": {
    type: "element-list",
    label: "List",
    description: "Element list with varied styles",
    icon: List,
    variants: ["default", "checkmarks", "numbered", "icons", "timeline", "cards"],
    defaultVariant: "default",
  },
  "element-social": {
    type: "element-social",
    label: "Social media",
    description: "Social media links",
    icon: Share2,
    variants: ["default", "colored", "circle", "square", "text-links", "floating"],
    defaultVariant: "default",
  },

  // ─── Layout ───
  columns: {
    type: "columns",
    label: "Columns",
    description: "Multi-column container for grouping elements",
    icon: Columns,
    variants: ["default", "stack", "sidebar", "asymmetric"],
    defaultVariant: "default",
  },
}

// ============================================================
// Block Categories (9 categories)
// ============================================================

export interface BlockCategory {
  id: string
  label: string
  blocks: string[]
}

export const BLOCK_CATEGORIES: BlockCategory[] = [
  {
    id: "composable",
    label: "Composable",
    blocks: ["custom-section"],
  },
  {
    id: "navigation",
    label: "Navigation",
    blocks: ["navbar", "announcement"],
  },
  {
    id: "hero",
    label: "Hero / Header",
    blocks: ["hero-simple", "hero-slider", "hero-video", "hero-animated"],
  },
  {
    id: "content",
    label: "Content",
    blocks: ["section-text", "features", "about", "statistics", "process", "comparison-table", "gallery", "tabs-section", "cards", "team", "timeline"],
  },
  {
    id: "social-proof",
    label: "Social Proof",
    blocks: ["testimonials", "client-logos", "case-studies", "pricing"],
  },
  {
    id: "engagement",
    label: "Engagement",
    blocks: ["cta", "faq", "newsletter", "marquee"],
  },
  {
    id: "portfolio",
    label: "Portfolio",
    blocks: ["portfolio-grid", "portfolio-slider"],
  },
  {
    id: "blog",
    label: "Blog",
    blocks: ["blog-grid", "blog-featured", "blog-categories"],
  },
  {
    id: "media",
    label: "Media & Forms",
    blocks: ["contact", "form", "video-embed", "map", "code-embed", "bento-grid"],
  },
  {
    id: "layout",
    label: "Layout",
    blocks: ["columns"],
  },
  {
    id: "elements",
    label: "Elements",
    blocks: ["element-heading", "element-text", "element-image", "element-button", "element-icon", "element-badge", "element-list", "element-social"],
  },
  {
    id: "footer",
    label: "Footer / Utility",
    blocks: ["footer", "spacer", "divider"],
  },
]

// Helper to get block metadata
export function getBlockMeta(blockType: string): BlockMeta | undefined {
  return BLOCK_REGISTRY[blockType]
}
