import {
  COMPONENT_LIBRARY,
  buildComponentNodes,
} from "@/lib/component-library"
import type { EditorNode } from "@/types/editor-nodes"

export interface PageLayout {
  id: string
  name: string
  description: string
  sections: string[] // component IDs from COMPONENT_LIBRARY
}

export const PAGE_LAYOUTS: PageLayout[] = [
  // ---- Original layouts ----
  {
    id: "layout-home",
    name: "Home / Landing",
    description: "Full landing page with hero, social proof, features, testimonial, and CTA",
    sections: [
      "comp-navbar",
      "comp-hero-image-banner",
      "comp-logo-ticker",
      "comp-feature-cards",
      "comp-testimonial-large",
      "comp-cta-banner",
      "comp-footer",
    ],
  },
  {
    id: "layout-services",
    name: "Services",
    description: "Showcase services with stats, features, comparison, and CTA",
    sections: [
      "comp-navbar",
      "comp-stats-bar",
      "comp-feature-cards",
      "comp-comparison-table",
      "comp-cta-stats",
      "comp-footer",
    ],
  },
  {
    id: "layout-portfolio",
    name: "Portfolio",
    description: "Featured portfolio project with testimonial and call to action",
    sections: [
      "comp-navbar",
      "comp-single-portfolio",
      "comp-testimonial",
      "comp-cta-banner",
      "comp-footer",
    ],
  },
  {
    id: "layout-blog",
    name: "Blog",
    description: "Latest blog post with newsletter signup",
    sections: [
      "comp-navbar",
      "comp-single-blog",
      "comp-newsletter",
      "comp-footer",
    ],
  },
  {
    id: "layout-about",
    name: "About",
    description: "Company story with timeline, stats, and partner logos",
    sections: [
      "comp-navbar",
      "comp-image-text",
      "comp-timeline",
      "comp-number-stats",
      "comp-logo-grid",
      "comp-footer",
    ],
  },
  {
    id: "layout-contact",
    name: "Contact",
    description: "Simple contact page with CTA section",
    sections: [
      "comp-navbar",
      "comp-cta-download",
      "comp-footer",
    ],
  },

  // ---- New composed page templates ----
  {
    id: "layout-saas-landing",
    name: "SaaS Landing Page",
    description: "Hero with app screenshot, features, pricing, testimonials, and CTA",
    sections: [
      "comp-navbar",
      "comp-hero-saas",
      "comp-social-client-logos",
      "comp-feature-grid",
      "comp-feature-bento-grid",
      "comp-pricing-three-tier",
      "comp-testimonial-grid",
      "comp-content-accordion-faq",
      "comp-cta-simple-banner",
      "comp-footer-multi-column",
    ],
  },
  {
    id: "layout-agency-portfolio",
    name: "Agency Portfolio",
    description: "Portfolio showcase with services, team, and contact form",
    sections: [
      "comp-navbar-cta",
      "comp-hero-portfolio",
      "comp-portfolio-masonry-grid",
      "comp-feature-icon-boxes",
      "comp-content-team-grid",
      "comp-testimonial-logo-quote",
      "comp-form-contact",
      "comp-footer-dark",
    ],
  },
  {
    id: "layout-blog-home",
    name: "Blog Home",
    description: "Featured post, post grid, categories, and newsletter",
    sections: [
      "comp-navbar",
      "comp-blog-featured-post",
      "comp-blog-category-filter",
      "comp-blog-post-grid",
      "comp-cta-newsletter",
      "comp-footer-newsletter",
    ],
  },
  {
    id: "layout-ecommerce-landing",
    name: "E-Commerce Landing",
    description: "Product showcase with reviews, features, and trust signals",
    sections: [
      "comp-announcement-bar",
      "comp-navbar-cta",
      "comp-hero-split-image",
      "comp-ecom-product-grid",
      "comp-feature-alternating",
      "comp-ecom-reviews",
      "comp-social-trust-badges",
      "comp-cta-with-image",
      "comp-footer-multi-column",
    ],
  },
  {
    id: "layout-app-landing",
    name: "App Landing Page",
    description: "App download page with screenshots, features, and pricing",
    sections: [
      "comp-navbar",
      "comp-hero-app-screenshot",
      "comp-social-counter-row",
      "comp-feature-numbered-steps",
      "comp-content-text-image-split",
      "comp-testimonial-rating",
      "comp-pricing-toggle",
      "comp-cta-download-app",
      "comp-footer-simple",
    ],
  },
  {
    id: "layout-corporate",
    name: "Corporate",
    description: "Professional corporate page with services, stats, and team",
    sections: [
      "comp-navbar",
      "comp-hero-centered",
      "comp-content-stats-bar",
      "comp-feature-cards",
      "comp-content-team-grid",
      "comp-testimonial-single",
      "comp-content-blog-cards",
      "comp-cta-stats-banner",
      "comp-footer-multi-column",
    ],
  },
  {
    id: "layout-event",
    name: "Event / Conference",
    description: "Event page with schedule, speakers, pricing, and sponsors",
    sections: [
      "comp-navbar-cta",
      "comp-hero-gradient",
      "comp-content-counter",
      "comp-content-team-grid",
      "comp-content-timeline",
      "comp-pricing-comparison-table",
      "comp-social-client-logos",
      "comp-cta-simple-banner",
      "comp-footer-dark",
    ],
  },
  {
    id: "layout-personal-resume",
    name: "Personal / Resume",
    description: "Personal portfolio with experience timeline, skills, and contact",
    sections: [
      "comp-navbar-transparent",
      "comp-hero-minimal",
      "comp-content-timeline",
      "comp-feature-icon-boxes",
      "comp-content-portfolio-grid",
      "comp-testimonial-carousel",
      "comp-form-contact",
      "comp-footer-minimal",
    ],
  },
  {
    id: "layout-restaurant",
    name: "Restaurant",
    description: "Restaurant page with gallery, menu, reviews, and booking",
    sections: [
      "comp-navbar",
      "comp-hero-centered",
      "comp-content-gallery",
      "comp-feature-grid",
      "comp-testimonial-grid",
      "comp-form-booking",
      "comp-content-logo-grid",
      "comp-footer-simple",
    ],
  },
  {
    id: "layout-real-estate",
    name: "Real Estate",
    description: "Property listings with search, features, testimonials, and contact",
    sections: [
      "comp-navbar-cta",
      "comp-hero-split-image",
      "comp-content-stats-bar",
      "comp-feature-alternating",
      "comp-content-gallery",
      "comp-testimonial-logo-quote",
      "comp-form-contact",
      "comp-footer-multi-column",
    ],
  },
]

/**
 * Build a full page layout by composing multiple component sections.
 * Returns merged nodes and rootNodeIds ready to be used as a PageDocument.
 */
export function buildPageLayout(layoutId: string): {
  nodes: Record<string, EditorNode>
  rootNodeIds: string[]
} {
  const layout = PAGE_LAYOUTS.find((l) => l.id === layoutId)
  if (!layout) {
    return { nodes: {}, rootNodeIds: [] }
  }

  const allNodes: Record<string, EditorNode> = {}
  const allRootIds: string[] = []

  for (const componentId of layout.sections) {
    const component = COMPONENT_LIBRARY.find((c) => c.id === componentId)
    if (!component) continue

    const { nodes, rootNodeIds } = buildComponentNodes(component)
    Object.assign(allNodes, nodes)
    allRootIds.push(...rootNodeIds)
  }

  return { nodes: allNodes, rootNodeIds: allRootIds }
}
