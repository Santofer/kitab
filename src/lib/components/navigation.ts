// ============================================================
// Navigation components (new additions)
// Existing navbars remain in component-library.ts
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, SECTION_RESPONSIVE } from "./_helpers"
import { getLogoPlaceholder } from "@/lib/placeholder-logos"

// ============================================================
// 1. Sidebar Navigation
// ============================================================

const sidebarNav: ComponentDefinition = {
  id: "comp-sidebar-nav",
  name: "Sidebar Nav",
  category: "navigation",
  description: "Vertical sidebar with logo, links, and footer",
  build: () => {
    const sId = uid(), cId = uid(), brandId = uid(), logoId = uid(), logoTextId = uid()
    const linksId = uid(), l1 = uid(), l2 = uid(), l3 = uid(), l4 = uid(), l5 = uid()
    const footerId = uid(), footerTextId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg,
        paddingTop: "24px", paddingBottom: "24px",
        paddingLeft: "0", paddingRight: "0",
        display: "flex", flexDirection: "column", alignItems: "stretch",
        width: "260px", minHeight: "100vh",
        position: "relative", overflow: "hidden",
        borderRightWidth: "1px", borderStyle: "solid", borderColor: N.border,
      }, {}, "Sidebar Nav"),

      [cId]: mkNode(cId, "flex", sId, [brandId, linksId, footerId], {
        display: "flex", flexDirection: "column", justifyContent: "space-between",
        height: "100%", width: "100%",
        paddingLeft: "16px", paddingRight: "16px",
      }),

      [brandId]: mkNode(brandId, "flex", cId, [logoId, logoTextId], {
        display: "flex", flexDirection: "row", gap: "8px", alignItems: "center",
        paddingBottom: "24px", marginBottom: "8px",
        borderBottomWidth: "1px", borderStyle: "solid", borderColor: N.border,
      }),
      [logoId]: mkNode(logoId, "image", brandId, [], {
        width: "auto", height: "28px",
      }, { src: getLogoPlaceholder(0), alt: "Logo" }),
      [logoTextId]: mkNode(logoTextId, "heading", brandId, [], {
        fontSize: "16px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
      }, { text: "Brand", level: "h3" }),

      [linksId]: mkNode(linksId, "flex", cId, [l1, l2, l3, l4, l5], {
        display: "flex", flexDirection: "column", gap: "2px", flexGrow: 1,
        paddingTop: "8px",
      }),

      [l1]: mkNode(l1, "flex", linksId, [], {
        display: "flex", flexDirection: "row", gap: "10px", alignItems: "center",
        paddingTop: "10px", paddingBottom: "10px", paddingLeft: "12px", paddingRight: "12px",
        borderRadius: "8px", backgroundColor: "color-mix(in srgb, var(--foreground, #0a0a0a) 5%, transparent)",
      }, { text: "Dashboard" }),
      [l2]: mkNode(l2, "text", linksId, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        paddingTop: "10px", paddingBottom: "10px", paddingLeft: "12px", paddingRight: "12px",
        borderRadius: "8px",
      }, { text: "Projects" }),
      [l3]: mkNode(l3, "text", linksId, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        paddingTop: "10px", paddingBottom: "10px", paddingLeft: "12px", paddingRight: "12px",
        borderRadius: "8px",
      }, { text: "Analytics" }),
      [l4]: mkNode(l4, "text", linksId, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        paddingTop: "10px", paddingBottom: "10px", paddingLeft: "12px", paddingRight: "12px",
        borderRadius: "8px",
      }, { text: "Settings" }),
      [l5]: mkNode(l5, "text", linksId, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        paddingTop: "10px", paddingBottom: "10px", paddingLeft: "12px", paddingRight: "12px",
        borderRadius: "8px",
      }, { text: "Help" }),

      [footerId]: mkNode(footerId, "flex", cId, [footerTextId], {
        display: "flex", flexDirection: "column",
        paddingTop: "16px", marginTop: "8px",
        borderTopWidth: "1px", borderStyle: "solid", borderColor: N.border,
      }),
      [footerTextId]: mkNode(footerTextId, "text", footerId, [], {
        fontSize: "12px", fontFamily: FONT, color: N.textMuted,
      }, { text: "v1.0.0" }),
    }

    // Active link style
    nodes[l1] = mkNode(l1, "text", linksId, [], {
      fontSize: "14px", fontWeight: "500", fontFamily: FONT, color: N.text,
      paddingTop: "10px", paddingBottom: "10px", paddingLeft: "12px", paddingRight: "12px",
      borderRadius: "8px", backgroundColor: "color-mix(in srgb, var(--foreground, #0a0a0a) 5%, transparent)",
    }, { text: "Dashboard" })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. Breadcrumb Navigation
