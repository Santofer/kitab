// ============================================================
// Component Library — Pre-built composite blocks
// Neutral black/white style, matching Framer's aesthetic
// ============================================================

import type { EditorNode, NodeStyles, NodeProps } from "@/types/editor-nodes"
import { NEW_COMPONENTS, NEW_CATEGORIES } from "./components"
import type { ComponentCategory, ComponentDefinition } from "./components"
import { getLogoPlaceholder } from "@/lib/placeholder-logos"
import { getPlaceholder } from "@/lib/placeholder-images"

export type { ComponentCategory, ComponentDefinition }

// ---- Helpers ----

function uid(): string {
  return crypto.randomUUID().slice(0, 12)
}

function node(
  id: string,
  type: EditorNode["type"],
  parentId: string | null,
  children: string[],
  styles: NodeStyles,
  props: NodeProps = {},
  label?: string
): EditorNode {
  return { id, type, parentId, children, styles, props, label }
}

// ---- Themed palette (uses CSS variables from GlobalStylesInjector) ----

const N = {
  bg: "var(--background, #ffffff)",
  bgDark: "var(--foreground, #0a0a0a)",
  text: "var(--foreground, #0a0a0a)",
  textLight: "var(--background, #fafafa)",
  textMuted: "color-mix(in srgb, var(--foreground, #0a0a0a) 55%, transparent)",
  border: "var(--muted, #e5e5e5)",
  cardShadow: "0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)",
}
const FONT = "var(--gs-font-body, 'Inter', sans-serif)"
const FONT_HEADING = "var(--gs-font-heading, 'Inter', sans-serif)"

// ============================================================
// 1. Navbar
// ============================================================

const navbar: ComponentDefinition = {
  id: "comp-navbar",
  name: "Navbar",
  category: "navigation",
  description: "Logo + nav links + CTA button",
  build: () => {
    const navId = uid()
    const nodes: Record<string, EditorNode> = {
      [navId]: {
        id: navId, type: "navbar", parentId: null, children: [],
        styles: { backgroundColor: N.bg, color: N.text, fontFamily: FONT },
        props: {
          logoText: "Brand", navVariant: "left-logo",
          navSticky: true, navMobileStyle: "sidebar", navMode: "dynamic",
          navShowButton: true, navButtonText: "Contact",
          navButtonHref: "/contact", navButtonStyle: "primary",
          menuItems: [
            { id: uid(), label: "Services", href: "/services" },
            { id: uid(), label: "Portfolio", href: "/portfolio" },
            { id: uid(), label: "Blog", href: "/blog" },
            { id: uid(), label: "Contact", href: "/contact" },
          ],
        },
        label: "Navbar",
      },
    }
    return { nodes, rootNodeIds: [navId] }
  },
}

// ============================================================
// 2. Logo Ticker
// ============================================================

