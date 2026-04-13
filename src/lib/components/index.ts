// ============================================================
// Component Library Index — Aggregates all category modules
// ============================================================

export type { ComponentDefinition, ComponentCategory, NodeMap } from "./_helpers"
export { uid, N, ND, FONT, FONT_HEADING, mkNode, collect, makeDarkNodes } from "./_helpers"

import { navigationComponents } from "./navigation"
import { heroComponents } from "./hero"
import { featuresComponents } from "./features"
import { testimonialsComponents } from "./testimonials"
import { ctaComponents } from "./cta"
import { pricingComponents } from "./pricing"
import { contentComponents } from "./content"
import { headersComponents } from "./headers"
import { footersComponents } from "./footers"
import { blogComponents } from "./blog"
import { portfolioComponents } from "./portfolio"
import { servicesComponents } from "./services"
import { formsComponents } from "./forms"
import { ecommerceComponents } from "./ecommerce"
import { socialProofComponents } from "./social-proof"
import { utilityComponents } from "./utility"
import { teamComponents } from "./team"
import { contactComponents } from "./contact"
import { galleryComponents } from "./gallery"
import { timelineComponents } from "./timeline"
import { faqComponents } from "./faq"
import { tabsSectionComponents } from "./tabs-section"
import { miscComponents } from "./misc"
import { showcaseComponents } from "./showcase"

import type { ComponentDefinition, ComponentCategory } from "./_helpers"

/** All new components from category modules (does NOT include legacy components from component-library.ts) */
export const NEW_COMPONENTS: ComponentDefinition[] = [
  ...navigationComponents,
  ...heroComponents,
  ...featuresComponents,
  ...testimonialsComponents,
  ...ctaComponents,
  ...pricingComponents,
  ...contentComponents,
  ...headersComponents,
  ...footersComponents,
  ...blogComponents,
  ...portfolioComponents,
  ...servicesComponents,
  ...formsComponents,
  ...ecommerceComponents,
  ...socialProofComponents,
  ...utilityComponents,
  ...teamComponents,
  ...contactComponents,
  ...galleryComponents,
  ...timelineComponents,
  ...faqComponents,
  ...tabsSectionComponents,
  ...miscComponents,
  ...showcaseComponents,
]

/** All new categories introduced by the module expansion */
export const NEW_CATEGORIES: { key: ComponentCategory | "all"; label: string }[] = [
  { key: "hero", label: "Hero" },
  { key: "features", label: "Features" },
  { key: "testimonials", label: "Testimonials" },
  { key: "pricing", label: "Pricing" },
  { key: "headers", label: "Headers" },
  { key: "footers", label: "Footers" },
  { key: "blog", label: "Blog" },
  { key: "portfolio", label: "Portfolio" },
  { key: "services", label: "Services" },
  { key: "forms", label: "Forms" },
  { key: "ecommerce", label: "E-Commerce" },
  { key: "utility", label: "Utility" },
  { key: "team", label: "Team" },
  { key: "contact", label: "Contact" },
  { key: "gallery", label: "Gallery" },
  { key: "timeline", label: "Timeline" },
  { key: "faq", label: "FAQ" },
  { key: "tabs", label: "Tabs" },
  { key: "misc", label: "Misc" },
  { key: "layouts", label: "Page Layouts" },
]