// ============================================================

const breadcrumbNav: ComponentDefinition = {
  id: "comp-breadcrumb-nav",
  name: "Breadcrumb",
  category: "navigation",
  description: "Breadcrumb trail with page hierarchy",
  build: () => {
    const sId = uid(), cId = uid(), rowId = uid()
    const b1 = uid(), sep1 = uid(), b2 = uid(), sep2 = uid(), b3 = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg,
        paddingTop: "12px", paddingBottom: "12px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
        borderBottomWidth: "1px", borderStyle: "solid", borderColor: N.border,
      }, {}, "Breadcrumb"),

      [cId]: mkNode(cId, "container", sId, [rowId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
      }),

      [rowId]: mkNode(rowId, "flex", cId, [b1, sep1, b2, sep2, b3], {
        display: "flex", flexDirection: "row", gap: "8px", alignItems: "center",
      }),

      [b1]: mkNode(b1, "text", rowId, [], {
        fontSize: "13px", fontFamily: FONT, color: N.textMuted, fontWeight: "400",
      }, { text: "Home" }),
      [sep1]: mkNode(sep1, "text", rowId, [], {
        fontSize: "13px", fontFamily: FONT, color: N.borderLight,
      }, { text: "/" }),
      [b2]: mkNode(b2, "text", rowId, [], {
        fontSize: "13px", fontFamily: FONT, color: N.textMuted, fontWeight: "400",
      }, { text: "Products" }),
      [sep2]: mkNode(sep2, "text", rowId, [], {
        fontSize: "13px", fontFamily: FONT, color: N.borderLight,
      }, { text: "/" }),
      [b3]: mkNode(b3, "text", rowId, [], {
        fontSize: "13px", fontFamily: FONT, color: N.text, fontWeight: "500",
      }, { text: "Current Page" }),
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. Navbar Transparent
// ============================================================

const navbarTransparent: ComponentDefinition = {
  id: "comp-navbar-transparent",
  name: "Navbar Transparent",
  category: "navigation",
  description: "Transparent navbar for hero overlays",
  build: () => {
    const navId = uid()
    const nodes: NodeMap = {
      [navId]: mkNode(navId, "navbar", null, [], {
        backgroundColor: "transparent", color: "#ffffff", fontFamily: FONT,
      }, {
        logoText: "Brand", navVariant: "transparent",
        navSticky: false, navMobileStyle: "fullscreen", navMode: "dynamic",
        navShowButton: true, navButtonText: "Get Started",
        navButtonHref: "/signup", navButtonStyle: "outline",
        menuItems: [
          { id: uid(), label: "Features", href: "/features" },
          { id: uid(), label: "Pricing", href: "/pricing" },
          { id: uid(), label: "About", href: "/about" },
          { id: uid(), label: "Contact", href: "/contact" },
        ],
      }, "Navbar Transparent"),
    }
    return { nodes, rootNodeIds: [navId] }
  },
}

export const navigationComponents: ComponentDefinition[] = [
  sidebarNav,
  breadcrumbNav,
  navbarTransparent,
]