const logoTicker: ComponentDefinition = {
  id: "comp-logo-ticker",
  name: "Logo Ticker",
  category: "social-proof",
  description: "Trusted by logos with marquee scroll",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), marqueeId = uid()
    const logos = Array.from({ length: 6 }, () => uid())

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "48px", paddingBottom: "48px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Logo Ticker"),

      [cId]: node(cId, "container", sId, [headId, marqueeId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%", gap: "32px", alignItems: "center",
      }),

      [headId]: node(headId, "text", cId, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", letterSpacing: "0.05em", textTransform: "uppercase",
      }, { text: "Trusted by leading companies" }),

      [marqueeId]: node(marqueeId, "marquee", cId, logos, {
        width: "100%", overflow: "hidden", display: "flex", alignItems: "center",
      }, { marqueeSpeed: "25s", marqueeDirection: "left", marqueePauseOnHover: true, marqueeGap: "48px", marqueeFade: true, marqueeFadeWidth: "60px" }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "36px", paddingBottom: "36px" },
      mobile: { paddingTop: "32px", paddingBottom: "32px" },
    }
    nodes[cId].responsiveStyles = { mobile: { gap: "24px" } }

    // Logo placeholder images
    logos.forEach((id, i) => {
      nodes[id] = node(id, "image", marqueeId, [], {
        width: "120px", height: "40px", opacity: 0.4,
        borderRadius: "4px",
      }, { src: getLogoPlaceholder(i), alt: "Partner logo", objectFit: "contain" })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. Stats Bar
// ============================================================

const statsBar: ComponentDefinition = {
  id: "comp-stats-bar",
  name: "Stats Bar",
  category: "social-proof",
  description: "Key metrics in a horizontal row",
  build: () => {
    const sId = uid(), cId = uid(), rowId = uid()
    const stats = [
      { num: "100+", label: "Clients" },
      { num: "50M+", label: "Revenue" },
      { num: "99.9%", label: "Uptime" },
      { num: "24/7", label: "Support" },
    ]
    const statIds = stats.map(() => ({ col: uid(), num: uid(), label: uid() }))

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "48px", paddingBottom: "48px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Stats Bar"),

      [cId]: node(cId, "container", sId, [rowId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
      }),

      [rowId]: node(rowId, "flex", cId, statIds.map((s) => s.col), {
        display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "36px", paddingBottom: "36px" },
      mobile: { paddingTop: "32px", paddingBottom: "32px" },
    }
    nodes[rowId].responsiveStyles = {
      tablet: { gap: "24px" },
      mobile: { flexDirection: "column", gap: "24px" },
    }

    stats.forEach((stat, i) => {
      const { col, num, label } = statIds[i]
      nodes[col] = node(col, "flex", rowId, [num, label], {
        display: "flex", flexDirection: "column", alignItems: "center", gap: "4px",
      })
      nodes[num] = node(num, "heading", col, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.textLight,
      }, { text: stat.num, level: "h3" })
      nodes[num].responsiveStyles = {
        tablet: { fontSize: "30px" },
        mobile: { fontSize: "28px" },
      }
      nodes[label] = node(label, "text", col, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)",
      }, { text: stat.label })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 4. Feature Cards (3 columns)
// ============================================================

const featureCards: ComponentDefinition = {
  id: "comp-feature-cards",
  name: "Feature Cards",
  category: "content",
  description: "3-column grid with icon, title & description",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), gridId = uid()
    const cards = [
      { icon: "zap", title: "Lightning Fast", desc: "Built for speed with optimized performance at every level." },
      { icon: "shield", title: "Secure by Default", desc: "Enterprise-grade security with encryption and compliance." },
      { icon: "bar-chart-2", title: "Analytics Built In", desc: "Track everything that matters with real-time dashboards." },
    ]
    const cardIds = cards.map(() => ({ wrap: uid(), icon: uid(), title: uid(), desc: uid() }))

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Features"),

      [cId]: node(cId, "container", sId, [headId, descId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%", gap: "48px", alignItems: "center",
      }),

      [headId]: node(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text, textAlign: "center",
      }, { text: "Everything you need", level: "h2" }),

      [descId]: node(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "Powerful features to help you build, launch, and grow your product." }),

      [gridId]: node(gridId, "grid", cId, cardIds.map((c) => c.wrap), {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "24px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[cId].responsiveStyles = {
      tablet: { gap: "36px" },
      mobile: { gap: "32px" },
    }
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "26px" },
    }
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "1fr 1fr" },
      mobile: { gridTemplateColumns: "1fr" },
    }

    cards.forEach((card, i) => {
      const { wrap, icon, title, desc } = cardIds[i]
      nodes[wrap] = node(wrap, "flex", gridId, [icon, title, desc], {
        display: "flex", flexDirection: "column", gap: "12px",
        paddingTop: "24px", paddingBottom: "24px", paddingLeft: "24px", paddingRight: "24px",
        borderRadius: "12px", borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
      })
      nodes[icon] = node(icon, "icon", wrap, [], {
        color: N.text,
      }, { iconName: card.icon, iconSize: 24 })
      nodes[title] = node(title, "heading", wrap, [], {
        fontSize: "18px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: card.title, level: "h3" })
      nodes[desc] = node(desc, "text", wrap, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.textMuted, lineHeight: "1.6",
      }, { text: card.desc })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 5. Testimonial
// ============================================================

const testimonial: ComponentDefinition = {
  id: "comp-testimonial",
  name: "Testimonial",
  category: "social-proof",
  description: "Quote card with avatar and attribution",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), cardId = uid()
    const quoteId = uid(), authorRow = uid(), avatarId = uid(), authorCol = uid(), nameId = uid(), roleId = uid()

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: "var(--muted, #fafafa)", paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Testimonial"),

      [cId]: node(cId, "container", sId, [headId, cardId], {
        display: "flex", flexDirection: "column", maxWidth: "720px", width: "100%", gap: "32px", alignItems: "center",
      }),

      [headId]: node(headId, "heading", cId, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", letterSpacing: "0.05em", textTransform: "uppercase",
      }, { text: "What people say", level: "h3" }),

      [cardId]: node(cardId, "flex", cId, [quoteId, authorRow], {
        display: "flex", flexDirection: "column", gap: "24px", alignItems: "center",
        paddingTop: "32px", paddingBottom: "32px", paddingLeft: "32px", paddingRight: "32px",
        backgroundColor: N.bg, borderRadius: "16px",
        boxShadow: N.cardShadow, width: "100%",
      }),

      [quoteId]: node(quoteId, "text", cardId, [], {
        fontSize: "20px", fontWeight: "400", fontFamily: FONT, color: N.text,
        textAlign: "center", lineHeight: "1.6", fontStyle: "italic",
      }, { text: '"This product completely transformed how we work. The speed and reliability are unmatched. I can\'t imagine going back to the old way."' }),

      [authorRow]: node(authorRow, "flex", cardId, [avatarId, authorCol], {
        display: "flex", flexDirection: "row", gap: "12px", alignItems: "center",
      }),

      [avatarId]: node(avatarId, "image", authorRow, [], {
        width: "40px", height: "40px", borderRadius: "50%",
      }, { src: getPlaceholder("avatar", 0), alt: "Avatar", objectFit: "cover" }),

      [authorCol]: node(authorCol, "flex", authorRow, [nameId, roleId], {
        display: "flex", flexDirection: "column", gap: "2px",
      }),

      [nameId]: node(nameId, "heading", authorCol, [], {
        fontSize: "14px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: "Sarah Chen", level: "h4" }),

      [roleId]: node(roleId, "text", authorCol, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
      }, { text: "CEO, TechCorp" }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[cardId].responsiveStyles = {
      mobile: { paddingTop: "24px", paddingBottom: "24px", paddingLeft: "20px", paddingRight: "20px" },
    }
    nodes[quoteId].responsiveStyles = {
      mobile: { fontSize: "17px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 6. CTA Banner
// ============================================================

const ctaBanner: ComponentDefinition = {
  id: "comp-cta-banner",
  name: "CTA Banner",
  category: "cta",
  description: "Call-to-action with heading, text & buttons",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), btnRow = uid(), btn1 = uid(), btn2 = uid()

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "CTA"),

      [cId]: node(cId, "container", sId, [headId, descId, btnRow], {
        display: "flex", flexDirection: "column", maxWidth: "640px", width: "100%",
        gap: "24px", alignItems: "center",
      }),

      [headId]: node(headId, "heading", cId, [], {
        fontSize: "40px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.textLight,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Ready to get started?", level: "h2" }),

      [descId]: node(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)",
        textAlign: "center",
      }, { text: "Join thousands of teams already using our platform to build better products." }),

      [btnRow]: node(btnRow, "flex", cId, [btn1, btn2], {
        display: "flex", flexDirection: "row", gap: "12px", alignItems: "center",
        justifyContent: "center", width: "auto",
      }),

      [btn1]: node(btn1, "button", btnRow, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.textLight, color: N.bgDark, borderRadius: "8px",
      }, { text: "Start Free Trial", variant: "primary", size: "md" }),

      [btn2]: node(btn2, "button", btnRow, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: "transparent", color: N.textLight, borderRadius: "8px",
        borderWidth: "1px", borderStyle: "solid", borderColor: "color-mix(in srgb, var(--background, #fafafa) 25%, transparent)",
      }, { text: "Learn More", variant: "outline", size: "md" }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "34px" },
      mobile: { fontSize: "28px" },
    }
    nodes[btnRow].responsiveStyles = {
      mobile: { flexDirection: "column", width: "100%" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 7. Image + Text Split
// ============================================================

const imageTextSplit: ComponentDefinition = {
  id: "comp-image-text",
  name: "Image + Text",
  category: "content",
  description: "Side-by-side image and text content",
  build: () => {
    const sId = uid(), cId = uid(), colsId = uid()
    const leftId = uid(), headId = uid(), descId = uid(), btnId = uid()
    const imgId = uid()

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Image + Text"),

      [cId]: node(cId, "container", sId, [colsId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
      }),

      [colsId]: node(colsId, "columns", cId, [leftId, imgId], {
        display: "grid", gridTemplateColumns: "1fr 1fr", gap: "48px", width: "100%",
      }, { columnsLayout: "1fr 1fr" }),

      [leftId]: node(leftId, "flex", colsId, [headId, descId, btnId], {
        display: "flex", flexDirection: "column", gap: "20px", justifyContent: "center",
      }),

      [headId]: node(headId, "heading", leftId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text, lineHeight: "1.2",
      }, { text: "Build something amazing", level: "h2" }),

      [descId]: node(descId, "text", leftId, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT, color: N.textMuted, lineHeight: "1.6",
      }, { text: "Create beautiful, responsive websites with our intuitive builder. No code required. Just drag, drop, and publish." }),

      [btnId]: node(btnId, "button", leftId, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "8px",
      }, { text: "Get Started", variant: "primary", size: "md" }),

      [imgId]: node(imgId, "image", colsId, [], {
        width: "100%", height: "400px", borderRadius: "12px", backgroundColor: "color-mix(in srgb, var(--foreground, #0a0a0a) 5%, transparent)",
      }, { src: getPlaceholder("feature", 0), alt: "Feature image", objectFit: "cover" }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "26px" },
    }
    nodes[colsId].responsiveStyles = {
      tablet: { gap: "32px" },
      mobile: { gridTemplateColumns: "1fr", gap: "24px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 8. Gallery Grid
// ============================================================

const galleryGrid: ComponentDefinition = {
  id: "comp-gallery",
  name: "Gallery Grid",
  category: "media",
  description: "Image grid with heading",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), gridId = uid()
    const imgs = Array.from({ length: 6 }, () => uid())

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Gallery"),

      [cId]: node(cId, "container", sId, [headId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%", gap: "32px", alignItems: "center",
      }),

      [headId]: node(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text, textAlign: "center",
      }, { text: "Our Work", level: "h2" }),

      [gridId]: node(gridId, "grid", cId, imgs, {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "26px" },
    }
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "1fr 1fr" },
      mobile: { gridTemplateColumns: "1fr", gap: "12px" },
    }

    imgs.forEach((id, i) => {
      nodes[id] = node(id, "image", gridId, [], {
        width: "100%", height: "240px", borderRadius: "8px", backgroundColor: "color-mix(in srgb, var(--foreground, #0a0a0a) 5%, transparent)",
      }, { src: getPlaceholder("gallery", i), alt: "Gallery image", objectFit: "cover" })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 9. Footer
// ============================================================

const footer: ComponentDefinition = {
  id: "comp-footer",
  name: "Footer",
  category: "navigation",
  description: "4-column footer with logo and links",
  build: () => {
    const sId = uid(), cId = uid(), topRow = uid(), dividerId = uid(), bottomRow = uid()
    const brandCol = uid(), brandName = uid(), brandDesc = uid()

    const columns = [
      { title: "Product", links: ["Features", "Pricing", "Changelog", "Docs"] },
      { title: "Company", links: ["About", "Blog", "Careers", "Press"] },
      { title: "Legal", links: ["Privacy", "Terms", "License"] },
    ]
    const colIds = columns.map(() => ({ col: uid(), title: uid(), links: [] as string[] }))
    columns.forEach((col, i) => {
      colIds[i].links = col.links.map(() => uid())
    })

    const copyrightId = uid(), socialRow = uid()
    const s1 = uid(), s2 = uid(), s3 = uid()

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "64px", paddingBottom: "32px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Footer"),

      [cId]: node(cId, "container", sId, [topRow, dividerId, bottomRow], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%", gap: "32px",
      }),

      // Top row: brand + 3 link columns
      [topRow]: node(topRow, "flex", cId, [brandCol, ...colIds.map((c) => c.col)], {
        display: "flex", flexDirection: "row", justifyContent: "space-between", width: "100%", gap: "48px",
      }),

      [brandCol]: node(brandCol, "flex", topRow, [brandName, brandDesc], {
        display: "flex", flexDirection: "column", gap: "8px", maxWidth: "240px",
      }),
      [brandName]: node(brandName, "heading", brandCol, [], {
        fontSize: "18px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.textLight,
      }, { text: "Brand", level: "h3" }),
      [brandDesc]: node(brandDesc, "text", brandCol, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)", lineHeight: "1.5",
      }, { text: "Building the future of web design, one pixel at a time." }),

      [dividerId]: node(dividerId, "divider", cId, [], {
        width: "100%", borderTopWidth: "1px", borderStyle: "solid", borderColor: "color-mix(in srgb, var(--background, #fafafa) 15%, transparent)",
      }, { dividerStyle: "solid" }),

      // Bottom row: copyright + social
      [bottomRow]: node(bottomRow, "flex", cId, [copyrightId, socialRow], {
        display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "100%",
      }),

      [copyrightId]: node(copyrightId, "text", bottomRow, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
      }, { text: "© 2024 Brand. All rights reserved." }),

      [socialRow]: node(socialRow, "flex", bottomRow, [s1, s2, s3], {
        display: "flex", flexDirection: "row", gap: "16px", alignItems: "center",
      }),
      [s1]: node(s1, "text", socialRow, [], { fontSize: "13px", fontFamily: FONT, color: N.textMuted }, { text: "Twitter" }),
      [s2]: node(s2, "text", socialRow, [], { fontSize: "13px", fontFamily: FONT, color: N.textMuted }, { text: "GitHub" }),
      [s3]: node(s3, "text", socialRow, [], { fontSize: "13px", fontFamily: FONT, color: N.textMuted }, { text: "LinkedIn" }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "48px" },
      mobile: { paddingTop: "40px", paddingBottom: "24px" },
    }
    nodes[topRow].responsiveStyles = {
      tablet: { flexWrap: "wrap", gap: "32px" },
      mobile: { flexDirection: "column", gap: "32px" },
    }
    nodes[bottomRow].responsiveStyles = {
      mobile: { flexDirection: "column", gap: "16px" },
    }
    nodes[brandCol].responsiveStyles = {
      mobile: { maxWidth: "100%" },
    }

    // Link columns
    columns.forEach((col, i) => {
      const { col: colId, title, links } = colIds[i]
      nodes[colId] = node(colId, "flex", topRow, [title, ...links], {
        display: "flex", flexDirection: "column", gap: "12px",
      })
      nodes[title] = node(title, "heading", colId, [], {
        fontSize: "14px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.textLight,
      }, { text: col.title, level: "h4" })
      col.links.forEach((linkText, j) => {
        nodes[links[j]] = node(links[j], "text", colId, [], {
          fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)",
        }, { text: linkText })
      })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 10. Newsletter
// ============================================================

const newsletter: ComponentDefinition = {
  id: "comp-newsletter",
  name: "Newsletter",
  category: "cta",
  description: "Email capture with inline form",
  build: () => {
    const sId = uid(), cId = uid(), iconId = uid(), headId = uid(), descId = uid(), formId = uid()

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Newsletter"),

      [cId]: node(cId, "container", sId, [iconId, headId, descId, formId], {
        display: "flex", flexDirection: "column", maxWidth: "480px", width: "100%",
        gap: "16px", alignItems: "center",
      }),

      [iconId]: node(iconId, "icon", cId, [], {
        color: "var(--primary, #3b82f6)",
      }, { iconName: "mail", iconSize: 32 }),

      [headId]: node(headId, "heading", cId, [], {
        fontSize: "32px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.textLight,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Stay in the loop", level: "h2" }),

      [descId]: node(descId, "text", cId, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT, color: "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)",
        textAlign: "center",
      }, { text: "Get the latest updates delivered to your inbox. No spam, ever." }),

      [formId]: node(formId, "form", cId, [], {
        width: "100%", color: N.textLight,
      }, {
        formLayout: "inline",
        formFields: [
          { id: "email", type: "email", label: "", placeholder: "Enter your email", required: true },
        ],
        submitText: "Subscribe",
        successMessage: "You're subscribed! \ud83c\udf89",
      }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "28px" },
      mobile: { fontSize: "24px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 11. Navbar Centered
// ============================================================

const navbarCentered: ComponentDefinition = {
  id: "comp-navbar-centered",
  name: "Navbar Centered",
  category: "navigation",
  description: "Centered logo with links on each side",
  build: () => {
    const navId = uid()
    const nodes: Record<string, EditorNode> = {
      [navId]: {
        id: navId, type: "navbar", parentId: null, children: [],
        styles: { backgroundColor: N.bg, color: N.text, fontFamily: FONT },
        props: {
          logoText: "Brand", navVariant: "centered",
          navSticky: true, navMobileStyle: "sidebar", navMode: "dynamic",
          navShowButton: false,
          menuItems: [
            { id: uid(), label: "Features", href: "/features" },
            { id: uid(), label: "Pricing", href: "/pricing" },
            { id: uid(), label: "About", href: "/about" },
            { id: uid(), label: "Contact", href: "/contact" },
          ],
        },
        label: "Navbar Centered",
      },
    }
    return { nodes, rootNodeIds: [navId] }
  },
}

// ============================================================
// 12. Navbar CTA
// ============================================================

const navbarCta: ComponentDefinition = {
  id: "comp-navbar-cta",
  name: "Navbar CTA",
  category: "navigation",
  description: "Logo + links + sign in & get started buttons",
  build: () => {
    const navId = uid()
    const nodes: Record<string, EditorNode> = {
      [navId]: {
        id: navId, type: "navbar", parentId: null, children: [],
        styles: { backgroundColor: N.bg, color: N.text, fontFamily: FONT },
        props: {
          logoText: "Brand", navVariant: "left-logo",
          navSticky: true, navMobileStyle: "sidebar", navMode: "dynamic",
          navShowButton: true, navButtonText: "Get Started",
          navButtonHref: "/signup", navButtonStyle: "primary",
          menuItems: [
            { id: uid(), label: "Products", href: "/products" },
            { id: uid(), label: "Solutions", href: "/solutions" },
            { id: uid(), label: "Pricing", href: "/pricing" },
            { id: uid(), label: "Resources", href: "/resources" },
            { id: uid(), label: "Enterprise", href: "/enterprise" },
          ],
        },
        label: "Navbar CTA",
      },
    }
    return { nodes, rootNodeIds: [navId] }
  },
}

// ============================================================
// 13. Navbar Dark
// ============================================================

const navbarDark: ComponentDefinition = {
  id: "comp-navbar-dark",
  name: "Navbar Dark",
  category: "navigation",
  description: "Dark navbar with logo + links + CTA",
  build: () => {
    const navId = uid()
    const nodes: Record<string, EditorNode> = {
      [navId]: {
        id: navId, type: "navbar", parentId: null, children: [],
        styles: { backgroundColor: N.bgDark, color: N.textLight, fontFamily: FONT },
        props: {
          logoText: "Brand", navVariant: "left-logo",
          navSticky: true, navMobileStyle: "sidebar", navMode: "dynamic",
          navShowButton: true, navButtonText: "Get Started",
          navButtonHref: "/signup", navButtonStyle: "primary",
          menuItems: [
            { id: uid(), label: "Features", href: "/features" },
            { id: uid(), label: "Pricing", href: "/pricing" },
            { id: uid(), label: "About", href: "/about" },
            { id: uid(), label: "Contact", href: "/contact" },
          ],
        },
        label: "Navbar Dark",
      },
    }
    return { nodes, rootNodeIds: [navId] }
  },
}

// ============================================================
// 14. Mega Menu
// ============================================================

const megaMenu: ComponentDefinition = {
  id: "comp-mega-menu",
  name: "Mega Menu",
  category: "navigation",
  description: "Navbar with dropdown sub-menus",
  build: () => {
    const navId = uid()
    const nodes: Record<string, EditorNode> = {
      [navId]: {
        id: navId, type: "navbar", parentId: null, children: [],
        styles: { backgroundColor: N.bg, color: N.text, fontFamily: FONT },
        props: {
          logoText: "Brand", navVariant: "left-logo",
          navSticky: true, navMobileStyle: "sidebar", navMode: "dynamic",
          navShowButton: true, navButtonText: "Start free",
          navButtonHref: "/signup", navButtonStyle: "primary",
          menuItems: [
            {
              id: uid(), label: "Solutions", href: "#",
              children: [
                { id: uid(), label: "Analytics", href: "/analytics" },
                { id: uid(), label: "Security", href: "/security" },
                { id: uid(), label: "Developer API", href: "/api" },
              ],
            },
            {
              id: uid(), label: "Resources", href: "#",
              children: [
                { id: uid(), label: "Documentation", href: "/docs" },
                { id: uid(), label: "Community", href: "/community" },
              ],
            },
            { id: uid(), label: "Pricing", href: "/pricing" },
            { id: uid(), label: "Company", href: "/about" },
          ],
        },
        label: "Mega Menu",
      },
    }
    return { nodes, rootNodeIds: [navId] }
  },
}

// ============================================================
// 15. Comparison Table
// ============================================================

const comparisonTable: ComponentDefinition = {
  id: "comp-comparison-table",
  name: "Comparison Table",
  category: "content",
  description: "2-3 column feature comparison with check/cross marks",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), gridId = uid()

    // Header row
    const hRow = uid(), hFeature = uid(), hBasic = uid(), hPro = uid()
    // Feature rows
    const features = [
      { name: "Unlimited Projects", basic: true, pro: true },
      { name: "Priority Support", basic: false, pro: true },
      { name: "Custom Domain", basic: false, pro: true },
      { name: "Analytics Dashboard", basic: true, pro: true },
      { name: "API Access", basic: false, pro: true },
      { name: "Team Collaboration", basic: false, pro: true },
    ]
    const rowIds = features.map(() => ({ row: uid(), feat: uid(), basic: uid(), pro: uid() }))

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Comparison Table"),

      [cId]: node(cId, "container", sId, [headId, descId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "720px", width: "100%", gap: "48px", alignItems: "center",
      }),

      [headId]: node(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text, textAlign: "center",
      }, { text: "Compare plans", level: "h2" }),

      [descId]: node(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted, textAlign: "center", maxWidth: "520px",
      }, { text: "See which plan is right for you." }),

      [gridId]: node(gridId, "grid", cId, [hRow, ...rowIds.map((r) => r.row)], {
        display: "grid", gridTemplateColumns: "2fr 1fr 1fr", width: "100%",
      }),

      // Header row
      [hRow]: node(hRow, "flex", gridId, [hFeature, hBasic, hPro], {
        display: "grid", gridTemplateColumns: "subgrid", gridColumn: "1 / -1",
        paddingTop: "12px", paddingBottom: "12px",
        borderBottomWidth: "2px", borderStyle: "solid", borderColor: N.text,
      }),
      [hFeature]: node(hFeature, "heading", hRow, [], {
        fontSize: "14px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: "Feature", level: "h4" }),
      [hBasic]: node(hBasic, "heading", hRow, [], {
        fontSize: "14px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text, textAlign: "center",
      }, { text: "Basic", level: "h4" }),
      [hPro]: node(hPro, "heading", hRow, [], {
        fontSize: "14px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text, textAlign: "center",
      }, { text: "Pro", level: "h4" }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[cId].responsiveStyles = {
      tablet: { gap: "36px" },
      mobile: { gap: "32px" },
    }
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "26px" },
    }
    nodes[gridId].responsiveStyles = {
      mobile: { gridTemplateColumns: "2fr 1fr 1fr", fontSize: "13px" },
    }

    features.forEach((feat, i) => {
      const { row, feat: featId, basic, pro } = rowIds[i]
      nodes[row] = node(row, "flex", gridId, [featId, basic, pro], {
        display: "grid", gridTemplateColumns: "subgrid", gridColumn: "1 / -1",
        paddingTop: "12px", paddingBottom: "12px",
        borderBottomWidth: "1px", borderStyle: "solid", borderColor: N.border,
      })
      nodes[featId] = node(featId, "text", row, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.text,
      }, { text: feat.name })
      nodes[basic] = node(basic, "text", row, [], {
        fontSize: "16px", fontWeight: "500", fontFamily: FONT, color: feat.basic ? N.text : N.textMuted, textAlign: "center",
      }, { text: feat.basic ? "\u2713" : "\u2717" })
      nodes[pro] = node(pro, "text", row, [], {
        fontSize: "16px", fontWeight: "500", fontFamily: FONT, color: feat.pro ? N.text : N.textMuted, textAlign: "center",
      }, { text: feat.pro ? "\u2713" : "\u2717" })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 16. Timeline
// ============================================================

const timeline: ComponentDefinition = {
  id: "comp-timeline",
  name: "Timeline",
  category: "content",
  description: "Vertical timeline with 3-4 entries",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), listId = uid()

    const entries = [
      { date: "2023", title: "Founded", desc: "Started with a small team and a big vision to change how people build for the web." },
      { date: "2024 Q1", title: "Seed Round", desc: "Raised our seed round to accelerate product development and grow the team." },
      { date: "2024 Q3", title: "Public Launch", desc: "Launched to the public with thousands of users signing up in the first week." },
      { date: "2025", title: "Series A", desc: "Expanded globally with enterprise features and a growing community of creators." },
    ]
    const entryIds = entries.map(() => ({ wrap: uid(), dot: uid(), content: uid(), date: uid(), title: uid(), desc: uid() }))

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Timeline"),

      [cId]: node(cId, "container", sId, [headId, descId, listId], {
        display: "flex", flexDirection: "column", maxWidth: "640px", width: "100%", gap: "48px", alignItems: "center",
      }),

      [headId]: node(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text, textAlign: "center",
      }, { text: "Our Journey", level: "h2" }),

      [descId]: node(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted, textAlign: "center", maxWidth: "480px",
      }, { text: "Key milestones that shaped who we are today." }),

      [listId]: node(listId, "flex", cId, entryIds.map((e) => e.wrap), {
        display: "flex", flexDirection: "column", gap: "0px", width: "100%",
        borderLeftWidth: "2px", borderStyle: "solid", borderColor: N.border,
        paddingLeft: "32px",
      }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[cId].responsiveStyles = {
      tablet: { gap: "36px" },
      mobile: { gap: "32px" },
    }
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "26px" },
    }
    nodes[listId].responsiveStyles = {
      mobile: { paddingLeft: "24px" },
    }

    entries.forEach((entry, i) => {
      const { wrap, dot, content, date, title, desc } = entryIds[i]
      nodes[wrap] = node(wrap, "flex", listId, [dot, content], {
        display: "flex", flexDirection: "row", gap: "16px", alignItems: "flex-start",
        paddingTop: "24px", paddingBottom: "24px",
        position: "relative",
      })
      // Timeline dot — positioned over the left border line
      nodes[dot] = node(dot, "container", wrap, [], {
        width: "12px", height: "12px", minWidth: "12px",
        borderRadius: "50%",
        backgroundColor: N.border,
        position: "absolute",
        left: "-38px", top: "30px",
        boxShadow: `0 0 0 3px ${N.bg}`,
        display: "flex",
      } as NodeStyles)
      nodes[content] = node(content, "flex", wrap, [date, title, desc], {
        display: "flex", flexDirection: "column", gap: "8px",
      })
      nodes[date] = node(date, "heading", content, [], {
        fontSize: "12px", fontWeight: "600", fontFamily: FONT, color: N.textMuted,
        letterSpacing: "0.05em", textTransform: "uppercase",
      }, { text: entry.date, level: "h4" })
      nodes[title] = node(title, "heading", content, [], {
        fontSize: "20px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: entry.title, level: "h3" })
      nodes[desc] = node(desc, "text", content, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textMuted, lineHeight: "1.6",
      }, { text: entry.desc })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 17. Accordion / FAQ
// ============================================================

const accordionFaq: ComponentDefinition = {
  id: "comp-accordion-faq",
  name: "Accordion / FAQ",
  category: "content",
  description: "4 expandable FAQ entries stacked vertically",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), listId = uid()

    const faqs = [
      { q: "What is included in the free plan?", a: "The free plan includes unlimited projects, basic analytics, community support, and up to 3 team members." },
      { q: "Can I cancel my subscription anytime?", a: "Yes, you can cancel your subscription at any time. Your access will continue until the end of the current billing period." },
      { q: "Do you offer enterprise pricing?", a: "Yes, we offer custom enterprise plans with dedicated support, SLA guarantees, and volume discounts. Contact our sales team for details." },
      { q: "How does the 14-day trial work?", a: "Start your trial with full access to all Pro features. No credit card required. At the end of 14 days, choose a plan or continue with the free tier." },
    ]
    const faqIds = faqs.map(() => ({ wrap: uid(), q: uid(), a: uid() }))

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "FAQ"),

      [cId]: node(cId, "container", sId, [headId, descId, listId], {
        display: "flex", flexDirection: "column", maxWidth: "720px", width: "100%", gap: "48px", alignItems: "center",
      }),

      [headId]: node(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text, textAlign: "center",
      }, { text: "Frequently Asked Questions", level: "h2" }),

      [descId]: node(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted, textAlign: "center", maxWidth: "480px",
      }, { text: "Everything you need to know about our product." }),

      [listId]: node(listId, "flex", cId, faqIds.map((f) => f.wrap), {
        display: "flex", flexDirection: "column", gap: "0px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[cId].responsiveStyles = {
      tablet: { gap: "36px" },
      mobile: { gap: "32px" },
    }
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "26px" },
    }

    faqs.forEach((faq, i) => {
      const { wrap, q, a } = faqIds[i]
      nodes[wrap] = node(wrap, "flex", listId, [q, a], {
        display: "flex", flexDirection: "column", gap: "8px",
        paddingTop: "20px", paddingBottom: "20px",
        borderBottomWidth: "1px", borderStyle: "solid", borderColor: N.border,
      })
      nodes[q] = node(q, "heading", wrap, [], {
        fontSize: "16px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: faq.q, level: "h4" })
      nodes[a] = node(a, "text", wrap, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textMuted, lineHeight: "1.6",
      }, { text: faq.a })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 18. Number Counter
// ============================================================

const numberStats: ComponentDefinition = {
  id: "comp-number-stats",
  name: "Number Counter",
  category: "content",
  description: "Large stat numbers with labels in a grid",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), gridId = uid()

    const stats = [
      { num: "10M+", label: "Active Users" },
      { num: "99.9%", label: "Uptime SLA" },
      { num: "150+", label: "Countries" },
      { num: "4.9/5", label: "User Rating" },
    ]
    const statIds = stats.map(() => ({ wrap: uid(), num: uid(), label: uid() }))

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Number Counter"),

      [cId]: node(cId, "container", sId, [headId, descId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1080px", width: "100%", gap: "48px", alignItems: "center",
      }),

      [headId]: node(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text, textAlign: "center",
      }, { text: "By the numbers", level: "h2" }),

      [descId]: node(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted, textAlign: "center", maxWidth: "520px",
      }, { text: "Trusted by millions of users around the world." }),

      [gridId]: node(gridId, "grid", cId, statIds.map((s) => s.wrap), {
        display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "32px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[cId].responsiveStyles = {
      tablet: { gap: "36px" },
      mobile: { gap: "32px" },
    }
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "26px" },
    }
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "repeat(2, 1fr)" },
      mobile: { gridTemplateColumns: "repeat(2, 1fr)", gap: "24px" },
    }

    stats.forEach((stat, i) => {
      const { wrap, num, label } = statIds[i]
      nodes[wrap] = node(wrap, "flex", gridId, [num, label], {
        display: "flex", flexDirection: "column", alignItems: "center", gap: "8px",
        paddingTop: "24px", paddingBottom: "24px",
      })
      nodes[num] = node(num, "heading", wrap, [], {
        fontSize: "48px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text, textAlign: "center",
      }, { text: stat.num, level: "h2" })
      nodes[num].responsiveStyles = {
        tablet: { fontSize: "40px" },
        mobile: { fontSize: "36px" },
      }
      nodes[label] = node(label, "text", wrap, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT, color: N.textMuted, textAlign: "center", textTransform: "uppercase", letterSpacing: "0.05em",
      }, { text: stat.label })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 19. Text + Video Split
// ============================================================

const textVideoSplit: ComponentDefinition = {
  id: "comp-text-video-split",
  name: "Text + Video Split",
  category: "media",
  description: "Side-by-side layout with video and text content",
  build: () => {
    const sId = uid(), cId = uid(), gridId = uid()
    const leftId = uid(), headId = uid(), descId = uid(), btnId = uid()
    const videoId = uid()

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Text + Video"),

      [cId]: node(cId, "container", sId, [gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
      }),

      [gridId]: node(gridId, "grid", cId, [leftId, videoId], {
        display: "grid", gridTemplateColumns: "1fr 1fr", gap: "48px", width: "100%", alignItems: "center",
      }),

      [leftId]: node(leftId, "flex", gridId, [headId, descId, btnId], {
        display: "flex", flexDirection: "column", gap: "20px", justifyContent: "center",
      }),

      [headId]: node(headId, "heading", leftId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text, lineHeight: "1.2",
      }, { text: "See it in action", level: "h2" }),

      [descId]: node(descId, "text", leftId, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT, color: N.textMuted, lineHeight: "1.6",
      }, { text: "Watch a quick walkthrough of how our platform works. From setup to launch in under five minutes." }),

      [btnId]: node(btnId, "button", leftId, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "8px",
      }, { text: "Watch Demo", variant: "primary", size: "md" }),

      [videoId]: node(videoId, "video", gridId, [], {
        width: "100%", height: "360px", borderRadius: "12px",
        backgroundColor: "color-mix(in srgb, var(--foreground, #0a0a0a) 5%, transparent)",
      }, { src: getPlaceholder("feature", 0), alt: "Demo video", objectFit: "cover", autoplay: false, controls: true }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "26px" },
    }
    nodes[gridId].responsiveStyles = {
      tablet: { gap: "32px" },
      mobile: { gridTemplateColumns: "1fr", gap: "24px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 20. Logo Grid
// ============================================================

const logoGrid: ComponentDefinition = {
  id: "comp-logo-grid",
  name: "Logo Grid",
  category: "social-proof",
  description: "Partner/client logo grid (2 rows of 4)",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), gridId = uid()
    const logos = Array.from({ length: 8 }, () => uid())

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Logo Grid"),

      [cId]: node(cId, "container", sId, [headId, descId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "960px", width: "100%", gap: "48px", alignItems: "center",
      }),

      [headId]: node(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text, textAlign: "center",
      }, { text: "Trusted by industry leaders", level: "h2" }),

      [descId]: node(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted, textAlign: "center", maxWidth: "480px",
      }, { text: "Join hundreds of companies already using our platform." }),

      [gridId]: node(gridId, "grid", cId, logos, {
        display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "24px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[cId].responsiveStyles = {
      tablet: { gap: "36px" },
      mobile: { gap: "32px" },
    }
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "26px" },
    }
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "repeat(3, 1fr)" },
      mobile: { gridTemplateColumns: "repeat(2, 1fr)" },
    }

    logos.forEach((id, i) => {
      nodes[id] = node(id, "image", gridId, [], {
        width: "100%", height: "80px", borderRadius: "8px", opacity: 0.5,
        backgroundColor: "color-mix(in srgb, var(--foreground, #0a0a0a) 5%, transparent)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }, { src: getLogoPlaceholder(i), alt: "Partner logo", objectFit: "contain" })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 21. CTA with Stats
// ============================================================

const ctaStats: ComponentDefinition = {
  id: "comp-cta-stats",
  name: "CTA with Stats",
  category: "cta",
  description: "CTA section with heading, description, button, plus inline stat numbers",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), btnId = uid(), statsRow = uid()

    const stats = [
      { num: "10K+", label: "Users" },
      { num: "99%", label: "Satisfaction" },
      { num: "24/7", label: "Support" },
    ]
    const statIds = stats.map(() => ({ wrap: uid(), num: uid(), label: uid() }))

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "CTA with Stats"),

      [cId]: node(cId, "container", sId, [headId, descId, btnId, statsRow], {
        display: "flex", flexDirection: "column", maxWidth: "640px", width: "100%",
        gap: "24px", alignItems: "center",
      }),

      [headId]: node(headId, "heading", cId, [], {
        fontSize: "40px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.textLight,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Start building today", level: "h2" }),

      [descId]: node(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)",
        textAlign: "center",
      }, { text: "Join thousands of teams shipping faster with our platform." }),

      [btnId]: node(btnId, "button", cId, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.textLight, color: N.bgDark, borderRadius: "8px",
      }, { text: "Get Started Free", variant: "primary", size: "md" }),

      [statsRow]: node(statsRow, "flex", cId, statIds.map((s) => s.wrap), {
        display: "flex", flexDirection: "row", gap: "48px", alignItems: "center",
        marginTop: "16px",
      }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "32px" },
      mobile: { fontSize: "28px" },
    }
    nodes[statsRow].responsiveStyles = {
      mobile: { gap: "32px", flexWrap: "wrap", justifyContent: "center" },
    }

    stats.forEach((stat, i) => {
      const { wrap, num, label } = statIds[i]
      nodes[wrap] = node(wrap, "flex", statsRow, [num, label], {
        display: "flex", flexDirection: "column", alignItems: "center", gap: "4px",
      })
      nodes[num] = node(num, "heading", wrap, [], {
        fontSize: "24px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.textLight,
      }, { text: stat.num, level: "h3" })
      nodes[label] = node(label, "text", wrap, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)",
      }, { text: stat.label })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 22. App Download CTA
