// ============================================================
// Utility Components — Dividers, spacers, back to top, skeleton, empty state, error state
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, SECTION_RESPONSIVE, HEADING_RESPONSIVE, GRID_RESPONSIVE_3COL, GRID_RESPONSIVE_2COL } from "./_helpers"

// ============================================================
// 1. Divider Styles
// ============================================================

const utilityDividerStyles: ComponentDefinition = {
  id: "comp-util-divider-styles",
  name: "Divider Styles",
  category: "utility",
  description: "Showcase of different divider styles: solid, dashed, dotted, gradient",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid()
    const dividers: { label: string; style: "solid" | "dashed" | "dotted" | "gradient" }[] = [
      { label: "Solid", style: "solid" },
      { label: "Dashed", style: "dashed" },
      { label: "Dotted", style: "dotted" },
      { label: "Gradient", style: "solid" },
    ]
    const dividerIds = dividers.map(() => ({ wrap: uid(), label: uid(), div: uid() }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Divider Styles"),

      [cId]: mkNode(cId, "container", sId, [headId, ...dividerIds.map((d) => d.wrap)], {
        display: "flex", flexDirection: "column", maxWidth: "720px", width: "100%",
        gap: "32px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "28px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: "Divider Styles", level: "h3", animation: "slide-up" }),
    }

    dividers.forEach((divider, i) => {
      const { wrap, label, div } = dividerIds[i]
      nodes[wrap] = mkNode(wrap, "flex", cId, [label, div], {
        display: "flex", flexDirection: "column", gap: "12px", width: "100%",
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })
      nodes[label] = mkNode(label, "text", wrap, [], {
        fontSize: "13px", fontWeight: "500", fontFamily: FONT, color: N.textMuted,
        textTransform: "uppercase", letterSpacing: "0.05em",
      }, { text: divider.label })

      if (divider.label === "Gradient") {
        // Gradient divider uses a flex with background gradient
        nodes[div] = mkNode(div, "flex", wrap, [], {
          width: "100%", height: "1px",
          background: `linear-gradient(to right, transparent, ${N.text}, transparent)`,
        })
      } else {
        nodes[div] = mkNode(div, "divider", wrap, [], {
          width: "100%",
        }, { dividerStyle: divider.style })
      }
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. Spacer Variants
// ============================================================

const utilitySpacerVariants: ComponentDefinition = {
  id: "comp-util-spacer-variants",
  name: "Spacer Variants",
  category: "utility",
  description: "Visual spacer demos: small, medium, and large spacers between colored sections",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid()
    const spacers = [
      { label: "Small (24px)", height: "24px" },
      { label: "Medium (48px)", height: "48px" },
      { label: "Large (80px)", height: "80px" },
    ]
    const spacerIds = spacers.map(() => ({
      wrap: uid(), label: uid(), demoWrap: uid(), topBar: uid(), spacer: uid(), bottomBar: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Spacer Variants"),

      [cId]: mkNode(cId, "container", sId, [headId, ...spacerIds.map((s) => s.wrap)], {
        display: "flex", flexDirection: "column", maxWidth: "720px", width: "100%",
        gap: "40px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "28px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: "Spacer Variants", level: "h3", animation: "slide-up" }),
    }

    spacers.forEach((spacer, i) => {
      const { wrap, label, demoWrap, topBar, spacer: spacerId, bottomBar } = spacerIds[i]
      nodes[wrap] = mkNode(wrap, "flex", cId, [label, demoWrap], {
        display: "flex", flexDirection: "column", gap: "12px", width: "100%",
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })
      nodes[label] = mkNode(label, "text", wrap, [], {
        fontSize: "13px", fontWeight: "500", fontFamily: FONT, color: N.textMuted,
        textTransform: "uppercase", letterSpacing: "0.05em",
      }, { text: spacer.label })
      nodes[demoWrap] = mkNode(demoWrap, "flex", wrap, [topBar, spacerId, bottomBar], {
        display: "flex", flexDirection: "column", width: "100%",
        borderRadius: "8px", overflow: "hidden",
      })
      nodes[topBar] = mkNode(topBar, "flex", demoWrap, [], {
        width: "100%", height: "32px", backgroundColor: N.bgAlt,
        borderWidth: "1px", borderStyle: "solid", borderColor: N.borderLight,
      })
      nodes[spacerId] = mkNode(spacerId, "spacer", demoWrap, [], {}, { spacerHeight: spacer.height })
      nodes[bottomBar] = mkNode(bottomBar, "flex", demoWrap, [], {
        width: "100%", height: "32px", backgroundColor: N.bgAlt,
        borderWidth: "1px", borderStyle: "solid", borderColor: N.borderLight,
      })
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. Back to Top
// ============================================================

const utilityBackToTop: ComponentDefinition = {
  id: "comp-util-back-to-top",
  name: "Back to Top",
  category: "utility",
  description: "Centered back-to-top button with up arrow icon",
  build: () => {
    const sId = uid(), cId = uid(), btnWrap = uid(), iconId = uid(), textId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "48px", paddingBottom: "48px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Back to Top"),

      [cId]: mkNode(cId, "container", sId, [btnWrap], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        alignItems: "center",
      }),

      [btnWrap]: mkNode(btnWrap, "link-block", cId, [iconId, textId], {
        display: "flex", flexDirection: "row", gap: "8px", alignItems: "center",
        paddingTop: "12px", paddingBottom: "12px", paddingLeft: "20px", paddingRight: "20px",
        borderRadius: "999px", borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        cursor: "pointer", backgroundColor: N.bg, textDecoration: "none",
      }, { animation: "slide-up", href: "#top" }),

      [iconId]: mkNode(iconId, "icon", btnWrap, [], {
        color: N.text,
      }, { iconName: "arrow-up", iconSize: 16 }),

      [textId]: mkNode(textId, "text", btnWrap, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT, color: N.text,
      }, { text: "Back to Top" }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "36px", paddingBottom: "36px" },
      mobile: { paddingTop: "32px", paddingBottom: "32px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 4. Loading Skeleton
// ============================================================

const utilityLoadingSkeleton: ComponentDefinition = {
  id: "comp-util-loading-skeleton",
  name: "Loading Skeleton",
  category: "utility",
  description: "Loading placeholder with 3-column grid of skeleton cards",
  build: () => {
    const sId = uid(), cId = uid(), gridId = uid()
    const cards = Array.from({ length: 3 }, () => ({
      wrap: uid(), imgPlaceholder: uid(), line1: uid(), line2: uid(), line3: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Loading Skeleton"),

      [cId]: mkNode(cId, "container", sId, [gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
      }),

      [gridId]: mkNode(gridId, "grid", cId, cards.map((c) => c.wrap), {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "24px", width: "100%",
      }),
    }

    cards.forEach((card, i) => {
      const { wrap, imgPlaceholder, line1, line2, line3 } = card
      nodes[wrap] = mkNode(wrap, "flex", gridId, [imgPlaceholder, line1, line2, line3], {
        display: "flex", flexDirection: "column", gap: "12px",
        paddingTop: "16px", paddingBottom: "16px", paddingLeft: "16px", paddingRight: "16px",
        borderRadius: "12px", borderWidth: "1px", borderStyle: "solid", borderColor: N.borderLight,
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })
      // Image placeholder
      nodes[imgPlaceholder] = mkNode(imgPlaceholder, "flex", wrap, [], {
        width: "100%", height: "160px", backgroundColor: N.bgAlt,
        borderRadius: "8px",
      })
      // Text line 1 — wide
      nodes[line1] = mkNode(line1, "flex", wrap, [], {
        width: "80%", height: "16px", backgroundColor: N.bgAlt,
        borderRadius: "4px",
      })
      // Text line 2 — medium
      nodes[line2] = mkNode(line2, "flex", wrap, [], {
        width: "60%", height: "14px", backgroundColor: N.bgAlt,
        borderRadius: "4px",
      })
      // Text line 3 — narrow
      nodes[line3] = mkNode(line3, "flex", wrap, [], {
        width: "40%", height: "14px", backgroundColor: N.bgAlt,
        borderRadius: "4px",
      })
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_3COL

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 5. Empty State
// ============================================================

const utilityEmptyState: ComponentDefinition = {
  id: "comp-util-empty-state",
  name: "Empty State",
  category: "utility",
  description: "Empty state with icon, heading, description, and CTA button",
  build: () => {
    const sId = uid(), cId = uid(), iconId = uid(), headId = uid(), descId = uid(), btnId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Empty State"),

      [cId]: mkNode(cId, "container", sId, [iconId, headId, descId, btnId], {
        display: "flex", flexDirection: "column", maxWidth: "480px", width: "100%",
        gap: "20px", alignItems: "center",
      }),

      [iconId]: mkNode(iconId, "icon", cId, [], {
        color: N.textMuted,
      }, { iconName: "search", iconSize: 48, animation: "slide-up" }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "28px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: "No Results Found", level: "h2", animation: "slide-up", animationDelay: "100ms" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", lineHeight: "1.6",
      }, { text: "We couldn't find what you're looking for. Try adjusting your search or filters.", animation: "slide-up", animationDelay: "200ms" }),

      [btnId]: mkNode(btnId, "button", cId, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "8px",
        whiteSpace: "nowrap",
      }, { text: "Go Back", variant: "primary", size: "md", animation: "slide-up", animationDelay: "300ms" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "24px" },
      mobile: { fontSize: "22px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 6. Error State
// ============================================================

const utilityErrorState: ComponentDefinition = {
  id: "comp-util-error-state",
  name: "Error State",
  category: "utility",
  description: "Error state with alert icon, heading, description, and retry button",
  build: () => {
    const sId = uid(), cId = uid(), iconWrap = uid(), iconId = uid(), headId = uid(), descId = uid(), btnId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Error State"),

      [cId]: mkNode(cId, "container", sId, [iconWrap, headId, descId, btnId], {
        display: "flex", flexDirection: "column", maxWidth: "480px", width: "100%",
        gap: "20px", alignItems: "center",
      }),

      [iconWrap]: mkNode(iconWrap, "flex", cId, [iconId], {
        display: "flex", alignItems: "center", justifyContent: "center",
        width: "64px", height: "64px", borderRadius: "50%",
        backgroundColor: N.bgAlt,
      }, { animation: "slide-up" }),

      [iconId]: mkNode(iconId, "icon", iconWrap, [], {
        color: N.textMuted,
      }, { iconName: "alert-circle", iconSize: 32 }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "28px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: "Something went wrong", level: "h2", animation: "slide-up", animationDelay: "100ms" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", lineHeight: "1.6",
      }, { text: "An unexpected error occurred. Please try again or contact support if the problem persists.", animation: "slide-up", animationDelay: "200ms" }),

      [btnId]: mkNode(btnId, "button", cId, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "8px",
        whiteSpace: "nowrap",
      }, { text: "Try Again", variant: "primary", size: "md", animation: "slide-up", animationDelay: "300ms" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "24px" },
      mobile: { fontSize: "22px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Registry
// ============================================================

export const utilityComponents: ComponentDefinition[] = [
  utilityDividerStyles,
  utilitySpacerVariants,
  utilityBackToTop,
  utilityLoadingSkeleton,
  utilityEmptyState,
  utilityErrorState,
]
