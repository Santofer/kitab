// ============================================================
// Footers — 6 components
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, SECTION_RESPONSIVE, HEADING_RESPONSIVE, GRID_RESPONSIVE_3COL, GRID_RESPONSIVE_2COL } from "./_helpers"
import { getLogoPlaceholder } from "@/lib/placeholder-logos"

// ============================================================
// 1. Footer Simple
// ============================================================

const footerSimple: ComponentDefinition = {
  id: "comp-footer-simple",
  name: "Footer Simple",
  category: "footers",
  description: "Logo, copyright text, and social icons in a single row",
  build: () => {
    const sId = uid(), cId = uid(), rowId = uid()
    const brandId = uid(), logoId = uid(), nameId = uid()
    const copyId = uid()
    const iconsId = uid(), ic1 = uid(), ic2 = uid(), ic3 = uid(), ic4 = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "48px", paddingBottom: "48px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Footer Simple"),

      [cId]: mkNode(cId, "container", sId, [rowId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        alignItems: "center",
      }),

      [rowId]: mkNode(rowId, "flex", cId, [brandId, copyId, iconsId], {
        display: "flex", flexDirection: "row", width: "100%",
        alignItems: "center", justifyContent: "space-between",
      }),

      [brandId]: mkNode(brandId, "flex", rowId, [logoId, nameId], {
        display: "flex", flexDirection: "row", gap: "8px", alignItems: "center",
      }),

      [logoId]: mkNode(logoId, "image", brandId, [], {
        width: "auto", height: "28px", borderRadius: "0px",
      }, { src: getLogoPlaceholder(0), alt: "Logo" }),

      [nameId]: mkNode(nameId, "heading", brandId, [], {
        fontSize: "16px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.textLight,
      }, { text: "Brand", level: "h4" }),

      [copyId]: mkNode(copyId, "text", rowId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 50%, transparent)",
        textAlign: "center",
      }, { text: "\u00A9 2025 Brand. All rights reserved." }),

      [iconsId]: mkNode(iconsId, "flex", rowId, [ic1, ic2, ic3, ic4], {
        display: "flex", flexDirection: "row", gap: "16px", alignItems: "center",
      }),

      [ic1]: mkNode(ic1, "icon", iconsId, [], {
        color: "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)",
        cursor: "pointer",
      }, { iconName: "twitter", iconSize: 18 }),

      [ic2]: mkNode(ic2, "icon", iconsId, [], {
        color: "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)",
        cursor: "pointer",
      }, { iconName: "github", iconSize: 18 }),

      [ic3]: mkNode(ic3, "icon", iconsId, [], {
        color: "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)",
        cursor: "pointer",
      }, { iconName: "linkedin", iconSize: 18 }),

      [ic4]: mkNode(ic4, "icon", iconsId, [], {
        color: "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)",
        cursor: "pointer",
      }, { iconName: "instagram", iconSize: 18 }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "36px", paddingBottom: "36px" },
      mobile: { paddingTop: "32px", paddingBottom: "32px" },
    }
    nodes[rowId].responsiveStyles = {
      mobile: { flexDirection: "column", gap: "20px", alignItems: "center" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. Footer Multi-Column
// ============================================================

const footerMultiColumn: ComponentDefinition = {
  id: "comp-footer-multi-column",
  name: "Footer Multi-Column",
  category: "footers",
  description: "4-column footer with logo, links, resources, and legal sections",
  build: () => {
    const sId = uid(), cId = uid(), gridId = uid(), divId = uid(), bottomId = uid(), copyId = uid()

    // Column 1: Logo + description
    const col1 = uid(), logoRow = uid(), logoImg = uid(), logoTxt = uid(), descId = uid()

    // Column 2: Links
    const col2 = uid(), col2Head = uid()
    const col2Links = [
      { id: uid(), text: "Features" },
      { id: uid(), text: "Pricing" },
      { id: uid(), text: "Integrations" },
      { id: uid(), text: "Changelog" },
    ]

    // Column 3: Resources
    const col3 = uid(), col3Head = uid()
    const col3Links = [
      { id: uid(), text: "Documentation" },
      { id: uid(), text: "Blog" },
      { id: uid(), text: "Help Center" },
      { id: uid(), text: "Community" },
    ]

    // Column 4: Legal
    const col4 = uid(), col4Head = uid()
    const col4Links = [
      { id: uid(), text: "Privacy Policy" },
      { id: uid(), text: "Terms of Service" },
      { id: uid(), text: "Cookie Policy" },
      { id: uid(), text: "GDPR" },
    ]

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "64px", paddingBottom: "48px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Footer Multi-Column"),

      [cId]: mkNode(cId, "container", sId, [gridId, divId, bottomId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [gridId]: mkNode(gridId, "grid", cId, [col1, col2, col3, col4], {
        display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: "48px", width: "100%",
      }),

      // Column 1: Brand
      [col1]: mkNode(col1, "flex", gridId, [logoRow, descId], {
        display: "flex", flexDirection: "column", gap: "16px",
      }),

      [logoRow]: mkNode(logoRow, "flex", col1, [logoImg, logoTxt], {
        display: "flex", flexDirection: "row", gap: "8px", alignItems: "center",
      }),

      [logoImg]: mkNode(logoImg, "image", logoRow, [], {
        width: "auto", height: "28px", borderRadius: "0px",
      }, { src: getLogoPlaceholder(0), alt: "Logo" }),

      [logoTxt]: mkNode(logoTxt, "heading", logoRow, [], {
        fontSize: "18px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.textLight,
      }, { text: "Brand", level: "h4" }),

      [descId]: mkNode(descId, "text", col1, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)",
        lineHeight: "1.6", maxWidth: "280px",
      }, { text: "Building the future of web experiences. Simple, fast, and beautiful." }),

      // Column 2: Links
      [col2]: mkNode(col2, "flex", gridId, [col2Head, ...col2Links.map((l) => l.id)], {
        display: "flex", flexDirection: "column", gap: "12px",
      }),

      [col2Head]: mkNode(col2Head, "heading", col2, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT,
        color: N.textLight, letterSpacing: "0.05em", textTransform: "uppercase",
        marginBottom: "4px",
      }, { text: "Product", level: "h5" }),

      // Column 3: Resources
      [col3]: mkNode(col3, "flex", gridId, [col3Head, ...col3Links.map((l) => l.id)], {
        display: "flex", flexDirection: "column", gap: "12px",
      }),

      [col3Head]: mkNode(col3Head, "heading", col3, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT,
        color: N.textLight, letterSpacing: "0.05em", textTransform: "uppercase",
        marginBottom: "4px",
      }, { text: "Resources", level: "h5" }),

      // Column 4: Legal
      [col4]: mkNode(col4, "flex", gridId, [col4Head, ...col4Links.map((l) => l.id)], {
        display: "flex", flexDirection: "column", gap: "12px",
      }),

      [col4Head]: mkNode(col4Head, "heading", col4, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT,
        color: N.textLight, letterSpacing: "0.05em", textTransform: "uppercase",
        marginBottom: "4px",
      }, { text: "Legal", level: "h5" }),

      // Divider
      [divId]: mkNode(divId, "divider", cId, [], {
        width: "100%",
        borderColor: "color-mix(in srgb, var(--background, #fafafa) 15%, transparent)",
      }, { dividerStyle: "solid" }),

      // Bottom row
      [bottomId]: mkNode(bottomId, "flex", cId, [copyId], {
        display: "flex", flexDirection: "row", width: "100%",
        alignItems: "center", justifyContent: "center",
      }),

      [copyId]: mkNode(copyId, "text", bottomId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 40%, transparent)",
        textAlign: "center",
      }, { text: "\u00A9 2025 Brand. All rights reserved." }),
    }

    // Populate link columns
    const linkStyle = {
      fontSize: "14px", fontWeight: "400", fontFamily: FONT,
      color: "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)",
      cursor: "pointer",
    }

    col2Links.forEach((l) => {
      nodes[l.id] = mkNode(l.id, "text", col2, [], linkStyle, { text: l.text })
    })
    col3Links.forEach((l) => {
      nodes[l.id] = mkNode(l.id, "text", col3, [], linkStyle, { text: l.text })
    })
    col4Links.forEach((l) => {
      nodes[l.id] = mkNode(l.id, "text", col4, [], linkStyle, { text: l.text })
    })

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "48px", paddingBottom: "36px" },
      mobile: { paddingTop: "40px", paddingBottom: "32px" },
    }
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "1fr 1fr" },
      mobile: { gridTemplateColumns: "1fr" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. Footer CTA Footer
// ============================================================

const footerCtaFooter: ComponentDefinition = {
  id: "comp-footer-cta",
  name: "Footer CTA",
  category: "footers",
  description: "CTA section with subscribe form above standard footer links",
  build: () => {
    const sId = uid(), cId = uid()
    // CTA area
    const ctaId = uid(), ctaHeadId = uid(), ctaDescId = uid(), formId = uid()
    // Divider
    const divId = uid()
    // Links row
    const linksRowId = uid(), copyId = uid(), linksId = uid()
    const l1 = uid(), l2 = uid(), l3 = uid(), l4 = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "64px", paddingBottom: "48px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Footer CTA"),

      [cId]: mkNode(cId, "container", sId, [ctaId, divId, linksRowId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      // CTA section
      [ctaId]: mkNode(ctaId, "flex", cId, [ctaHeadId, ctaDescId, formId], {
        display: "flex", flexDirection: "column", gap: "16px",
        alignItems: "center", maxWidth: "480px", width: "100%",
      }),

      [ctaHeadId]: mkNode(ctaHeadId, "heading", ctaId, [], {
        fontSize: "28px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.textLight, textAlign: "center",
      }, { text: "Stay in the loop", level: "h2" }),

      [ctaDescId]: mkNode(ctaDescId, "text", ctaId, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 60%, transparent)",
        textAlign: "center",
      }, { text: "Subscribe to our newsletter for the latest updates and exclusive offers." }),

      [formId]: mkNode(formId, "form", ctaId, [], {
        width: "100%", color: N.textLight,
      }, {
        formLayout: "inline",
        formFields: [
          { id: "email", type: "email", label: "", placeholder: "Enter your email", required: true },
        ],
        submitText: "Subscribe",
        successMessage: "You're subscribed!",
      }),

      // Divider
      [divId]: mkNode(divId, "divider", cId, [], {
        width: "100%",
        borderColor: "color-mix(in srgb, var(--background, #fafafa) 15%, transparent)",
      }, { dividerStyle: "solid" }),

      // Bottom links row
      [linksRowId]: mkNode(linksRowId, "flex", cId, [copyId, linksId], {
        display: "flex", flexDirection: "row", width: "100%",
        alignItems: "center", justifyContent: "space-between",
      }),

      [copyId]: mkNode(copyId, "text", linksRowId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 40%, transparent)",
      }, { text: "\u00A9 2025 Brand. All rights reserved." }),

      [linksId]: mkNode(linksId, "flex", linksRowId, [l1, l2, l3, l4], {
        display: "flex", flexDirection: "row", gap: "24px", alignItems: "center",
      }),

      [l1]: mkNode(l1, "text", linksId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)",
        cursor: "pointer",
      }, { text: "Privacy" }),

      [l2]: mkNode(l2, "text", linksId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)",
        cursor: "pointer",
      }, { text: "Terms" }),

      [l3]: mkNode(l3, "text", linksId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)",
        cursor: "pointer",
      }, { text: "Contact" }),

      [l4]: mkNode(l4, "text", linksId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)",
        cursor: "pointer",
      }, { text: "Sitemap" }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "48px", paddingBottom: "36px" },
      mobile: { paddingTop: "40px", paddingBottom: "32px" },
    }
    nodes[ctaHeadId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[linksRowId].responsiveStyles = {
      mobile: { flexDirection: "column", gap: "16px", alignItems: "center" },
    }
    nodes[linksId].responsiveStyles = {
      mobile: { flexWrap: "wrap", justifyContent: "center", gap: "16px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 4. Footer Minimal
// ============================================================

const footerMinimal: ComponentDefinition = {
  id: "comp-footer-minimal",
  name: "Footer Minimal",
  category: "footers",
  description: "Centered copyright text with privacy, terms, and contact links",
  build: () => {
    const sId = uid(), cId = uid(), colId = uid(), copyId = uid()
    const linksId = uid(), l1 = uid(), sep1 = uid(), l2 = uid(), sep2 = uid(), l3 = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "48px", paddingBottom: "48px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
        borderTopWidth: "1px", borderStyle: "solid", borderColor: N.border,
      }, {}, "Footer Minimal"),

      [cId]: mkNode(cId, "container", sId, [colId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        alignItems: "center",
      }),

      [colId]: mkNode(colId, "flex", cId, [copyId, linksId], {
        display: "flex", flexDirection: "column", gap: "12px", alignItems: "center", width: "100%",
      }),

      [copyId]: mkNode(copyId, "text", colId, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, textAlign: "center", width: "100%",
      }, { text: "\u00A9 2025 Brand. All rights reserved." }),

      [linksId]: mkNode(linksId, "flex", colId, [l1, sep1, l2, sep2, l3], {
        display: "flex", flexDirection: "row", gap: "8px", alignItems: "center", justifyContent: "center",
      }),

      [l1]: mkNode(l1, "text", linksId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, cursor: "pointer",
      }, { text: "Privacy" }),

      [sep1]: mkNode(sep1, "text", linksId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: N.borderLight,
      }, { text: "\u00B7" }),

      [l2]: mkNode(l2, "text", linksId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, cursor: "pointer",
      }, { text: "Terms" }),

      [sep2]: mkNode(sep2, "text", linksId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: N.borderLight,
      }, { text: "\u00B7" }),

      [l3]: mkNode(l3, "text", linksId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, cursor: "pointer",
      }, { text: "Contact" }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "36px", paddingBottom: "36px" },
      mobile: { paddingTop: "32px", paddingBottom: "32px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 5. Footer Dark
// ============================================================

const footerDark: ComponentDefinition = {
  id: "comp-footer-dark",
  name: "Footer Dark",
  category: "footers",
  description: "Dark-themed footer with logo, nav links, social icons, newsletter, and copyright",
  build: () => {
    const sId = uid(), cId = uid()
    // Top row: brand left, nav + socials + newsletter right
    const topRow = uid()
    const leftCol = uid(), logoRow = uid(), logoImg = uid(), logoTxt = uid(), descId = uid()
    const socialsRow = uid(), sic1 = uid(), sic2 = uid(), sic3 = uid()
    // Right columns
    const rightGrid = uid()
    const navCol = uid(), navHead = uid()
    const navLinks = [
      { id: uid(), text: "About" },
      { id: uid(), text: "Careers" },
      { id: uid(), text: "Blog" },
      { id: uid(), text: "Press" },
    ]
    const resCol = uid(), resHead = uid()
    const resLinks = [
      { id: uid(), text: "Help Center" },
      { id: uid(), text: "Documentation" },
      { id: uid(), text: "Status" },
      { id: uid(), text: "API Reference" },
    ]
    // Newsletter column
    const newsCol = uid(), newsHead = uid(), newsDesc = uid(), newsForm = uid()
    // Bottom
    const divId = uid(), bottomId = uid(), copyId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "64px", paddingBottom: "48px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Footer Dark"),

      [cId]: mkNode(cId, "container", sId, [topRow, divId, bottomId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      // Top row
      [topRow]: mkNode(topRow, "grid", cId, [leftCol, rightGrid], {
        display: "grid", gridTemplateColumns: "1.5fr 2.5fr", gap: "64px", width: "100%",
      }),

      // Left: Brand
      [leftCol]: mkNode(leftCol, "flex", topRow, [logoRow, descId, socialsRow], {
        display: "flex", flexDirection: "column", gap: "16px",
      }),

      [logoRow]: mkNode(logoRow, "flex", leftCol, [logoImg, logoTxt], {
        display: "flex", flexDirection: "row", gap: "8px", alignItems: "center",
      }),

      [logoImg]: mkNode(logoImg, "image", logoRow, [], {
        width: "auto", height: "28px", borderRadius: "0px",
      }, { src: getLogoPlaceholder(0), alt: "Logo" }),

      [logoTxt]: mkNode(logoTxt, "heading", logoRow, [], {
        fontSize: "18px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.textLight,
      }, { text: "Brand", level: "h4" }),

      [descId]: mkNode(descId, "text", leftCol, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)",
        lineHeight: "1.6",
      }, { text: "Empowering teams to build exceptional digital experiences." }),

      [socialsRow]: mkNode(socialsRow, "flex", leftCol, [sic1, sic2, sic3], {
        display: "flex", flexDirection: "row", gap: "14px", alignItems: "center",
      }),

      [sic1]: mkNode(sic1, "icon", socialsRow, [], {
        color: "color-mix(in srgb, var(--background, #fafafa) 50%, transparent)",
        cursor: "pointer",
      }, { iconName: "twitter", iconSize: 18 }),

      [sic2]: mkNode(sic2, "icon", socialsRow, [], {
        color: "color-mix(in srgb, var(--background, #fafafa) 50%, transparent)",
        cursor: "pointer",
      }, { iconName: "github", iconSize: 18 }),

      [sic3]: mkNode(sic3, "icon", socialsRow, [], {
        color: "color-mix(in srgb, var(--background, #fafafa) 50%, transparent)",
        cursor: "pointer",
      }, { iconName: "linkedin", iconSize: 18 }),

      // Right: 3 columns
      [rightGrid]: mkNode(rightGrid, "grid", topRow, [navCol, resCol, newsCol], {
        display: "grid", gridTemplateColumns: "1fr 1fr 1.2fr", gap: "32px",
      }),

      // Nav column
      [navCol]: mkNode(navCol, "flex", rightGrid, [navHead, ...navLinks.map((l) => l.id)], {
        display: "flex", flexDirection: "column", gap: "12px",
      }),

      [navHead]: mkNode(navHead, "heading", navCol, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT,
        color: N.textLight, letterSpacing: "0.05em", textTransform: "uppercase",
        marginBottom: "4px",
      }, { text: "Company", level: "h5" }),

      // Resources column
      [resCol]: mkNode(resCol, "flex", rightGrid, [resHead, ...resLinks.map((l) => l.id)], {
        display: "flex", flexDirection: "column", gap: "12px",
      }),

      [resHead]: mkNode(resHead, "heading", resCol, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT,
        color: N.textLight, letterSpacing: "0.05em", textTransform: "uppercase",
        marginBottom: "4px",
      }, { text: "Resources", level: "h5" }),

      // Newsletter column
      [newsCol]: mkNode(newsCol, "flex", rightGrid, [newsHead, newsDesc, newsForm], {
        display: "flex", flexDirection: "column", gap: "12px",
      }),

      [newsHead]: mkNode(newsHead, "heading", newsCol, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT,
        color: N.textLight, letterSpacing: "0.05em", textTransform: "uppercase",
        marginBottom: "4px",
      }, { text: "Newsletter", level: "h5" }),

      [newsDesc]: mkNode(newsDesc, "text", newsCol, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 50%, transparent)",
        lineHeight: "1.5",
      }, { text: "Get updates straight to your inbox." }),

      [newsForm]: mkNode(newsForm, "form", newsCol, [], {
        width: "100%", color: N.textLight,
      }, {
        formLayout: "inline",
        formFields: [
          { id: "email", type: "email", label: "", placeholder: "Your email", required: true },
        ],
        submitText: "Join",
        successMessage: "Subscribed!",
      }),

      // Divider
      [divId]: mkNode(divId, "divider", cId, [], {
        width: "100%",
        borderColor: "color-mix(in srgb, var(--background, #fafafa) 15%, transparent)",
      }, { dividerStyle: "solid" }),

      // Bottom
      [bottomId]: mkNode(bottomId, "flex", cId, [copyId], {
        display: "flex", flexDirection: "row", width: "100%",
        alignItems: "center", justifyContent: "center",
      }),

      [copyId]: mkNode(copyId, "text", bottomId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 40%, transparent)",
        textAlign: "center",
      }, { text: "\u00A9 2025 Brand. All rights reserved." }),
    }

    // Populate links
    const linkStyle = {
      fontSize: "14px", fontWeight: "400", fontFamily: FONT,
      color: "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)",
      cursor: "pointer",
    }

    navLinks.forEach((l) => {
      nodes[l.id] = mkNode(l.id, "text", navCol, [], linkStyle, { text: l.text })
    })
    resLinks.forEach((l) => {
      nodes[l.id] = mkNode(l.id, "text", resCol, [], linkStyle, { text: l.text })
    })

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "48px", paddingBottom: "36px" },
      mobile: { paddingTop: "40px", paddingBottom: "32px" },
    }
    nodes[topRow].responsiveStyles = {
      tablet: { gridTemplateColumns: "1fr" },
      mobile: { gridTemplateColumns: "1fr" },
    }
    nodes[rightGrid].responsiveStyles = {
      mobile: { gridTemplateColumns: "1fr" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 6. Footer Newsletter
// ============================================================

const footerNewsletter: ComponentDefinition = {
  id: "comp-footer-newsletter",
  name: "Footer Newsletter",
  category: "footers",
  description: "Newsletter-focused footer with heading, email form, and links row",
  build: () => {
    const sId = uid(), cId = uid()
    const headId = uid(), descId = uid(), formId = uid()
    const divId = uid(), linksRow = uid(), copyId = uid(), linksId = uid()
    const l1 = uid(), l2 = uid(), l3 = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "64px", paddingBottom: "48px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
        borderTopWidth: "1px", borderStyle: "solid", borderColor: N.border,
      }, {}, "Footer Newsletter"),

      [cId]: mkNode(cId, "container", sId, [headId, descId, formId, divId, linksRow], {
        display: "flex", flexDirection: "column", maxWidth: "520px", width: "100%",
        gap: "16px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "28px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, textAlign: "center",
      }, { text: "Subscribe to our newsletter", level: "h2" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, textAlign: "center", lineHeight: "1.6",
      }, { text: "The latest news, articles, and resources sent to your inbox weekly." }),

      [formId]: mkNode(formId, "form", cId, [], {
        width: "100%", marginTop: "8px",
      }, {
        formLayout: "inline",
        formFields: [
          { id: "email", type: "email", label: "", placeholder: "Enter your email", required: true },
        ],
        submitText: "Subscribe",
        successMessage: "You're subscribed!",
      }),

      [divId]: mkNode(divId, "divider", cId, [], {
        width: "100%", marginTop: "24px",
      }, { dividerStyle: "solid" }),

      [linksRow]: mkNode(linksRow, "flex", cId, [copyId, linksId], {
        display: "flex", flexDirection: "row", width: "100%",
        alignItems: "center", justifyContent: "space-between",
      }),

      [copyId]: mkNode(copyId, "text", linksRow, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted,
      }, { text: "\u00A9 2025 Brand" }),

      [linksId]: mkNode(linksId, "flex", linksRow, [l1, l2, l3], {
        display: "flex", flexDirection: "row", gap: "20px", alignItems: "center",
      }),

      [l1]: mkNode(l1, "text", linksId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, cursor: "pointer",
      }, { text: "Privacy" }),

      [l2]: mkNode(l2, "text", linksId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, cursor: "pointer",
      }, { text: "Terms" }),

      [l3]: mkNode(l3, "text", linksId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, cursor: "pointer",
      }, { text: "Unsubscribe" }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "48px", paddingBottom: "36px" },
      mobile: { paddingTop: "40px", paddingBottom: "32px" },
    }
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[linksRow].responsiveStyles = {
      mobile: { flexDirection: "column", gap: "12px", alignItems: "center" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Export
// ============================================================

export const footersComponents: ComponentDefinition[] = [
  footerSimple,
  footerMultiColumn,
  footerCtaFooter,
  footerMinimal,
  footerDark,
  footerNewsletter,
]