// ============================================================

const ctaDownload: ComponentDefinition = {
  id: "comp-cta-download",
  name: "App Download CTA",
  category: "cta",
  description: "CTA with heading, description, and App Store / Google Play buttons",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), btnRow = uid(), btn1 = uid(), btn2 = uid()

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "App Download CTA"),

      [cId]: node(cId, "container", sId, [headId, descId, btnRow], {
        display: "flex", flexDirection: "column", maxWidth: "560px", width: "100%",
        gap: "24px", alignItems: "center",
      }),

      [headId]: node(headId, "heading", cId, [], {
        fontSize: "40px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.textLight,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Get the app", level: "h2" }),

      [descId]: node(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)",
        textAlign: "center",
      }, { text: "Download our app for the best mobile experience. Available on iOS and Android." }),

      [btnRow]: node(btnRow, "flex", cId, [btn1, btn2], {
        display: "flex", flexDirection: "row", gap: "12px", alignItems: "center",
        justifyContent: "center", width: "auto",
      }),

      [btn1]: node(btn1, "button", btnRow, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.textLight, color: N.bgDark, borderRadius: "10px",
        paddingLeft: "24px", paddingRight: "24px", paddingTop: "14px", paddingBottom: "14px",
      }, { text: "App Store", variant: "primary", size: "md" }),

      [btn2]: node(btn2, "button", btnRow, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.textLight, color: N.bgDark, borderRadius: "10px",
        paddingLeft: "24px", paddingRight: "24px", paddingTop: "14px", paddingBottom: "14px",
      }, { text: "Google Play", variant: "primary", size: "md" }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "32px" },
      mobile: { fontSize: "28px" },
    }
    nodes[btnRow].responsiveStyles = {
      mobile: { flexDirection: "column", width: "100%" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 23. Testimonial — Large Quote
// ============================================================

const testimonialLarge: ComponentDefinition = {
  id: "comp-testimonial-large",
  name: "Testimonial \u2014 Large Quote",
  category: "social-proof",
  description: "Large blockquote style testimonial with big quote text, author name, and role",
  build: () => {
    const sId = uid(), cId = uid(), quoteMarkId = uid(), quoteId = uid(), authorId = uid(), roleId = uid()

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "100px", paddingBottom: "100px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Testimonial Large"),

      [cId]: node(cId, "container", sId, [quoteMarkId, quoteId, authorId, roleId], {
        display: "flex", flexDirection: "column", maxWidth: "800px", width: "100%",
        gap: "24px", alignItems: "center",
      }),

      [quoteMarkId]: node(quoteMarkId, "text", cId, [], {
        fontSize: "72px", fontWeight: "700", fontFamily: "Georgia, serif", color: N.textMuted,
        lineHeight: "1", textAlign: "center",
      }, { text: "\u201C" }),

      [quoteId]: node(quoteId, "text", cId, [], {
        fontSize: "32px", fontWeight: "400", fontFamily: FONT, color: N.text,
        textAlign: "center", lineHeight: "1.5", fontStyle: "italic",
      }, { text: "This is the most intuitive tool we have ever used. It transformed our workflow and saved us hundreds of hours every month." }),

      [authorId]: node(authorId, "heading", cId, [], {
        fontSize: "16px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", marginTop: "8px",
      }, { text: "Alex Rivera", level: "h4" }),

      [roleId]: node(roleId, "text", cId, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center",
      }, { text: "VP of Engineering, Acme Corp" }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "72px", paddingBottom: "72px" },
      mobile: { paddingTop: "56px", paddingBottom: "56px" },
    }
    nodes[quoteMarkId].responsiveStyles = {
      mobile: { fontSize: "56px" },
    }
    nodes[quoteId].responsiveStyles = {
      tablet: { fontSize: "26px" },
      mobile: { fontSize: "22px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 24. Rating Display
// ============================================================

const ratingDisplay: ComponentDefinition = {
  id: "comp-rating-display",
  name: "Rating Display",
  category: "social-proof",
  description: "Stars + rating text + review count in a centered layout",
  build: () => {
    const sId = uid(), cId = uid(), starsRow = uid(), ratingText = uid(), reviewCount = uid()
    const starIds = Array.from({ length: 5 }, () => uid())

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "48px", paddingBottom: "48px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Rating Display"),

      [cId]: node(cId, "container", sId, [starsRow, ratingText, reviewCount], {
        display: "flex", flexDirection: "column", maxWidth: "480px", width: "100%",
        gap: "8px", alignItems: "center",
      }),

      [starsRow]: node(starsRow, "flex", cId, starIds, {
        display: "flex", flexDirection: "row", gap: "4px", alignItems: "center",
      }),

      [ratingText]: node(ratingText, "heading", cId, [], {
        fontSize: "28px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: "4.9 out of 5", level: "h3" }),

      [reviewCount]: node(reviewCount, "text", cId, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center",
      }, { text: "Based on 2,400+ reviews" }),
    }

    nodes[sId].responsiveStyles = {
      mobile: { paddingTop: "36px", paddingBottom: "36px" },
    }
    nodes[ratingText].responsiveStyles = {
      mobile: { fontSize: "24px" },
    }

    starIds.forEach((id) => {
      nodes[id] = node(id, "text", starsRow, [], {
        fontSize: "24px", color: "#facc15",
      }, { text: "\u2605" })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 25. Bento Grid
// ============================================================

const bentoGrid: ComponentDefinition = {
  id: "comp-bento-grid",
  name: "Bento Grid",
  category: "content",
  description: "Asymmetric feature grid with mixed-size cards",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), gridId = uid()

    const cards = [
      { title: "Analytics", desc: "Real-time insights and dashboards to track every metric.", span: "col2" },
      { title: "Security", desc: "Enterprise-grade encryption and compliance built in.", span: "normal" },
      { title: "Integrations", desc: "Connect with 200+ tools your team already uses.", span: "normal" },
      { title: "Collaboration", desc: "Work together seamlessly with real-time editing and comments.", span: "normal" },
      { title: "Automation", desc: "Automate repetitive tasks and streamline your workflows.", span: "col2" },
    ]
    const cardIds = cards.map(() => ({ wrap: uid(), title: uid(), desc: uid() }))

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Bento Grid"),

      [cId]: node(cId, "container", sId, [headId, descId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1080px", width: "100%", gap: "48px", alignItems: "center",
      }),

      [headId]: node(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text, textAlign: "center",
      }, { text: "Everything in one place", level: "h2" }),

      [descId]: node(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted, textAlign: "center", maxWidth: "520px",
      }, { text: "A powerful suite of tools designed to work together." }),

      [gridId]: node(gridId, "grid", cId, cardIds.map((c) => c.wrap), {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[cId].responsiveStyles = {
      tablet: { gap: "36px" },
      mobile: { gap: "32px" },
    }
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "26px" },
    }
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "repeat(2, 1fr)" },
      mobile: { gridTemplateColumns: "1fr" },
    }

    cards.forEach((card, i) => {
      const { wrap, title, desc } = cardIds[i]
      const spanStyle: NodeStyles = card.span === "col2"
        ? { gridColumn: "span 2" }
        : {}
      nodes[wrap] = node(wrap, "flex", gridId, [title, desc], {
        display: "flex", flexDirection: "column", gap: "12px",
        paddingTop: "28px", paddingBottom: "28px", paddingLeft: "28px", paddingRight: "28px",
        borderRadius: "12px", borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        backgroundColor: "color-mix(in srgb, var(--foreground, #0a0a0a) 2%, transparent)",
        ...spanStyle,
      })
      if (card.span === "col2") {
        nodes[wrap].responsiveStyles = {
          mobile: { gridColumn: "span 1" },
        }
      }
      nodes[title] = node(title, "heading", wrap, [], {
        fontSize: "18px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: card.title, level: "h3" })
      nodes[desc] = node(desc, "text", wrap, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.textMuted, lineHeight: "1.6",
      }, { text: card.desc })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 26. Banner Bar
// ============================================================

const bannerBar: ComponentDefinition = {
  id: "comp-banner-bar",
  name: "Banner Bar",
  category: "cta",
  description: "Thin announcement bar with centered text and optional CTA link",
  build: () => {
    const sId = uid(), cId = uid(), rowId = uid(), textId = uid(), linkId = uid()

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "10px", paddingBottom: "10px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Banner Bar"),

      [cId]: node(cId, "container", sId, [rowId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        alignItems: "center",
      }),

      [rowId]: node(rowId, "flex", cId, [textId, linkId], {
        display: "flex", flexDirection: "row", gap: "8px", alignItems: "center", justifyContent: "center",
      }),

      [textId]: node(textId, "text", rowId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT, color: N.textLight,
      }, { text: "We just launched v2.0 with exciting new features." }),

      [linkId]: node(linkId, "text", rowId, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT, color: N.textLight,
        textDecoration: "underline",
      }, { text: "Learn more \u2192" }),
    }

    nodes[rowId].responsiveStyles = {
      mobile: { flexDirection: "column", gap: "4px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 26. Hero Image Banner (full-width image with text overlay)
// ============================================================

const heroImageBanner: ComponentDefinition = {
  id: "comp-hero-image-banner",
  name: "Hero Image Banner",
  category: "media",
  description: "Full-width image hero with text overlay and CTA",
  build: () => {
    const sId = uid(), overlayId = uid(), cId = uid(), tagId = uid(), headId = uid(), descId = uid(), btnRowId = uid(), btn1Id = uid(), btn2Id = uid()

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [overlayId, cId], {
        position: "relative", width: "100%", minHeight: "600px",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        paddingTop: "80px", paddingBottom: "80px", paddingLeft: "24px", paddingRight: "24px",
        overflow: "hidden",
        backgroundImage: "https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750",
        backgroundSize: "cover", backgroundPosition: "center",
      }, {}, "Hero Image Banner"),

      [overlayId]: node(overlayId, "container", sId, [], {
        position: "absolute", top: "0", left: "0", width: "100%", height: "100%",
        backgroundColor: "rgba(0,0,0,0.55)",
        display: "flex",
      } as NodeStyles),

      [cId]: node(cId, "container", sId, [tagId, headId, descId, btnRowId], {
        display: "flex", flexDirection: "column", maxWidth: "720px", width: "100%",
        gap: "24px", alignItems: "center", position: "relative", zIndex: 1,
        marginLeft: "auto", marginRight: "auto",
      }),

      [tagId]: node(tagId, "text", cId, [], {
        fontSize: "12px", fontWeight: "600", fontFamily: FONT, color: "rgba(255,255,255,0.7)",
        letterSpacing: "0.1em", textTransform: "uppercase", textAlign: "center",
      }, { text: "Welcome" }),

      [headId]: node(headId, "heading", cId, [], {
        fontSize: "52px", fontWeight: "700", fontFamily: FONT_HEADING, color: "#ffffff",
        textAlign: "center", lineHeight: "1.1",
      }, { text: "Build something amazing", level: "h1" }),

      [descId]: node(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: "rgba(255,255,255,0.85)",
        textAlign: "center", maxWidth: "520px", lineHeight: "1.6",
      }, { text: "Create stunning websites with a powerful visual editor. No code required." }),

      [btnRowId]: node(btnRowId, "flex", cId, [btn1Id, btn2Id], {
        display: "flex", gap: "12px", alignItems: "center", justifyContent: "center",
        width: "auto",
      }),

      [btn1Id]: node(btn1Id, "button", btnRowId, [], {
        fontSize: "15px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: "#ffffff", color: "#0a0a0a", borderRadius: "8px",
      }, { text: "Get Started", variant: "primary", size: "lg" }),

      [btn2Id]: node(btn2Id, "button", btnRowId, [], {
        fontSize: "15px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: "transparent", color: "#ffffff", borderRadius: "8px",
        borderWidth: "1px", borderStyle: "solid", borderColor: "rgba(255,255,255,0.3)",
      }, { text: "Learn More", variant: "outline", size: "lg" }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { minHeight: "480px", paddingTop: "60px", paddingBottom: "60px" },
      mobile: { minHeight: "400px", paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "40px" },
      mobile: { fontSize: "32px" },
    }
    nodes[descId].responsiveStyles = {
      mobile: { fontSize: "16px" },
    }
    nodes[btnRowId].responsiveStyles = {
      mobile: { flexDirection: "column", width: "100%" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 27. Fullscreen Video Section
// ============================================================

const fullscreenVideo: ComponentDefinition = {
  id: "comp-fullscreen-video",
  name: "Fullscreen Video",
  category: "media",
  description: "Full-width video section with overlay text",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), videoId = uid()

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId, videoId], {
        position: "relative", width: "100%",
        display: "flex", flexDirection: "column", alignItems: "center",
        paddingTop: "0px", paddingBottom: "0px",
        overflow: "hidden", backgroundColor: "#000000",
      }, {}, "Fullscreen Video"),

      [cId]: node(cId, "container", sId, [headId, descId], {
        display: "flex", flexDirection: "column", maxWidth: "720px", width: "100%",
        gap: "16px", alignItems: "center",
        paddingTop: "48px", paddingBottom: "24px",
        marginLeft: "auto", marginRight: "auto",
      }),

      [headId]: node(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: "#ffffff",
        textAlign: "center",
      }, { text: "Watch our story", level: "h2" }),

      [descId]: node(descId, "text", cId, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT, color: "rgba(255,255,255,0.7)",
        textAlign: "center", maxWidth: "480px",
      }, { text: "A short look at what we do and why we do it." }),

      [videoId]: node(videoId, "video", sId, [], {
        width: "100%", maxWidth: "960px", height: "540px",
        marginLeft: "auto", marginRight: "auto",
        borderRadius: "0px",
      }, { src: getPlaceholder("hero", 0), alt: "Video", objectFit: "cover", autoplay: false, controls: true, muted: true }),
    }

    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "26px" },
    }
    nodes[videoId].responsiveStyles = {
      tablet: { height: "400px" },
      mobile: { height: "240px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 28. Fullscreen Image Section
// ============================================================

const fullscreenImage: ComponentDefinition = {
  id: "comp-fullscreen-image",
  name: "Fullscreen Image",
  category: "media",
  description: "Full-width image section with optional caption",
  build: () => {
    const sId = uid(), imgId = uid(), captionId = uid()

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [imgId, captionId], {
        position: "relative", width: "100%",
        display: "flex", flexDirection: "column", alignItems: "center",
        paddingTop: "0px", paddingBottom: "0px",
        overflow: "hidden", backgroundColor: N.bg,
      }, {}, "Fullscreen Image"),

      [imgId]: node(imgId, "image", sId, [], {
        width: "100%", height: "auto", maxHeight: "80vh",
      }, { src: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1920&q=80", alt: "Full width image", objectFit: "cover" }),

      [captionId]: node(captionId, "text", sId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", paddingTop: "12px", paddingBottom: "12px",
      }, { text: "A caption describing the image above." }),
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 29. Single Blog Card
// ============================================================

const singleBlogCard: ComponentDefinition = {
  id: "comp-single-blog",
  name: "Single Blog Card",
  category: "content",
  description: "Featured blog post section showing the latest article",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), blogId = uid()

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Featured Blog Post"),

      [cId]: node(cId, "container", sId, [headId, descId, blogId], {
        display: "flex", flexDirection: "column", maxWidth: "720px", width: "100%",
        gap: "32px", alignItems: "center",
        marginLeft: "auto", marginRight: "auto",
      }),

      [headId]: node(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: "From the blog", level: "h2" }),

      [descId]: node(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "480px",
      }, { text: "Our latest article" }),

      [blogId]: node(blogId, "blog-list", cId, [], {
        width: "100%",
      }, { blogLayout: "full", blogLimit: 1, blogShowExcerpt: true, blogShowImage: true, blogShowDate: true }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "26px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 30. Single Portfolio Card
// ============================================================

const singlePortfolioCard: ComponentDefinition = {
  id: "comp-single-portfolio",
  name: "Single Portfolio Card",
  category: "content",
  description: "Featured portfolio project section showing the latest project",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), portfolioId = uid()

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Featured Portfolio"),

      [cId]: node(cId, "container", sId, [headId, descId, portfolioId], {
        display: "flex", flexDirection: "column", maxWidth: "720px", width: "100%",
        gap: "32px", alignItems: "center",
        marginLeft: "auto", marginRight: "auto",
      }),

      [headId]: node(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: "Featured project", level: "h2" }),

      [descId]: node(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "480px",
      }, { text: "Check out our latest work" }),

      [portfolioId]: node(portfolioId, "portfolio-grid", cId, [], {
        width: "100%",
      }, { portfolioLayout: "full", portfolioLimit: 1, portfolioShowDescription: true }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "26px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ---- Animated Counter ----

const animatedCounter: ComponentDefinition = {
  id: "comp-animated-counter",
  name: "Animated Counter",
  category: "content",
  description: "Numbers that count up when scrolled into view",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), gridId = uid()

    const stats = [
      { target: 500, suffix: "+", label: "Projects Delivered" },
      { target: 98, suffix: "%", label: "Client Satisfaction" },
      { target: 12, suffix: "+", label: "Years Experience" },
      { target: 50, suffix: "+", label: "Team Members" },
    ]
    const statIds = stats.map(() => ({ wrap: uid(), counter: uid(), label: uid() }))

    const nodes: Record<string, EditorNode> = {
      [sId]: node(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Animated Counter"),

      [cId]: node(cId, "container", sId, [headId, descId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1080px", width: "100%", gap: "48px", alignItems: "center",
      }),

      [headId]: node(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text, textAlign: "center",
      }, { text: "Our Impact", level: "h2" }),

      [descId]: node(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted, textAlign: "center", maxWidth: "520px",
      }, { text: "Numbers that speak for themselves." }),

      [gridId]: node(gridId, "grid", cId, statIds.map((s) => s.wrap), {
        display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "32px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "repeat(2, 1fr)" },
      mobile: { gridTemplateColumns: "repeat(2, 1fr)", gap: "24px" },
    }
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "26px" },
    }

    stats.forEach((stat, i) => {
      const { wrap, counter, label } = statIds[i]
      nodes[wrap] = node(wrap, "flex", gridId, [counter, label], {
        display: "flex", flexDirection: "column", alignItems: "center", gap: "8px",
        paddingTop: "24px", paddingBottom: "24px",
      })
      nodes[counter] = node(counter, "counter", wrap, [], {
        fontSize: "48px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text, textAlign: "center",
      }, { counterTarget: stat.target, counterSuffix: stat.suffix, counterDuration: 2000, counterPrefix: "" })
      nodes[counter].responsiveStyles = {
        tablet: { fontSize: "40px" },
        mobile: { fontSize: "36px" },
      }
      nodes[label] = node(label, "text", wrap, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT, color: N.textMuted, textAlign: "center", textTransform: "uppercase", letterSpacing: "0.05em",
      }, { text: stat.label })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Registry
// ============================================================

const LEGACY_COMPONENTS: ComponentDefinition[] = [
  navbar,
  navbarCentered,
  navbarCta,
  navbarDark,
  megaMenu,
  logoTicker,
  statsBar,
  featureCards,
  testimonial,
  ctaBanner,
  imageTextSplit,
  galleryGrid,
  footer,
  newsletter,
  comparisonTable,
  timeline,
  accordionFaq,
  numberStats,
  textVideoSplit,
  logoGrid,
  ctaStats,
  ctaDownload,
  testimonialLarge,
  ratingDisplay,
  bentoGrid,
  bannerBar,
  heroImageBanner,
  fullscreenVideo,
  fullscreenImage,
  singleBlogCard,
  singlePortfolioCard,
  animatedCounter,
]

export const COMPONENT_LIBRARY: ComponentDefinition[] = [
  ...LEGACY_COMPONENTS,
  ...NEW_COMPONENTS,
]

export const COMPONENT_CATEGORIES: { key: ComponentCategory | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "navigation", label: "Navigation" },
  { key: "hero", label: "Hero" },
  { key: "features", label: "Features" },
  { key: "testimonials", label: "Testimonials" },
  { key: "cta", label: "CTA" },
  { key: "pricing", label: "Pricing" },
  { key: "content", label: "Content" },
  { key: "social-proof", label: "Social Proof" },
  { key: "headers", label: "Headers" },
  { key: "footers", label: "Footers" },
  { key: "blog", label: "Blog" },
  { key: "portfolio", label: "Portfolio" },
  { key: "forms", label: "Forms" },
  { key: "ecommerce", label: "E-Commerce" },
  { key: "media", label: "Media" },
  { key: "utility", label: "Utility" },
]

// ---- Insert helper (remaps all IDs) ----

export function buildComponentNodes(
  component: ComponentDefinition
): { nodes: Record<string, EditorNode>; rootNodeIds: string[] } {
  const { nodes: rawNodes, rootNodeIds: rawRootIds } = component.build()

  const idMap = new Map<string, string>()
  for (const id of Object.keys(rawNodes)) {
    idMap.set(id, crypto.randomUUID().slice(0, 12))
  }

  const newNodes: Record<string, EditorNode> = {}
  for (const [oldId, n] of Object.entries(rawNodes)) {
    const newId = idMap.get(oldId)!
    // Remap any ID references inside props (e.g. dropdownContentId)
    const remappedProps = { ...n.props }
    if (remappedProps.dropdownContentId && idMap.has(remappedProps.dropdownContentId as string)) {
      remappedProps.dropdownContentId = idMap.get(remappedProps.dropdownContentId as string)
    }
    newNodes[newId] = {
      ...n,
      id: newId,
      parentId: n.parentId ? idMap.get(n.parentId) ?? n.parentId : null,
      children: n.children.map((cid) => idMap.get(cid) ?? cid),
      props: remappedProps,
    }
  }

  return {
    nodes: newNodes,
    rootNodeIds: rawRootIds.map((id) => idMap.get(id) ?? id),
  }
}
