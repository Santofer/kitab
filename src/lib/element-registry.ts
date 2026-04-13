// ============================================================
// Element Registry — Metadata for all primitive element types
// ============================================================

import {
  Layout,
  Box,
  Columns3,
  Grid3X3,
  Heading1,
  Type,
  ImageIcon,
  MousePointer2,
  Smile,
  PlayCircle,
  Minus,
  MoveVertical,
  Link2,
  FileText,
  AlignHorizontalJustifyCenter,
  Code2,
  Rows3,
  Navigation,
  StickyNote,
  Globe,
  Search,
  Cookie,
  Newspaper,
  GalleryVerticalEnd,
  Briefcase,
  ListCollapse,
  SquareKanban,
  Share2,
  Hash,
  BookOpen,
  FolderOpen,
  Wrench,
  Film,
  GalleryHorizontalEnd,
  MapPin,
  Maximize2,
  CreditCard,
  BarChart3,
  Timer,
  Link as LinkIcon,
  Activity,
} from "lucide-react"
import type { NodeType, NodeStyles, NodeProps } from "@/types/editor-nodes"
import type { LucideIcon } from "lucide-react"

// ---- Element Metadata ----

export interface ElementMeta {
  type: NodeType
  label: string
  icon: LucideIcon
  category: ElementCategory
  description: string
  isContainer: boolean // Can contain children?
  allowedChildren?: NodeType[] // Restrict child types (empty = all)
  allowedParents?: NodeType[] // Restrict parent types (empty = all)
  defaultProps: NodeProps
  defaultStyles: NodeStyles
  canInlineEdit?: boolean // Supports direct text editing on canvas
}

export type ElementCategory =
  | "layout"
  | "basic"
  | "media"
  | "form"
  | "utility"
  | "dynamic"
  | "interactive"
  | "template"

// ---- Registry ----

