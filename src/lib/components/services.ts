// ============================================================
// Services — 4 components (dynamic)
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, SECTION_RESPONSIVE, HEADING_RESPONSIVE } from "./_helpers"

// ============================================================
// 1. Services Grid — Heading + subtitle + dynamic services-list (grid, 6 items)
// ============================================================

const servicesGrid: ComponentDefinition = {
  id: "comp-services-grid",
  name: "Services Grid",
  category: "services",
  description: "Section with heading, subtitle, and a dynamic grid of services from admin",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), listId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Services Grid"),

      [cId]: mkNode(cId, "container", sId, [headId, descId, listId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, textAlign: "center",
      }, { text: "Our Services", level: "h2", animation: "slide-up" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, textAlign: "center", maxWidth: "600px",
      }, { text: "We offer a comprehensive range of services to help your business grow and succeed online.", animation: "slide-up", animationDelay: "100ms" }),

      [listId]: mkNode(listId, "services-list", cId, [], {
        width: "100%",
      }, {
        servicesDynamic: true,
        servicesLayout: "grid",
        servicesLimit: 6,
        servicesSort: "manual",
        servicesShowIcon: true,
        servicesShowImage: false,
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. Services Cards — Dark background + heading + dynamic services-list (cards, 6)
// ============================================================

const servicesCards: ComponentDefinition = {
  id: "comp-services-cards",
  name: "Services Cards (Dark)",
  category: "services",
  description: "Dark section with heading and dynamic service cards from admin with cover images",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), listId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Services Cards"),

      [cId]: mkNode(cId, "container", sId, [headId, descId, listId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.textLight, textAlign: "center",
      }, { text: "What We Do", level: "h2", animation: "slide-up" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)",
        textAlign: "center", maxWidth: "600px",
      }, { text: "From strategy to execution, we deliver results that matter.", animation: "slide-up", animationDelay: "100ms" }),

      [listId]: mkNode(listId, "services-list", cId, [], {
        width: "100%",
      }, {
        servicesDynamic: true,
        servicesLayout: "cards",
        servicesLimit: 6,
        servicesSort: "manual",
        servicesShowIcon: true,
        servicesShowImage: true,
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. Services Featured — Single featured service highlight
// ============================================================

const servicesFeatured: ComponentDefinition = {
  id: "comp-services-featured",
  name: "Featured Service",
  category: "services",
  description: "Highlight a single featured service from admin with full details",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), listId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Featured Service"),

      [cId]: mkNode(cId, "container", sId, [headId, descId, listId], {
        display: "flex", flexDirection: "column", maxWidth: "800px", width: "100%",
        gap: "40px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, textAlign: "center",
      }, { text: "Our Specialty", level: "h2", animation: "slide-up" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, textAlign: "center", maxWidth: "560px",
      }, { text: "This is what we do best.", animation: "slide-up", animationDelay: "100ms" }),

      [listId]: mkNode(listId, "services-list", cId, [], {
        width: "100%",
      }, {
        servicesDynamic: true,
        servicesLayout: "cards",
        servicesLimit: 1,
        servicesSort: "manual",
        servicesFeatured: true,
        servicesShowIcon: true,
        servicesShowImage: true,
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 4. Services Icon List — Heading + dynamic services-list (list layout with icons)
// ============================================================

const servicesIconList: ComponentDefinition = {
  id: "comp-services-icon-list",
  name: "Services Icon List",
  category: "services",
  description: "Vertical list of services from admin with icons and descriptions",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), listId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Services Icon List"),

      [cId]: mkNode(cId, "container", sId, [headId, descId, listId], {
        display: "flex", flexDirection: "column", maxWidth: "900px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, textAlign: "center",
      }, { text: "How We Help", level: "h2", animation: "slide-up" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, textAlign: "center", maxWidth: "560px",
      }, { text: "Explore our full range of professional services tailored for your needs.", animation: "slide-up", animationDelay: "100ms" }),

      [listId]: mkNode(listId, "services-list", cId, [], {
        width: "100%",
      }, {
        servicesDynamic: true,
        servicesLayout: "list",
        servicesLimit: 8,
        servicesSort: "manual",
        servicesShowIcon: true,
        servicesShowImage: false,
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Export
// ============================================================

export const servicesComponents: ComponentDefinition[] = [
  servicesGrid,
  servicesCards,
  servicesFeatured,
  servicesIconList,
]
