// ============================================================
// Headers & Banners — 6 components
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, SECTION_RESPONSIVE, HEADING_RESPONSIVE, GRID_RESPONSIVE_3COL, GRID_RESPONSIVE_2COL } from "./_helpers"

// ============================================================
// 1. Announcement Bar
// ============================================================

const announcementBar: ComponentDefinition = {
  id: "comp-announcement-bar",
  name: "Announcement Bar",
  category: "headers",
  description: "Thin top bar with centered text, link, and dismiss button",
  build: () => {
    const sId = uid(), cId = uid(), rowId = uid(), textId = uid(), linkId = uid(), dismissId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.primary, paddingTop: "10px", paddingBottom: "10px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Announcement Bar"),

      [cId]: mkNode(cId, "container", sId, [rowId], {
        display: "flex", flexDirection: "row", maxWidth: "1280px", width: "100%",
        alignItems: "center", justifyContent: "center",
      }),

      [rowId]: mkNode(rowId, "flex", cId, [textId, linkId, dismissId], {
        display: "flex", flexDirection: "row", gap: "8px", alignItems: "center",
        width: "100%", justifyContent: "center",
      }),

      [textId]: mkNode(textId, "text", rowId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: N.textLight, textAlign: "center",
      }, { text: "We just launched our new product!" }),

      [linkId]: mkNode(linkId, "text", rowId, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT,
        color: N.textLight, textDecoration: "underline", cursor: "pointer",
      }, { text: "Learn more \u2192" }),

      [dismissId]: mkNode(dismissId, "icon", rowId, [], {
        color: N.textLight, cursor: "pointer", opacity: 0.7,
        position: "absolute", right: "16px",
      }, { iconName: "x", iconSize: 16 }),
    }

    nodes[sId].responsiveStyles = {
      mobile: { paddingLeft: "16px", paddingRight: "16px" },
    }
    nodes[linkId].responsiveStyles = {
      mobile: { display: "none" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. Cookie Banner
// ============================================================

const cookieBanner: ComponentDefinition = {
  id: "comp-cookie-banner",
  name: "Cookie Banner",
  category: "headers",
  description: "Bottom-style banner with cookie message and accept/decline buttons",
  build: () => {
    const sId = uid(), cId = uid(), rowId = uid(), textId = uid(), btnRow = uid(), acceptId = uid(), declineId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "16px", paddingBottom: "16px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Cookie Banner"),

      [cId]: mkNode(cId, "container", sId, [rowId], {
        display: "flex", flexDirection: "row", maxWidth: "1280px", width: "100%",
        alignItems: "center", justifyContent: "space-between", gap: "24px",
      }),

      [rowId]: mkNode(rowId, "flex", cId, [textId, btnRow], {
        display: "flex", flexDirection: "row", gap: "24px", alignItems: "center",
        width: "100%", justifyContent: "space-between",
      }),

      [textId]: mkNode(textId, "text", rowId, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 75%, transparent)",
        lineHeight: "1.5",
      }, { text: "We use cookies to enhance your browsing experience. By continuing to use our site, you agree to our cookie policy." }),

      [btnRow]: mkNode(btnRow, "flex", rowId, [declineId, acceptId], {
        display: "flex", flexDirection: "row", gap: "8px", alignItems: "center",
        flexShrink: 0,
      }),

      [declineId]: mkNode(declineId, "button", btnRow, [], {
        fontSize: "13px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: "transparent", color: N.textLight,
        borderRadius: "6px", borderWidth: "1px", borderStyle: "solid",
        borderColor: "color-mix(in srgb, var(--background, #fafafa) 30%, transparent)",
        whiteSpace: "nowrap",
      }, { text: "Decline", variant: "outline", size: "sm" }),

      [acceptId]: mkNode(acceptId, "button", btnRow, [], {
        fontSize: "13px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.textLight, color: N.bgDark,
        borderRadius: "6px", whiteSpace: "nowrap",
      }, { text: "Accept", variant: "primary", size: "sm" }),
    }

    nodes[rowId].responsiveStyles = {
      mobile: { flexDirection: "column", gap: "12px", alignItems: "flex-start" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. Alert Banner
// ============================================================

const alertBanner: ComponentDefinition = {
  id: "comp-alert-banner",
  name: "Alert Banner",
  category: "headers",
  description: "Warning/info banner with icon, text, and dismiss button",
  build: () => {
    const sId = uid(), cId = uid(), rowId = uid(), iconId = uid(), textId = uid(), dismissId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: "#FFFBEB", paddingTop: "12px", paddingBottom: "12px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
        borderBottomWidth: "1px", borderStyle: "solid", borderColor: "#F59E0B",
      }, {}, "Alert Banner"),

      [cId]: mkNode(cId, "container", sId, [rowId], {
        display: "flex", flexDirection: "row", maxWidth: "1280px", width: "100%",
        alignItems: "center", justifyContent: "center",
      }),

      [rowId]: mkNode(rowId, "flex", cId, [iconId, textId, dismissId], {
        display: "flex", flexDirection: "row", gap: "10px", alignItems: "center",
        width: "100%", justifyContent: "center",
      }),

      [iconId]: mkNode(iconId, "icon", rowId, [], {
        color: "#D97706", flexShrink: 0,
      }, { iconName: "alert-triangle", iconSize: 18 }),

      [textId]: mkNode(textId, "text", rowId, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        color: "#92400E", textAlign: "center",
      }, { text: "Scheduled maintenance on March 5th. Some services may be temporarily unavailable." }),

      [dismissId]: mkNode(dismissId, "icon", rowId, [], {
        color: "#D97706", cursor: "pointer", opacity: 0.7,
        position: "absolute", right: "16px", flexShrink: 0,
      }, { iconName: "x", iconSize: 16 }),
    }

    nodes[sId].responsiveStyles = {
      mobile: { paddingLeft: "16px", paddingRight: "16px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 4. Promo Strip
// ============================================================

const promoStrip: ComponentDefinition = {
  id: "comp-promo-strip",
  name: "Promo Strip",
  category: "headers",
  description: "Promotional strip with gradient background, bold text, and CTA",
  build: () => {
    const sId = uid(), cId = uid(), rowId = uid(), textId = uid(), ctaId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundImage: "linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)",
        paddingTop: "12px", paddingBottom: "12px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Promo Strip"),

      [cId]: mkNode(cId, "container", sId, [rowId], {
        display: "flex", flexDirection: "row", maxWidth: "1280px", width: "100%",
        alignItems: "center", justifyContent: "center",
      }),

      [rowId]: mkNode(rowId, "flex", cId, [textId, ctaId], {
        display: "flex", flexDirection: "row", gap: "16px", alignItems: "center",
        justifyContent: "center",
      }),

      [textId]: mkNode(textId, "text", rowId, [], {
        fontSize: "14px", fontWeight: "700", fontFamily: FONT,
        color: "#ffffff", textAlign: "center",
        letterSpacing: "0.02em",
      }, { text: "\u26A1 Flash Sale \u2014 50% off all plans this weekend only" }),

      [ctaId]: mkNode(ctaId, "button", rowId, [], {
        fontSize: "12px", fontWeight: "600", fontFamily: FONT,
        backgroundColor: "#ffffff", color: "#0a0a0a",
        borderRadius: "6px", whiteSpace: "nowrap",
      }, { text: "Shop Now", variant: "primary", size: "sm" }),
    }

    nodes[rowId].responsiveStyles = {
      mobile: { flexDirection: "column", gap: "8px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 5. Top Bar (Utility)
// ============================================================

const topBar: ComponentDefinition = {
  id: "comp-top-bar",
  name: "Top Bar",
  category: "headers",
  description: "Utility top bar with contact info left and social icons right",
  build: () => {
    const sId = uid(), cId = uid(), rowId = uid()
    const leftId = uid(), phoneId = uid(), sepId = uid(), emailId = uid()
    const rightId = uid(), ic1 = uid(), ic2 = uid(), ic3 = uid(), ic4 = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "8px", paddingBottom: "8px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
        borderBottomWidth: "1px", borderStyle: "solid",
        borderColor: "color-mix(in srgb, var(--background, #fafafa) 15%, transparent)",
      }, {}, "Top Bar"),

      [cId]: mkNode(cId, "container", sId, [rowId], {
        display: "flex", flexDirection: "row", maxWidth: "1280px", width: "100%",
        alignItems: "center", justifyContent: "space-between",
      }),

      [rowId]: mkNode(rowId, "flex", cId, [leftId, rightId], {
        display: "flex", flexDirection: "row", width: "100%",
        alignItems: "center", justifyContent: "space-between",
      }),

      [leftId]: mkNode(leftId, "flex", rowId, [phoneId, sepId, emailId], {
        display: "flex", flexDirection: "row", gap: "12px", alignItems: "center",
      }),

      [phoneId]: mkNode(phoneId, "text", leftId, [], {
        fontSize: "12px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)",
      }, { text: "+1 (555) 123-4567" }),

      [sepId]: mkNode(sepId, "text", leftId, [], {
        fontSize: "12px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 30%, transparent)",
      }, { text: "|" }),

      [emailId]: mkNode(emailId, "text", leftId, [], {
        fontSize: "12px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)",
      }, { text: "hello@company.com" }),

      [rightId]: mkNode(rightId, "flex", rowId, [ic1, ic2, ic3, ic4], {
        display: "flex", flexDirection: "row", gap: "16px", alignItems: "center",
      }),

      [ic1]: mkNode(ic1, "icon", rightId, [], {
        color: "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)",
        cursor: "pointer",
      }, { iconName: "twitter", iconSize: 14 }),

      [ic2]: mkNode(ic2, "icon", rightId, [], {
        color: "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)",
        cursor: "pointer",
      }, { iconName: "facebook", iconSize: 14 }),

      [ic3]: mkNode(ic3, "icon", rightId, [], {
        color: "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)",
        cursor: "pointer",
      }, { iconName: "instagram", iconSize: 14 }),

      [ic4]: mkNode(ic4, "icon", rightId, [], {
        color: "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)",
        cursor: "pointer",
      }, { iconName: "linkedin", iconSize: 14 }),
    }

    nodes[leftId].responsiveStyles = {
      mobile: { display: "none" },
    }
    nodes[rightId].responsiveStyles = {
      mobile: { width: "100%", justifyContent: "center" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 6. Breadcrumb Header
// ============================================================

const breadcrumbHeader: ComponentDefinition = {
  id: "comp-breadcrumb-header",
  name: "Breadcrumb Header",
  category: "headers",
  description: "Page header with breadcrumb trail, title, and description",
  build: () => {
    const sId = uid(), cId = uid(), breadId = uid(), titleId = uid(), descId = uid()
    const bc1 = uid(), bcSep1 = uid(), bc2 = uid(), bcSep2 = uid(), bc3 = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "48px", paddingBottom: "48px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
        borderBottomWidth: "1px", borderStyle: "solid", borderColor: N.border,
      }, {}, "Breadcrumb Header"),

      [cId]: mkNode(cId, "container", sId, [breadId, titleId, descId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "16px", alignItems: "flex-start",
      }),

      [breadId]: mkNode(breadId, "flex", cId, [bc1, bcSep1, bc2, bcSep2, bc3], {
        display: "flex", flexDirection: "row", gap: "8px", alignItems: "center",
      }),

      [bc1]: mkNode(bc1, "text", breadId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, cursor: "pointer",
      }, { text: "Home" }),

      [bcSep1]: mkNode(bcSep1, "icon", breadId, [], {
        color: N.textMuted, opacity: 0.5,
      }, { iconName: "chevron-right", iconSize: 14 }),

      [bc2]: mkNode(bc2, "text", breadId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, cursor: "pointer",
      }, { text: "Category" }),

      [bcSep2]: mkNode(bcSep2, "icon", breadId, [], {
        color: N.textMuted, opacity: 0.5,
      }, { iconName: "chevron-right", iconSize: 14 }),

      [bc3]: mkNode(bc3, "text", breadId, [], {
        fontSize: "13px", fontWeight: "500", fontFamily: FONT,
        color: N.text,
      }, { text: "Current Page" }),

      [titleId]: mkNode(titleId, "heading", cId, [], {
        fontSize: "40px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, lineHeight: "1.2",
      }, { text: "Page Title", level: "h1" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, lineHeight: "1.6", maxWidth: "640px",
      }, { text: "A brief description of what this page contains and what visitors can expect to find here." }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "36px", paddingBottom: "36px" },
      mobile: { paddingTop: "32px", paddingBottom: "32px" },
    }
    nodes[titleId].responsiveStyles = HEADING_RESPONSIVE.h1

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Export
// ============================================================

export const headersComponents: ComponentDefinition[] = [
  announcementBar,
  cookieBanner,
  alertBanner,
  promoStrip,
  topBar,
  breadcrumbHeader,
]