export const ELEMENT_REGISTRY: Record<NodeType, ElementMeta> = {
  // === LAYOUT ===
  section: {
    type: "section",
    label: "Frame",
    icon: Layout,
    category: "layout",
    description: "Full-width page frame",
    isContainer: true,
    allowedParents: [], // Only root level
    defaultProps: {
      fullWidth: true,
    },
    defaultStyles: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      width: "100%",
      paddingTop: "80px",
      paddingBottom: "80px",
      paddingLeft: "24px",
      paddingRight: "24px",
      position: "relative",
      overflow: "hidden",
    },
  },

  container: {
    type: "container",
    label: "Container",
    icon: Box,
    category: "layout",
    description: "Constrained-width inner container",
    isContainer: true,
    defaultProps: {},
    defaultStyles: {
      display: "flex",
      flexDirection: "column",
      width: "100%",
      maxWidth: "1280px",
      gap: "24px",
    },
  },

  flex: {
    type: "flex",
    label: "Stack",
    icon: AlignHorizontalJustifyCenter,
    category: "layout",
    description: "Horizontal or vertical stack",
    isContainer: true,
    defaultProps: { galleryLightbox: false },
    defaultStyles: {
      display: "flex",
      flexDirection: "row",
      alignItems: "center",
      gap: "16px",
      width: "100%",
    },
  },

  grid: {
    type: "grid",
    label: "Grid",
    icon: Grid3X3,
    category: "layout",
    description: "CSS grid layout",
    isContainer: true,
    defaultProps: { galleryLightbox: false },
    defaultStyles: {
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: "24px",
      width: "100%",
    },
  },

  columns: {
    type: "columns",
    label: "Columns",
    icon: Columns3,
    category: "layout",
    description: "Preset column layout",
    isContainer: true,
    defaultProps: {
      columnsLayout: "1fr 1fr",
    },
    defaultStyles: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "32px",
      width: "100%",
    },
  },

  marquee: {
    type: "marquee",
    label: "Marquee",
    icon: Rows3,
    category: "layout",
    description: "Infinite horizontal scrolling ticker",
    isContainer: true,
    defaultProps: {
      marqueeSpeed: "30s",
      marqueeDirection: "left",
      marqueePauseOnHover: true,
      marqueeGap: "24px",
    },
    defaultStyles: {
      width: "100%",
      overflow: "hidden",
      display: "flex",
      alignItems: "center",
    },
  },

  // === BASIC ===
  heading: {
    type: "heading",
    label: "Heading",
    icon: Heading1,
    category: "basic",
    description: "Title text (H1-H6)",
    isContainer: false,
    canInlineEdit: true,
    defaultProps: {
      text: "Your heading here",
      level: "h2",
    },
    defaultStyles: {
      fontFamily: "'Inter', sans-serif",
      fontSize: "36px",
      fontWeight: "700",
      lineHeight: "1.2",
      letterSpacing: "-0.02em",
      color: "inherit",
    },
  },

  text: {
    type: "text",
    label: "Text",
    icon: Type,
    category: "basic",
    description: "Paragraph text",
    isContainer: false,
    canInlineEdit: true,
    defaultProps: {
      text: "Start typing your content here. Click to edit this text directly on the canvas.",
    },
    defaultStyles: {
      fontFamily: "'Inter', sans-serif",
      fontSize: "16px",
      fontWeight: "400",
      lineHeight: "1.6",
      color: "inherit",
      opacity: 0.8,
    },
  },

  image: {
    type: "image",
    label: "Image",
    icon: ImageIcon,
    category: "basic",
    description: "Image element",
    isContainer: false,
    defaultProps: {
      src: "",
      alt: "Image",
      objectFit: "cover",
    },
    defaultStyles: {
      width: "100%",
      height: "auto",
      borderRadius: "8px",
      overflow: "hidden",
    },
  },

  button: {
    type: "button",
    label: "Button",
    icon: MousePointer2,
    category: "basic",
    description: "Call-to-action button",
    isContainer: false,
    canInlineEdit: true,
    defaultProps: {
      text: "Get Started",
      href: "#",
      variant: "primary",
      size: "md",
    },
    defaultStyles: {
      fontSize: "14px",
      fontWeight: "500",
      backgroundColor: "#18181b",
      color: "#ffffff",
      borderRadius: "8px",
    },
  },

  icon: {
    type: "icon",
    label: "Icon",
    icon: Smile,
    category: "basic",
    description: "Lucide icon",
    isContainer: false,
    defaultProps: {
      iconName: "star",
      iconSize: 24,
    },
    defaultStyles: {
      color: "inherit",
    },
  },

  // === MEDIA ===
  video: {
    type: "video",
    label: "Video",
    icon: PlayCircle,
    category: "media",
    description: "Video embed or HTML5 video",
    isContainer: false,
    defaultProps: {
      videoUrl: "",
      videoType: "youtube",
      autoplay: false,
      muted: true,
      loop: false,
    },
    defaultStyles: {
      width: "100%",
      aspectRatio: "16/9",
      borderRadius: "12px",
      overflow: "hidden",
    },
  },

  gallery: {
    type: "gallery",
    label: "Gallery",
    icon: GalleryHorizontalEnd,
    category: "media",
    description: "Image gallery with slider, grid, masonry modes",
    isContainer: false,
    defaultProps: {
      galleryMode: "slider",
      galleryImages: [
        { src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800", alt: "Mountain landscape" },
        { src: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800", alt: "Nature valley" },
        { src: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=800", alt: "Forest path" },
        { src: "https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=800", alt: "Waterfall" },
      ],
      autoSlide: false,
      showArrows: true,
      showDots: true,
      showThumbnails: false,
      loop: true,
      lightbox: true,
      gridColumns: 3,
      querySource: "manual",
    },
    defaultStyles: {
      width: "100%",
      borderRadius: "12px",
      overflow: "hidden",
    },
  },

  lottie: {
    type: "lottie",
    label: "Lottie",
    icon: Film,
    category: "media",
    description: "Lottie JSON animation",
    isContainer: false,
    defaultProps: {
      lottieLoop: true,
      lottieAutoplay: true,
      lottieSpeed: 1,
    },
    defaultStyles: {
      width: "300px",
      height: "300px",
    },
  },

  // === UTILITY ===
  divider: {
    type: "divider",
    label: "Divider",
    icon: Minus,
    category: "utility",
    description: "Horizontal divider line",
    isContainer: false,
    defaultProps: {
      dividerStyle: "solid",
    },
    defaultStyles: {
      width: "100%",
      borderTopWidth: "1px",
      borderStyle: "solid",
      borderColor: "rgba(0,0,0,0.1)",
      marginTop: "16px",
      marginBottom: "16px",
    },
  },

  spacer: {
    type: "spacer",
    label: "Spacer",
    icon: MoveVertical,
    category: "utility",
    description: "Vertical spacing",
    isContainer: false,
    defaultProps: {
      spacerHeight: "48px",
    },
    defaultStyles: {
      width: "100%",
      height: "48px",
    },
  },

  "link-block": {
    type: "link-block",
    label: "Link Block",
    icon: Link2,
    category: "utility",
    description: "Wraps children in a link",
    isContainer: true,
    defaultProps: {
      href: "#",
      target: "_self",
    },
    defaultStyles: {
      display: "block",
      textDecoration: "none",
      color: "inherit",
      cursor: "pointer",
    },
  },

  // === FORM ===
  form: {
    type: "form",
    label: "Form",
    icon: FileText,
    category: "form",
    description: "Contact or data collection form",
    isContainer: false,
    defaultProps: {
      formFields: [
        {
          id: "name",
          type: "text",
          label: "Name",
          placeholder: "Your name",
          required: true,
        },
        {
          id: "email",
          type: "email",
          label: "Email",
          placeholder: "your@email.com",
          required: true,
        },
        {
          id: "message",
          type: "textarea",
          label: "Message",
          placeholder: "Your message...",
          required: false,
        },
      ],
      submitText: "Send",
      successMessage: "Thank you! We'll get back to you soon.",
    },
    defaultStyles: {
      width: "100%",
      maxWidth: "480px",
    },
  },

  // === CODE / EMBED ===
  "code-embed": {
    type: "code-embed",
    label: "Code Embed",
    icon: Code2,
    category: "media",
    description: "Custom HTML/CSS/JS embed",
    isContainer: false,
    defaultProps: {
      codeContent: "",
      codeLanguage: "html",
    },
    defaultStyles: {
      width: "100%",
      minHeight: "60px",
      borderRadius: "8px",
      overflow: "hidden",
    },
  },

  // === NAVIGATION ===
  navbar: {
    type: "navbar",
    label: "Navbar",
    icon: Navigation,
    category: "layout",
    description: "Navigation bar with logo and menu",
    isContainer: false,
    defaultProps: {
      logoText: "Mon Site",
      logoHref: "/",
      navVariant: "left-logo",
      navSticky: true,
      navMobileStyle: "sidebar",
      navMode: "dynamic",
      menuItems: [
        { id: "1", label: "Accueil", href: "/" },
        { id: "2", label: "Services", href: "/services" },
        { id: "3", label: "Portfolio", href: "/portfolio" },
        { id: "4", label: "Contact", href: "/contact" },
      ],
    },
    defaultStyles: {
      width: "100%",
      backgroundColor: "#ffffff",
    },
  },

  // === ANNOTATIONS ===
  note: {
    type: "note",
    label: "Note",
    icon: StickyNote,
    category: "utility",
    description: "Editor-only annotation (not visible publicly)",
    isContainer: false,
    defaultProps: {
      noteText: "Add a note here...",
      noteColor: "yellow",
    },
    defaultStyles: {
      width: "auto",
    },
  },

  // === LOCALE / I18N ===
  "locale-selector": {
    type: "locale-selector",
    label: "Language Selector",
    icon: Globe,
    category: "utility",
    description: "Language/locale switcher for multilingual sites",
    isContainer: false,
    defaultProps: {
      localeLanguages: [
        { code: "fr", label: "Fran\u00e7ais" },
        { code: "en", label: "English" },
      ],
      localeStyle: "dropdown",
    },
    defaultStyles: {},
  },

  // === SEARCH ===
  "search-bar": {
    type: "search-bar",
    label: "Search Bar",
    icon: Search,
    category: "utility",
    description: "Search pages, blog, portfolio and services",
    isContainer: false,
    defaultProps: {
      searchPlaceholder: "Search...",
      searchScope: "all",
    },
    defaultStyles: {
      width: "100%",
      maxWidth: "480px",
    },
  },

  // === COOKIE BANNER ===
  "cookie-banner": {
    type: "cookie-banner",
    label: "Cookie Banner",
    icon: Cookie,
    category: "utility",
    description: "GDPR cookie consent banner",
    isContainer: false,
    defaultProps: {
      cookieMessage: "We use cookies to improve your experience. By continuing, you agree to our cookie policy.",
      cookieAcceptText: "Accept",
      cookieDeclineText: "Decline",
      cookiePosition: "bottom",
      cookiePolicyUrl: "",
    },
    defaultStyles: {
      width: "100%",
    },
  },

  // === DYNAMIC CONTENT ===
  "blog-list": {
    type: "blog-list",
    label: "Blog List",
    icon: Newspaper,
    category: "dynamic",
    description: "Display blog posts from your site",
    isContainer: false,
    defaultProps: {
      blogLayout: "grid",
      blogLimit: 6,
      blogShowExcerpt: true,
      blogShowImage: true,
      blogShowDate: true,
      blogSort: "newest",
      blogCategory: "",
      blogFeatured: false,
      cardAspectRatio: "16/9",
      cardBorderRadius: "lg",
      cardBorderWidth: "1",
      cardBgColor: "",
      titleSize: "base",
    },
    defaultStyles: {
      width: "100%",
    },
  },

  "portfolio-grid": {
    type: "portfolio-grid",
    label: "Portfolio Grid",
    icon: GalleryVerticalEnd,
    category: "dynamic",
    description: "Showcase portfolio projects",
    isContainer: false,
    defaultProps: {
      portfolioLayout: "grid",
      portfolioLimit: 6,
      portfolioShowDescription: true,
      portfolioSort: "manual",
      portfolioCategory: "",
      portfolioFeatured: false,
      cardAspectRatio: "4/3",
      cardBorderRadius: "lg",
      cardBorderWidth: "1",
      cardBgColor: "",
      titleSize: "base",
    },
    defaultStyles: {
      width: "100%",
    },
  },

  "services-list": {
    type: "services-list",
    label: "Services",
    icon: Briefcase,
    category: "dynamic",
    description: "Display your services or offerings",
    isContainer: false,
    defaultProps: {
      servicesDynamic: true,
      servicesLayout: "grid",
      servicesLimit: 6,
      servicesSort: "manual",
      servicesCategory: "",
      servicesFeatured: false,
      servicesShowImage: false,
      servicesShowIcon: true,
      cardAspectRatio: "16/9",
      cardBorderRadius: "lg",
      cardBorderWidth: "1",
      cardBgColor: "",
      titleSize: "lg",
      serviceItems: [
        { id: "s1", title: "Web Design", description: "Beautiful, responsive websites tailored to your brand.", icon: "palette" },
        { id: "s2", title: "Development", description: "Custom web applications built with modern technologies.", icon: "code" },
        { id: "s3", title: "SEO", description: "Optimize your site for search engines and increase traffic.", icon: "search" },
      ],
    },
    defaultStyles: {
      width: "100%",
    },
  },

  "accordion": {
    type: "accordion",
    label: "Accordion",
    icon: ListCollapse,
    category: "interactive",
    description: "Collapsible content sections",
    isContainer: false,
    defaultProps: {
      accordionItems: [
        { id: "a1", title: "What is this?", content: "This is a collapsible accordion section. Click to expand or collapse." },
        { id: "a2", title: "How does it work?", content: "Each item can be expanded independently to reveal its content." },
        { id: "a3", title: "Can I customize it?", content: "Yes, add or remove items and change their content via the props panel." },
      ],
      accordionMultiple: true,
    },
    defaultStyles: {
      width: "100%",
    },
  },

  "tabs": {
    type: "tabs",
    label: "Tabs",
    icon: SquareKanban,
    category: "interactive",
    description: "Tabbed content container",
    isContainer: false,
    defaultProps: {
      tabItems: [
        { id: "t1", label: "Tab 1", content: "Content for the first tab. Click on other tabs to switch." },
        { id: "t2", label: "Tab 2", content: "Content for the second tab. Customize labels and content in the props panel." },
        { id: "t3", label: "Tab 3", content: "Content for the third tab. Add or remove tabs as needed." },
      ],
    },
    defaultStyles: {
      width: "100%",
    },
  },

  "social-icons": {
    type: "social-icons",
    label: "Social Icons",
    icon: Share2,
    category: "utility",
    description: "Row of social media link icons",
    isContainer: false,
    defaultProps: {
      socialLinks: [
        { id: "1", platform: "twitter", url: "https://twitter.com" },
        { id: "2", platform: "github", url: "https://github.com" },
        { id: "3", platform: "linkedin", url: "https://linkedin.com" },
      ],
      socialIconSize: 20,
      socialGap: "12px",
    },
    defaultStyles: {},
  },

  counter: {
    type: "counter",
    label: "Counter",
    icon: Hash,
    category: "interactive",
    description: "Animated number counter that counts up on scroll",
    isContainer: false,
    defaultProps: {
      counterTarget: 100,
      counterDuration: 2000,
      counterPrefix: "",
      counterSuffix: "",
    },
    defaultStyles: {
      fontFamily: "'Inter', sans-serif",
      fontSize: "48px",
      fontWeight: "700",
      lineHeight: "1.2",
      color: "inherit",
      textAlign: "center",
    },
  },

  // === TEMPLATE CONTENT SLOTS ===
  "blog-content": {
    type: "blog-content",
    label: "Blog Post Content",
    icon: BookOpen,
    category: "template",
    description: "Renders current blog post data (for detail templates)",
    isContainer: false,
    defaultProps: {
      showBlogTitle: true,
      showBlogImage: true,
      showBlogMeta: true,
      showBlogContent: true,
      showBlogTags: true,
    },
    defaultStyles: {
      width: "100%",
      maxWidth: "768px",
    },
  },

  "portfolio-content": {
    type: "portfolio-content",
    label: "Portfolio Project Content",
    icon: FolderOpen,
    category: "template",
    description: "Renders current portfolio project data (for detail templates)",
    isContainer: false,
    defaultProps: {
      showPortfolioTitle: true,
      showPortfolioImage: true,
      showPortfolioGallery: true,
      showPortfolioDescription: true,
      showPortfolioResults: true,
      showPortfolioTestimonial: true,
    },
    defaultStyles: {
      width: "100%",
      maxWidth: "1024px",
    },
  },

  "service-content": {
    type: "service-content",
    label: "Service Content",
    icon: Wrench,
    category: "template",
    description: "Renders current service data (for detail templates)",
    isContainer: false,
    defaultProps: {
      showServiceTitle: true,
      showServiceImage: true,
      showServiceDescription: true,
      showServiceIcon: true,
    },
    defaultStyles: {
      width: "100%",
      maxWidth: "768px",
    },
  },

  "related-content": {
    type: "related-content",
    label: "Related Content",
    icon: LinkIcon,
    category: "template",
    description: "Shows related posts/projects/services dynamically",
    isContainer: false,
    defaultProps: {
      relatedModel: "blog",
      relatedBy: "tags",
      relatedLimit: 3,
      relatedLayout: "grid",
      relatedShowImage: true,
      relatedShowExcerpt: true,
    },
    defaultStyles: {
      width: "100%",
    },
  },

  // === MAP ===
  map: {
    type: "map",
    label: "Map",
    icon: MapPin,
    category: "media",
    description: "Embedded map (OpenStreetMap)",
    isContainer: false,
    defaultProps: {
      mapMode: "embed",
      mapAddress: "New York, NY",
      mapLat: 40.7128,
      mapLng: -74.006,
      mapZoom: 14,
      mapStyle: "roadmap",
    },
    defaultStyles: {
      width: "100%",
      height: "400px",
      borderRadius: "12px",
      overflow: "hidden",
    },
  },

  // === MODAL / POPUP ===
  modal: {
    type: "modal",
    label: "Modal",
    icon: Maximize2,
    category: "interactive",
    description: "Overlay popup with trigger button",
    isContainer: false,
    defaultProps: {
      modalTriggerText: "Open Modal",
      modalTriggerStyle: "button",
      modalTitle: "Modal Title",
      modalContent: "Modal content goes here. Edit this in the props panel.",
      modalSize: "md",
      modalPosition: "center",
      modalCloseOnOverlay: true,
      modalShowClose: true,
      modalAnimation: "fade",
    },
    defaultStyles: {},
  },

  // === PRICING TABLE ===
  "pricing-table": {
    type: "pricing-table",
    label: "Pricing Table",
    icon: CreditCard,
    category: "interactive",
    description: "Pricing comparison cards",
    isContainer: false,
    defaultProps: {
      pricingColumns: 3,
      pricingToggle: false,
      pricingAnnualDiscount: 20,
    },
    defaultStyles: {
      width: "100%",
    },
  },

  // === PROGRESS BAR ===
  "progress-bar": {
    type: "progress-bar",
    label: "Progress Bar",
    icon: BarChart3,
    category: "basic",
    description: "Linear or circular progress indicator",
    isContainer: false,
    defaultProps: {
      progressValue: 65,
      progressMax: 100,
      progressLabel: "Progress",
      progressShowValue: true,
      progressVariant: "linear",
      progressSize: "md",
      progressColor: "#3b82f6",
      progressTrackColor: "#e5e7eb",
      progressAnimated: true,
      progressStriped: false,
    },
    defaultStyles: {
      width: "100%",
    },
  },

  // === COUNTDOWN TIMER ===
  countdown: {
    type: "countdown",
    label: "Countdown",
    icon: Timer,
    category: "interactive",
    description: "Countdown timer to a target date",
    isContainer: false,
    defaultProps: {
      countdownFormat: "full",
      countdownShowLabels: true,
      countdownLabels: { days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds" },
      countdownFinishedText: "Time's up!",
      countdownSeparator: ":",
      countdownStyle: "cards",
    },
    defaultStyles: {},
  },

  "scroll-progress": {
    type: "scroll-progress",
    label: "Scroll Progress",
    icon: Activity,
    category: "interactive",
    description: "Fixed progress bar that fills based on scroll position",
    isContainer: false,
    defaultProps: {
      progressColor: "#3b82f6",
      progressHeight: "4px",
      progressPosition: "top",
      progressTrackColor: "transparent",
    },
    defaultStyles: {
      height: "4px",
    },
  },

}

// ---- Helpers ----

export function getElementMeta(type: NodeType): ElementMeta {
  return ELEMENT_REGISTRY[type]
}

export function getElementsByCategory(category: ElementCategory): ElementMeta[] {
  return Object.values(ELEMENT_REGISTRY).filter((m) => m.category === category)
}

export const ELEMENT_CATEGORIES: { key: ElementCategory; label: string }[] = [
  { key: "layout", label: "Layout" },
  { key: "basic", label: "Content" },
  { key: "media", label: "Media" },
  { key: "dynamic", label: "Dynamic" },
  { key: "utility", label: "Utility" },
  { key: "interactive", label: "Interactive" },
  { key: "form", label: "Form" },
  { key: "template", label: "Templates" },
]
