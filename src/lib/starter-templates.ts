// ============================================================
// Starter Layout Templates — Light & Dark Variants
// Designed to match Framer's clean, minimal aesthetic
// ============================================================

import type { EditorNode, NodeStyles, NodeProps } from "@/types/editor-nodes"

// ---- Types ----

export type TemplateCategory =
  | "hero"
  | "features"
  | "testimonials"
  | "cta"
  | "pricing"
  | "footer"
  | "faq"
  | "contact"
  | "about"
  | "content"
  | "layouts"

export type TemplateVariant = "light" | "dark"

export interface StarterTemplate {
  id: string
  name: string
  category: TemplateCategory
  description: string
  variants: TemplateVariant[]
  build: (variant: TemplateVariant) => {
    nodes: Record<string, EditorNode>
    rootNodeIds: string[]
  }
}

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
// When no theme is set, falls back to light defaults

const THEMED_LIGHT = {
  bg: "var(--background, #ffffff)",
  bgAlt: "var(--muted, #fafafa)",
  bgCard: "var(--background, #ffffff)",
  text: "var(--foreground, #0a0a0a)",
  textSecondary: "var(--foreground, #404040)",
  textMuted: "color-mix(in srgb, var(--foreground, #0a0a0a) 55%, transparent)",
  primary: "var(--primary, #0a0a0a)",
  primaryText: "var(--background, #fafafa)",
  border: "var(--muted, #e5e5e5)",
  borderLight: "color-mix(in srgb, var(--muted, #e5e5e5) 50%, transparent)",
  cardShadow: "0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)",
}

const THEMED_DARK = {
  bg: "var(--foreground, #0a0a0a)",
  bgAlt: "color-mix(in srgb, var(--foreground, #0a0a0a) 85%, var(--background, #ffffff))",
  bgCard: "color-mix(in srgb, var(--foreground, #0a0a0a) 90%, var(--background, #ffffff))",
  text: "var(--background, #fafafa)",
  textSecondary: "color-mix(in srgb, var(--background, #fafafa) 80%, transparent)",
  textMuted: "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)",
  primary: "var(--primary, #fafafa)",
  primaryText: "var(--foreground, #0a0a0a)",
  border: "color-mix(in srgb, var(--background, #fafafa) 15%, transparent)",
  borderLight: "color-mix(in srgb, var(--background, #fafafa) 8%, transparent)",
  cardShadow: "0 1px 3px rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.2)",
}

function palette(variant: TemplateVariant) {
  return variant === "dark" ? THEMED_DARK : THEMED_LIGHT
}

// Shared font base — falls back to theme font
const FONT = "var(--gs-font-body, 'Inter', sans-serif)"
const FONT_HEADING = "var(--gs-font-heading, 'Inter', sans-serif)"

// ============================================================
// 1. Hero — Centered
// ============================================================

const heroCentered: StarterTemplate = {
  id: "hero-centered",
  name: "Hero — Centered",
  category: "hero",
  description: "Clean centered headline with subtitle and action buttons",
  variants: ["light", "dark"],
  build: (variant) => {
    const c = palette(variant)
    const sectionId = uid()
    const containerId = uid()
    const tagId = uid()
    const headingId = uid()
    const subtitleId = uid()
    const btnRowId = uid()
    const btn1Id = uid()
    const btn2Id = uid()

    const nodes: Record<string, EditorNode> = {
      [sectionId]: node(sectionId, "section", null, [containerId], {
        backgroundColor: c.bg,
        paddingTop: "100px",
        paddingBottom: "100px",
        paddingLeft: "24px",
        paddingRight: "24px",
      }, {}, "Hero"),

      [containerId]: node(containerId, "container", sectionId, [tagId, headingId, subtitleId, btnRowId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        maxWidth: "720px",
        marginLeft: "auto",
        marginRight: "auto",
        gap: "20px",
      }),

      [tagId]: node(tagId, "text", containerId, [], {
        fontSize: "13px",
        fontWeight: "500",
        fontFamily: FONT,
        color: c.textMuted,
        letterSpacing: "0.02em",
        backgroundColor: "color-mix(in srgb, var(--foreground, #0a0a0a) 5%, transparent)",
        paddingTop: "6px",
        paddingBottom: "6px",
        paddingLeft: "14px",
        paddingRight: "14px",
        borderRadius: "100px",
      }, { text: "Now in beta — Try it free" }),

      [headingId]: node(headingId, "heading", containerId, [], {
        fontSize: "56px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        lineHeight: "1.08",
        letterSpacing: "-0.035em",
        textAlign: "center",
        color: c.text,
      }, { text: "Build websites\nwithout code", level: "h1" }),

      [subtitleId]: node(subtitleId, "text", containerId, [], {
        fontSize: "17px",
        fontFamily: FONT,
        lineHeight: "1.6",
        textAlign: "center",
        color: c.textMuted,
        maxWidth: "480px",
      }, { text: "A visual site builder for designers and teams. Create, iterate, and publish — all from one place." }),

      [btnRowId]: node(btnRowId, "flex", containerId, [btn1Id, btn2Id], {
        display: "flex",
        flexDirection: "row",
        gap: "10px",
        alignItems: "center",
        justifyContent: "center",
        marginTop: "8px",
      }),

      [btn1Id]: node(btn1Id, "button", btnRowId, [], {
        backgroundColor: c.primary,
        color: c.primaryText,
        paddingTop: "12px",
        paddingBottom: "12px",
        paddingLeft: "24px",
        paddingRight: "24px",
        borderRadius: "10px",
        fontSize: "14px",
        fontWeight: "500",
        fontFamily: FONT,
      }, { text: "Start for free", variant: "primary" }),

      [btn2Id]: node(btn2Id, "button", btnRowId, [], {
        backgroundColor: "transparent",
        color: c.text,
        paddingTop: "12px",
        paddingBottom: "12px",
        paddingLeft: "24px",
        paddingRight: "24px",
        borderRadius: "10px",
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: c.border,
        fontSize: "14px",
        fontWeight: "500",
        fontFamily: FONT,
      }, { text: "See examples", variant: "outline" }),
    }

    nodes[sectionId].responsiveStyles = {
      tablet: { paddingTop: "80px", paddingBottom: "80px" },
      mobile: { paddingTop: "60px", paddingBottom: "60px" },
    }
    nodes[headingId].responsiveStyles = {
      tablet: { fontSize: "44px" },
      mobile: { fontSize: "36px" },
    }
    nodes[subtitleId].responsiveStyles = {
      mobile: { fontSize: "15px" },
    }
    nodes[btnRowId].responsiveStyles = {
      mobile: { flexWrap: "wrap", justifyContent: "center" },
    }

    return { nodes, rootNodeIds: [sectionId] }
  },
}

// ============================================================
// 2. Hero — Split (Image + Text)
// ============================================================

const heroSplit: StarterTemplate = {
  id: "hero-split",
  name: "Hero — Split",
  category: "hero",
  description: "Text on the left, image on the right",
  variants: ["light", "dark"],
  build: (variant) => {
    const c = palette(variant)
    const sectionId = uid()
    const containerId = uid()
    const leftColId = uid()
    const rightColId = uid()
    const tagId = uid()
    const headingId = uid()
    const textId = uid()
    const btnRowId = uid()
    const btn1Id = uid()
    const btn2Id = uid()
    const imageId = uid()

    const nodes: Record<string, EditorNode> = {
      [sectionId]: node(sectionId, "section", null, [containerId], {
        backgroundColor: c.bg,
        paddingTop: "80px",
        paddingBottom: "80px",
        paddingLeft: "24px",
        paddingRight: "24px",
      }, {}, "Hero"),

      [containerId]: node(containerId, "columns", sectionId, [leftColId, rightColId], {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "48px",
        maxWidth: "1120px",
        marginLeft: "auto",
        marginRight: "auto",
        alignItems: "center",
      }, { columnsLayout: "1fr 1fr" }),

      [leftColId]: node(leftColId, "flex", containerId, [tagId, headingId, textId, btnRowId], {
        display: "flex",
        flexDirection: "column",
        gap: "18px",
      }),

      [tagId]: node(tagId, "text", leftColId, [], {
        fontSize: "13px",
        fontWeight: "500",
        fontFamily: FONT,
        color: c.textMuted,
        letterSpacing: "0.02em",
      }, { text: "Introducing v2.0" }),

      [headingId]: node(headingId, "heading", leftColId, [], {
        fontSize: "44px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        lineHeight: "1.1",
        letterSpacing: "-0.03em",
        color: c.text,
      }, { text: "Design your website visually", level: "h1" }),

      [textId]: node(textId, "text", leftColId, [], {
        fontSize: "16px",
        fontFamily: FONT,
        lineHeight: "1.65",
        color: c.textMuted,
      }, { text: "A powerful visual builder that lets you create stunning websites without writing a single line of code. Fast, flexible, and free to start." }),

      [btnRowId]: node(btnRowId, "flex", leftColId, [btn1Id, btn2Id], {
        display: "flex",
        flexDirection: "row",
        gap: "10px",
        alignItems: "center",
        marginTop: "4px",
      }),

      [btn1Id]: node(btn1Id, "button", btnRowId, [], {
        backgroundColor: c.primary,
        color: c.primaryText,
        paddingTop: "11px",
        paddingBottom: "11px",
        paddingLeft: "22px",
        paddingRight: "22px",
        borderRadius: "10px",
        fontSize: "14px",
        fontWeight: "500",
        fontFamily: FONT,
      }, { text: "Get started", variant: "primary" }),

      [btn2Id]: node(btn2Id, "button", btnRowId, [], {
        backgroundColor: "transparent",
        color: c.textMuted,
        paddingTop: "11px",
        paddingBottom: "11px",
        paddingLeft: "0px",
        paddingRight: "0px",
        fontSize: "14px",
        fontWeight: "500",
        fontFamily: FONT,
      }, { text: "Learn more →", variant: "ghost" }),

      [rightColId]: node(rightColId, "flex", containerId, [imageId], {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }),

      [imageId]: node(imageId, "image", rightColId, [], {
        width: "100%",
        borderRadius: "16px",
        aspectRatio: "4/3",
        backgroundColor: "color-mix(in srgb, var(--foreground, #0a0a0a) 5%, transparent)",
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: c.borderLight,
      }, { src: "", alt: "Product screenshot", objectFit: "cover" }),
    }

    nodes[sectionId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[containerId].responsiveStyles = {
      tablet: { gap: "36px" },
      mobile: { gridTemplateColumns: "1fr", gap: "32px" },
    }
    nodes[headingId].responsiveStyles = {
      tablet: { fontSize: "36px" },
      mobile: { fontSize: "32px" },
    }
    nodes[btnRowId].responsiveStyles = {
      mobile: { flexWrap: "wrap" },
    }

    return { nodes, rootNodeIds: [sectionId] }
  },
}

// ============================================================
// 3. Features — 3-Column Grid
// ============================================================

const features3Col: StarterTemplate = {
  id: "features-3col",
  name: "Features — 3 Columns",
  category: "features",
  description: "Three feature cards with icons and descriptions",
  variants: ["light", "dark"],
  build: (variant) => {
    const c = palette(variant)
    const sectionId = uid()
    const containerId = uid()
    const headerColId = uid()
    const headerTagId = uid()
    const headerHeadingId = uid()
    const headerTextId = uid()
    const gridId = uid()

    const featureData = [
      { icon: "Zap", title: "Lightning fast", desc: "Built for speed with instant page loads and seamless transitions across all devices." },
      { icon: "Lock", title: "Secure by default", desc: "Enterprise-grade security with SSL, automatic backups, and built-in DDoS protection." },
      { icon: "Paintbrush", title: "Fully customizable", desc: "Control every pixel. Customize colors, fonts, spacing, and animations with ease." },
    ]

    const featureIds = featureData.map(() => ({
      card: uid(), iconWrap: uid(), icon: uid(), heading: uid(), text: uid(),
    }))

    const nodes: Record<string, EditorNode> = {
      [sectionId]: node(sectionId, "section", null, [containerId], {
        backgroundColor: c.bg,
        paddingTop: "80px",
        paddingBottom: "80px",
        paddingLeft: "24px",
        paddingRight: "24px",
      }, {}, "Features"),

      [containerId]: node(containerId, "container", sectionId, [headerColId, gridId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        maxWidth: "1120px",
        marginLeft: "auto",
        marginRight: "auto",
        gap: "48px",
      }),

      [headerColId]: node(headerColId, "flex", containerId, [headerTagId, headerHeadingId, headerTextId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "12px",
        maxWidth: "540px",
      }),

      [headerTagId]: node(headerTagId, "text", headerColId, [], {
        fontSize: "13px",
        fontWeight: "500",
        fontFamily: FONT,
        color: c.textMuted,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
      }, { text: "Features" }),

      [headerHeadingId]: node(headerHeadingId, "heading", headerColId, [], {
        fontSize: "36px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        lineHeight: "1.15",
        letterSpacing: "-0.03em",
        textAlign: "center",
        color: c.text,
      }, { text: "Everything you need to ship", level: "h2" }),

      [headerTextId]: node(headerTextId, "text", headerColId, [], {
        fontSize: "16px",
        fontFamily: FONT,
        lineHeight: "1.6",
        textAlign: "center",
        color: c.textMuted,
      }, { text: "All the tools to build, launch, and grow your website." }),

      [gridId]: node(gridId, "grid", containerId, featureIds.map(f => f.card), {
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        gap: "20px",
        width: "100%",
      }),
    }

    nodes[sectionId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[containerId].responsiveStyles = {
      tablet: { gap: "40px" },
      mobile: { gap: "32px" },
    }
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "1fr 1fr", gap: "16px" },
      mobile: { gridTemplateColumns: "1fr" },
    }
    nodes[headerHeadingId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "28px" },
    }

    featureData.forEach((feature, i) => {
      const ids = featureIds[i]

      nodes[ids.card] = node(ids.card, "flex", gridId, [ids.iconWrap, ids.heading, ids.text], {
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        backgroundColor: c.bgCard,
        paddingTop: "28px",
        paddingBottom: "28px",
        paddingLeft: "28px",
        paddingRight: "28px",
        borderRadius: "14px",
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: c.border,
      })

      nodes[ids.iconWrap] = node(ids.iconWrap, "flex", ids.card, [ids.icon], {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "40px",
        height: "40px",
        borderRadius: "10px",
        backgroundColor: "color-mix(in srgb, var(--foreground, #0a0a0a) 5%, transparent)",
      })

      nodes[ids.icon] = node(ids.icon, "icon", ids.iconWrap, [], {
        color: c.text,
      }, { iconName: feature.icon, iconSize: 18 })

      nodes[ids.heading] = node(ids.heading, "heading", ids.card, [], {
        fontSize: "16px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        color: c.text,
        letterSpacing: "-0.01em",
      }, { text: feature.title, level: "h3" })

      nodes[ids.text] = node(ids.text, "text", ids.card, [], {
        fontSize: "14px",
        fontFamily: FONT,
        lineHeight: "1.6",
        color: c.textMuted,
      }, { text: feature.desc })
    })

    return { nodes, rootNodeIds: [sectionId] }
  },
}

// ============================================================
// 4. Testimonials — Cards
// ============================================================

const testimonialCards: StarterTemplate = {
  id: "testimonials-cards",
  name: "Testimonials — Cards",
  category: "testimonials",
  description: "Three testimonial cards with quotes and avatars",
  variants: ["light", "dark"],
  build: (variant) => {
    const c = palette(variant)
    const sectionId = uid()
    const containerId = uid()
    const headerColId = uid()
    const headerTagId = uid()
    const headingId = uid()
    const gridId = uid()

    const testimonials = [
      { quote: "This tool completely transformed how we build. We shipped our new site in half the time.", name: "Sarah Chen", role: "Head of Design" },
      { quote: "The best site builder I've ever used. Intuitive, fast, and the output is pixel-perfect.", name: "Marcus Johnson", role: "Founder, StartupX" },
      { quote: "Our conversion rate went up 40% after switching. The design quality is unmatched.", name: "Elena Rodriguez", role: "Marketing Lead" },
    ]

    const cardIds = testimonials.map(() => ({
      card: uid(), stars: uid(), quote: uid(), authorRow: uid(), authorInitial: uid(), authorInfo: uid(), authorName: uid(), authorRole: uid(),
    }))

    const nodes: Record<string, EditorNode> = {
      [sectionId]: node(sectionId, "section", null, [containerId], {
        backgroundColor: c.bgAlt,
        paddingTop: "80px",
        paddingBottom: "80px",
        paddingLeft: "24px",
        paddingRight: "24px",
      }, {}, "Testimonials"),

      [containerId]: node(containerId, "container", sectionId, [headerColId, gridId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        maxWidth: "1120px",
        marginLeft: "auto",
        marginRight: "auto",
        gap: "48px",
      }),

      [headerColId]: node(headerColId, "flex", containerId, [headerTagId, headingId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "12px",
      }),

      [headerTagId]: node(headerTagId, "text", headerColId, [], {
        fontSize: "13px",
        fontWeight: "500",
        fontFamily: FONT,
        color: c.textMuted,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
      }, { text: "Testimonials" }),

      [headingId]: node(headingId, "heading", headerColId, [], {
        fontSize: "36px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        lineHeight: "1.15",
        letterSpacing: "-0.03em",
        textAlign: "center",
        color: c.text,
      }, { text: "Loved by thousands", level: "h2" }),

      [gridId]: node(gridId, "grid", containerId, cardIds.map(ci => ci.card), {
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        gap: "20px",
        width: "100%",
      }),
    }

    nodes[sectionId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[containerId].responsiveStyles = {
      tablet: { gap: "40px" },
      mobile: { gap: "32px" },
    }
    nodes[headingId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "28px" },
    }
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "1fr 1fr", gap: "16px" },
      mobile: { gridTemplateColumns: "1fr" },
    }

    testimonials.forEach((t, i) => {
      const ids = cardIds[i]

      nodes[ids.card] = node(ids.card, "flex", gridId, [ids.stars, ids.quote, ids.authorRow], {
        display: "flex",
        flexDirection: "column",
        gap: "20px",
        backgroundColor: c.bgCard,
        paddingTop: "28px",
        paddingBottom: "28px",
        paddingLeft: "28px",
        paddingRight: "28px",
        borderRadius: "14px",
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: c.border,
      })

      nodes[ids.stars] = node(ids.stars, "text", ids.card, [], {
        fontSize: "14px",
        color: "#eab308",
        letterSpacing: "2px",
      }, { text: "★★★★★" })

      nodes[ids.quote] = node(ids.quote, "text", ids.card, [], {
        fontSize: "15px",
        fontFamily: FONT,
        lineHeight: "1.65",
        color: c.textSecondary,
      }, { text: `"${t.quote}"` })

      nodes[ids.authorRow] = node(ids.authorRow, "flex", ids.card, [ids.authorInitial, ids.authorInfo], {
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: "10px",
        marginTop: "auto",
      })

      // Avatar circle with initial
      nodes[ids.authorInitial] = node(ids.authorInitial, "text", ids.authorRow, [], {
        width: "32px",
        height: "32px",
        borderRadius: "100px",
        backgroundColor: "color-mix(in srgb, var(--foreground, #0a0a0a) 8%, transparent)",
        color: c.textMuted,
        fontSize: "13px",
        fontWeight: "600",
        fontFamily: FONT,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        lineHeight: "32px",
      }, { text: t.name.charAt(0) })

      nodes[ids.authorInfo] = node(ids.authorInfo, "flex", ids.authorRow, [ids.authorName, ids.authorRole], {
        display: "flex",
        flexDirection: "column",
        gap: "1px",
      })

      nodes[ids.authorName] = node(ids.authorName, "text", ids.authorInfo, [], {
        fontSize: "13px",
        fontWeight: "600",
        fontFamily: FONT,
        color: c.text,
      }, { text: t.name })

      nodes[ids.authorRole] = node(ids.authorRole, "text", ids.authorInfo, [], {
        fontSize: "12px",
        fontFamily: FONT,
        color: c.textMuted,
      }, { text: t.role })
    })

    return { nodes, rootNodeIds: [sectionId] }
  },
}

// ============================================================
// 5. CTA — Bold
// ============================================================

const ctaBold: StarterTemplate = {
  id: "cta-bold",
  name: "CTA — Bold",
  category: "cta",
  description: "Full-width call-to-action with inverted colors",
  variants: ["light", "dark"],
  build: (variant) => {
    const c = palette(variant)
    const sectionId = uid()
    const containerId = uid()
    const cardId = uid()
    const headingId = uid()
    const textId = uid()
    const btnId = uid()

    // CTA inverts: uses foreground as card bg for contrast
    const cardBg = "var(--foreground, #0a0a0a)"
    const cardText = "var(--background, #fafafa)"
    const cardMuted = "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)"
    const cardBtnBg = "var(--background, #fafafa)"
    const cardBtnText = "var(--foreground, #0a0a0a)"

    const nodes: Record<string, EditorNode> = {
      [sectionId]: node(sectionId, "section", null, [containerId], {
        backgroundColor: c.bg,
        paddingTop: "80px",
        paddingBottom: "80px",
        paddingLeft: "24px",
        paddingRight: "24px",
      }, {}, "CTA"),

      [containerId]: node(containerId, "container", sectionId, [cardId], {
        display: "flex",
        maxWidth: "1120px",
        marginLeft: "auto",
        marginRight: "auto",
      }),

      [cardId]: node(cardId, "flex", containerId, [headingId, textId, btnId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
        backgroundColor: cardBg,
        borderRadius: "20px",
        paddingTop: "64px",
        paddingBottom: "64px",
        paddingLeft: "40px",
        paddingRight: "40px",
        gap: "20px",
      }),

      [headingId]: node(headingId, "heading", cardId, [], {
        fontSize: "36px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        lineHeight: "1.15",
        letterSpacing: "-0.03em",
        textAlign: "center",
        color: cardText,
      }, { text: "Ready to get started?", level: "h2" }),

      [textId]: node(textId, "text", cardId, [], {
        fontSize: "16px",
        fontFamily: FONT,
        lineHeight: "1.6",
        textAlign: "center",
        color: cardMuted,
        maxWidth: "420px",
      }, { text: "Join thousands of teams building with us. Free to start, upgrade when you're ready." }),

      [btnId]: node(btnId, "button", cardId, [], {
        backgroundColor: cardBtnBg,
        color: cardBtnText,
        paddingTop: "12px",
        paddingBottom: "12px",
        paddingLeft: "28px",
        paddingRight: "28px",
        borderRadius: "10px",
        fontSize: "14px",
        fontWeight: "500",
        fontFamily: FONT,
        marginTop: "4px",
      }, { text: "Start building — free", variant: "primary" }),
    }

    nodes[sectionId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[headingId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "28px" },
    }
    nodes[cardId].responsiveStyles = {
      tablet: { paddingTop: "48px", paddingBottom: "48px", paddingLeft: "32px", paddingRight: "32px" },
      mobile: { paddingTop: "40px", paddingBottom: "40px", paddingLeft: "24px", paddingRight: "24px" },
    }

    return { nodes, rootNodeIds: [sectionId] }
  },
}

// ============================================================
// 6. Pricing — 3 Plans
// ============================================================

const pricing3Plans: StarterTemplate = {
  id: "pricing-3plans",
  name: "Pricing — 3 Plans",
  category: "pricing",
  description: "Three pricing tiers with feature lists",
  variants: ["light", "dark"],
  build: (variant) => {
    const c = palette(variant)
    const sectionId = uid()
    const containerId = uid()
    const headerColId = uid()
    const headerTagId = uid()
    const headingId = uid()
    const subtitleId = uid()
    const gridId = uid()

    const plans = [
      {
        name: "Free",
        price: "$0",
        period: "/mo",
        desc: "For personal projects.",
        features: ["1 site", "1k visitors/mo", "Basic templates", "Community support"],
        cta: "Get started",
        highlighted: false,
      },
      {
        name: "Pro",
        price: "$19",
        period: "/mo",
        desc: "For professionals.",
        features: ["Unlimited sites", "100k visitors/mo", "All templates", "Priority support", "Custom domain"],
        cta: "Start free trial",
        highlighted: true,
      },
      {
        name: "Team",
        price: "$49",
        period: "/mo",
        desc: "For growing teams.",
        features: ["Everything in Pro", "Unlimited visitors", "White-label", "Team seats", "SLA", "API access"],
        cta: "Contact sales",
        highlighted: false,
      },
    ]

    const planIds = plans.map(() => ({
      card: uid(), name: uid(), priceRow: uid(), price: uid(), period: uid(),
      desc: uid(), divider: uid(), featureList: uid(), btn: uid(),
      features: [] as string[],
    }))

    plans.forEach((plan, i) => {
      planIds[i].features = plan.features.map(() => uid())
    })

    const nodes: Record<string, EditorNode> = {
      [sectionId]: node(sectionId, "section", null, [containerId], {
        backgroundColor: c.bg,
        paddingTop: "80px",
        paddingBottom: "80px",
        paddingLeft: "24px",
        paddingRight: "24px",
      }, {}, "Pricing"),

      [containerId]: node(containerId, "container", sectionId, [headerColId, gridId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        maxWidth: "1000px",
        marginLeft: "auto",
        marginRight: "auto",
        gap: "48px",
      }),

      [headerColId]: node(headerColId, "flex", containerId, [headerTagId, headingId, subtitleId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "12px",
      }),

      [headerTagId]: node(headerTagId, "text", headerColId, [], {
        fontSize: "13px",
        fontWeight: "500",
        fontFamily: FONT,
        color: c.textMuted,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
      }, { text: "Pricing" }),

      [headingId]: node(headingId, "heading", headerColId, [], {
        fontSize: "36px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        lineHeight: "1.15",
        letterSpacing: "-0.03em",
        textAlign: "center",
        color: c.text,
      }, { text: "Simple, transparent pricing", level: "h2" }),

      [subtitleId]: node(subtitleId, "text", headerColId, [], {
        fontSize: "16px",
        fontFamily: FONT,
        lineHeight: "1.6",
        textAlign: "center",
        color: c.textMuted,
      }, { text: "No hidden fees. Upgrade or downgrade anytime." }),

      [gridId]: node(gridId, "grid", containerId, planIds.map(p => p.card), {
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        gap: "16px",
        width: "100%",
        alignItems: "stretch",
      }),
    }

    nodes[sectionId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[containerId].responsiveStyles = {
      tablet: { gap: "40px" },
      mobile: { gap: "32px" },
    }
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" },
      mobile: { gridTemplateColumns: "1fr" },
    }
    nodes[headingId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "28px" },
    }

    plans.forEach((plan, i) => {
      const ids = planIds[i]
      const hl = plan.highlighted

      nodes[ids.card] = node(ids.card, "flex", gridId, [ids.name, ids.priceRow, ids.desc, ids.divider, ids.featureList, ids.btn], {
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        backgroundColor: hl ? c.primary : c.bgCard,
        paddingTop: "28px",
        paddingBottom: "28px",
        paddingLeft: "28px",
        paddingRight: "28px",
        borderRadius: "14px",
        borderWidth: hl ? "0px" : "1px",
        borderStyle: "solid",
        borderColor: c.border,
      })

      nodes[ids.name] = node(ids.name, "text", ids.card, [], {
        fontSize: "14px",
        fontWeight: "500",
        fontFamily: FONT,
        color: hl ? "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)" : c.textMuted,
      }, { text: plan.name })

      nodes[ids.priceRow] = node(ids.priceRow, "flex", ids.card, [ids.price, ids.period], {
        display: "flex",
        flexDirection: "row",
        alignItems: "baseline",
        gap: "2px",
      })

      nodes[ids.price] = node(ids.price, "heading", ids.priceRow, [], {
        fontSize: "40px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        lineHeight: "1",
        letterSpacing: "-0.03em",
        color: hl ? c.primaryText : c.text,
      }, { text: plan.price, level: "h2" })
      nodes[ids.price].responsiveStyles = {
        tablet: { fontSize: "36px" },
        mobile: { fontSize: "32px" },
      }

      nodes[ids.period] = node(ids.period, "text", ids.priceRow, [], {
        fontSize: "14px",
        fontFamily: FONT,
        color: hl ? "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)" : c.textMuted,
      }, { text: plan.period })

      nodes[ids.desc] = node(ids.desc, "text", ids.card, [], {
        fontSize: "14px",
        fontFamily: FONT,
        lineHeight: "1.5",
        color: hl ? "color-mix(in srgb, var(--background, #fafafa) 70%, transparent)" : c.textMuted,
      }, { text: plan.desc })

      nodes[ids.divider] = node(ids.divider, "divider", ids.card, [], {
        borderBottomWidth: "1px",
        borderStyle: "solid",
        borderColor: hl ? "color-mix(in srgb, var(--background, #fafafa) 15%, transparent)" : c.border,
      })

      nodes[ids.featureList] = node(ids.featureList, "flex", ids.card, ids.features, {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        flexGrow: 1,
      })

      plan.features.forEach((feature, fi) => {
        nodes[ids.features[fi]] = node(ids.features[fi], "text", ids.featureList, [], {
          fontSize: "13px",
          fontFamily: FONT,
          lineHeight: "1.5",
          color: hl ? "color-mix(in srgb, var(--background, #fafafa) 70%, transparent)" : c.textMuted,
        }, { text: `✓  ${feature}` })
      })

      nodes[ids.btn] = node(ids.btn, "button", ids.card, [], {
        backgroundColor: hl ? c.primaryText : "transparent",
        color: hl ? c.primary : c.text,
        paddingTop: "10px",
        paddingBottom: "10px",
        paddingLeft: "20px",
        paddingRight: "20px",
        borderRadius: "10px",
        borderWidth: hl ? "0px" : "1px",
        borderStyle: "solid",
        borderColor: c.border,
        fontSize: "14px",
        fontWeight: "500",
        fontFamily: FONT,
        textAlign: "center",
        width: "100%",
        marginTop: "auto",
      }, { text: plan.cta, variant: hl ? "primary" : "outline" })
    })

    return { nodes, rootNodeIds: [sectionId] }
  },
}

// ============================================================
// 7. Footer — 4 Columns
// ============================================================

const footer4Col: StarterTemplate = {
  id: "footer-4col",
  name: "Footer — 4 Columns",
  category: "footer",
  description: "Brand column with three link columns",
  variants: ["light", "dark"],
  build: (variant) => {
    const c = palette(variant)
    const sectionId = uid()
    const containerId = uid()
    const gridId = uid()
    const dividerId = uid()
    const copyrightId = uid()

    const brandColId = uid()
    const brandNameId = uid()
    const brandDescId = uid()

    const columns = [
      { title: "Product", links: ["Features", "Pricing", "Templates", "Changelog"] },
      { title: "Company", links: ["About", "Blog", "Careers", "Contact"] },
      { title: "Legal", links: ["Privacy", "Terms", "Cookies"] },
    ]

    const colIds = columns.map(() => ({
      col: uid(), title: uid(), links: [] as string[],
    }))
    columns.forEach((col, i) => {
      colIds[i].links = col.links.map(() => uid())
    })

    const nodes: Record<string, EditorNode> = {
      [sectionId]: node(sectionId, "section", null, [containerId], {
        backgroundColor: c.bg,
        paddingTop: "56px",
        paddingBottom: "32px",
        paddingLeft: "24px",
        paddingRight: "24px",
        borderTopWidth: "1px",
        borderStyle: "solid",
        borderColor: c.border,
      }, {}, "Footer"),

      [containerId]: node(containerId, "container", sectionId, [gridId, dividerId, copyrightId], {
        display: "flex",
        flexDirection: "column",
        maxWidth: "1120px",
        marginLeft: "auto",
        marginRight: "auto",
        gap: "32px",
      }),

      [gridId]: node(gridId, "grid", containerId, [brandColId, ...colIds.map(ci => ci.col)], {
        display: "grid",
        gridTemplateColumns: "2fr 1fr 1fr 1fr",
        gap: "40px",
        width: "100%",
      }),

      [brandColId]: node(brandColId, "flex", gridId, [brandNameId, brandDescId], {
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }),

      [brandNameId]: node(brandNameId, "text", brandColId, [], {
        fontSize: "16px",
        fontWeight: "600",
        fontFamily: FONT,
        color: c.text,
        letterSpacing: "-0.01em",
      }, { text: "YourBrand" }),

      [brandDescId]: node(brandDescId, "text", brandColId, [], {
        fontSize: "13px",
        fontFamily: FONT,
        lineHeight: "1.6",
        color: c.textMuted,
        maxWidth: "260px",
      }, { text: "Build beautiful websites without code. Trusted by thousands of creators." }),

      [dividerId]: node(dividerId, "divider", containerId, [], {
        borderBottomWidth: "1px",
        borderStyle: "solid",
        borderColor: c.border,
      }),

      [copyrightId]: node(copyrightId, "text", containerId, [], {
        fontSize: "12px",
        fontFamily: FONT,
        color: c.textMuted,
      }, { text: "© 2026 YourBrand. All rights reserved." }),
    }

    nodes[sectionId].responsiveStyles = {
      tablet: { paddingTop: "48px" },
      mobile: { paddingTop: "40px", paddingBottom: "24px" },
    }
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "32px" },
      mobile: { gridTemplateColumns: "1fr 1fr", gap: "24px" },
    }

    columns.forEach((col, i) => {
      const ids = colIds[i]

      nodes[ids.col] = node(ids.col, "flex", gridId, [ids.title, ...ids.links], {
        display: "flex",
        flexDirection: "column",
        gap: "10px",
      })

      nodes[ids.title] = node(ids.title, "text", ids.col, [], {
        fontSize: "13px",
        fontWeight: "500",
        fontFamily: FONT,
        color: c.text,
        marginBottom: "4px",
      }, { text: col.title })

      col.links.forEach((link, li) => {
        nodes[ids.links[li]] = node(ids.links[li], "text", ids.col, [], {
          fontSize: "13px",
          fontFamily: FONT,
          color: c.textMuted,
        }, { text: link })
      })
    })

    return { nodes, rootNodeIds: [sectionId] }
  },
}

// ============================================================
// 8. FAQ — Stacked
// ============================================================

const faqStacked: StarterTemplate = {
  id: "faq-stacked",
  name: "FAQ — Stacked",
  category: "faq",
  description: "Clean question and answer pairs",
  variants: ["light", "dark"],
  build: (variant) => {
    const c = palette(variant)
    const sectionId = uid()
    const containerId = uid()
    const headerColId = uid()
    const headerTagId = uid()
    const headingId = uid()
    const listId = uid()

    const faqs = [
      { q: "How do I get started?", a: "Sign up for a free account, choose a template, and start building with our visual editor. No credit card required." },
      { q: "Can I use my own domain?", a: "Yes. Connect any custom domain with free SSL. We handle the DNS setup for you." },
      { q: "Is there a free plan?", a: "Our free plan includes one site with up to 1,000 monthly visitors. Upgrade anytime for more." },
      { q: "Can I export my site?", a: "Export your site as clean HTML and CSS at any time. Your content is always yours." },
    ]

    const faqIds = faqs.map(() => ({
      row: uid(), question: uid(), answer: uid(),
    }))

    const nodes: Record<string, EditorNode> = {
      [sectionId]: node(sectionId, "section", null, [containerId], {
        backgroundColor: c.bg,
        paddingTop: "80px",
        paddingBottom: "80px",
        paddingLeft: "24px",
        paddingRight: "24px",
      }, {}, "FAQ"),

      [containerId]: node(containerId, "container", sectionId, [headerColId, listId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        maxWidth: "640px",
        marginLeft: "auto",
        marginRight: "auto",
        gap: "48px",
      }),

      [headerColId]: node(headerColId, "flex", containerId, [headerTagId, headingId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "12px",
      }),

      [headerTagId]: node(headerTagId, "text", headerColId, [], {
        fontSize: "13px",
        fontWeight: "500",
        fontFamily: FONT,
        color: c.textMuted,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
      }, { text: "FAQ" }),

      [headingId]: node(headingId, "heading", headerColId, [], {
        fontSize: "36px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        lineHeight: "1.15",
        letterSpacing: "-0.03em",
        textAlign: "center",
        color: c.text,
      }, { text: "Frequently asked questions", level: "h2" }),

      [listId]: node(listId, "flex", containerId, faqIds.map(f => f.row), {
        display: "flex",
        flexDirection: "column",
        gap: "0px",
        width: "100%",
      }),
    }

    nodes[sectionId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[containerId].responsiveStyles = {
      tablet: { gap: "40px" },
      mobile: { gap: "32px" },
    }
    nodes[headingId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "28px" },
    }

    faqs.forEach((faq, i) => {
      const ids = faqIds[i]
      const isFirst = i === 0

      nodes[ids.row] = node(ids.row, "flex", listId, [ids.question, ids.answer], {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        paddingTop: "20px",
        paddingBottom: "20px",
        borderTopWidth: isFirst ? "1px" : "0px",
        borderBottomWidth: "1px",
        borderStyle: "solid",
        borderColor: c.border,
      })

      nodes[ids.question] = node(ids.question, "text", ids.row, [], {
        fontSize: "15px",
        fontWeight: "500",
        fontFamily: FONT,
        color: c.text,
      }, { text: faq.q })

      nodes[ids.answer] = node(ids.answer, "text", ids.row, [], {
        fontSize: "14px",
        fontFamily: FONT,
        lineHeight: "1.65",
        color: c.textMuted,
      }, { text: faq.a })
    })

    return { nodes, rootNodeIds: [sectionId] }
  },
}

// ============================================================
// 9. Hero — App Landing
// ============================================================

const heroAppLanding: StarterTemplate = {
  id: "tmpl-hero-app-landing",
  name: "Hero — App Landing",
  category: "hero",
  description: "Centered phone mockup placeholder with heading, subtext, and CTA buttons",
  variants: ["light", "dark"],
  build: (variant) => {
    const c = palette(variant)
    const sectionId = uid()
    const containerId = uid()
    const headingId = uid()
    const subtitleId = uid()
    const btnRowId = uid()
    const btn1Id = uid()
    const btn2Id = uid()
    const phoneWrapId = uid()
    const phoneImageId = uid()

    const nodes: Record<string, EditorNode> = {
      [sectionId]: node(sectionId, "section", null, [containerId], {
        backgroundColor: c.bg,
        paddingTop: "100px",
        paddingBottom: "100px",
        paddingLeft: "24px",
        paddingRight: "24px",
      }, {}, "Hero — App Landing"),

      [containerId]: node(containerId, "container", sectionId, [headingId, subtitleId, btnRowId, phoneWrapId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        maxWidth: "960px",
        marginLeft: "auto",
        marginRight: "auto",
        gap: "24px",
      }),

      [headingId]: node(headingId, "heading", containerId, [], {
        fontSize: "52px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        lineHeight: "1.08",
        letterSpacing: "-0.035em",
        textAlign: "center",
        color: c.text,
      }, { text: "Your app,\nin everyone's pocket", level: "h1" }),

      [subtitleId]: node(subtitleId, "text", containerId, [], {
        fontSize: "17px",
        fontFamily: FONT,
        lineHeight: "1.6",
        textAlign: "center",
        color: c.textMuted,
        maxWidth: "480px",
      }, { text: "A beautifully designed mobile experience that keeps your users engaged and coming back for more." }),

      [btnRowId]: node(btnRowId, "flex", containerId, [btn1Id, btn2Id], {
        display: "flex",
        flexDirection: "row",
        gap: "10px",
        alignItems: "center",
        justifyContent: "center",
      }),

      [btn1Id]: node(btn1Id, "button", btnRowId, [], {
        backgroundColor: c.primary,
        color: c.primaryText,
        paddingTop: "12px",
        paddingBottom: "12px",
        paddingLeft: "24px",
        paddingRight: "24px",
        borderRadius: "10px",
        fontSize: "14px",
        fontWeight: "500",
        fontFamily: FONT,
      }, { text: "Download app", variant: "primary" }),

      [btn2Id]: node(btn2Id, "button", btnRowId, [], {
        backgroundColor: "transparent",
        color: c.text,
        paddingTop: "12px",
        paddingBottom: "12px",
        paddingLeft: "24px",
        paddingRight: "24px",
        borderRadius: "10px",
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: c.border,
        fontSize: "14px",
        fontWeight: "500",
        fontFamily: FONT,
      }, { text: "Watch demo", variant: "outline" }),

      [phoneWrapId]: node(phoneWrapId, "flex", containerId, [phoneImageId], {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        marginTop: "24px",
      }),

      [phoneImageId]: node(phoneImageId, "image", phoneWrapId, [], {
        width: "280px",
        height: "560px",
        borderRadius: "32px",
        backgroundColor: "color-mix(in srgb, var(--foreground, #0a0a0a) 5%, transparent)",
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: c.borderLight,
      }, { src: "", alt: "App screenshot", objectFit: "cover" }),
    }

    nodes[sectionId].responsiveStyles = {
      tablet: { paddingTop: "80px", paddingBottom: "80px" },
      mobile: { paddingTop: "60px", paddingBottom: "60px" },
    }
    nodes[headingId].responsiveStyles = {
      tablet: { fontSize: "42px" },
      mobile: { fontSize: "34px" },
    }
    nodes[subtitleId].responsiveStyles = {
      mobile: { fontSize: "15px" },
    }
    nodes[btnRowId].responsiveStyles = {
      mobile: { flexWrap: "wrap", justifyContent: "center" },
    }
    nodes[phoneImageId].responsiveStyles = {
      tablet: { width: "240px", height: "480px" },
      mobile: { width: "200px", height: "400px" },
    }

    return { nodes, rootNodeIds: [sectionId] }
  },
}

// ============================================================
// 10. Hero — Video Background
// ============================================================

const heroVideoBg: StarterTemplate = {
  id: "tmpl-hero-video-bg",
  name: "Hero — Video Background",
  category: "hero",
  description: "Video element behind overlay text with heading and CTA",
  variants: ["light", "dark"],
  build: (variant) => {
    const c = palette(variant)
    const sectionId = uid()
    const videoId = uid()
    const overlayId = uid()
    const containerId = uid()
    const headingId = uid()
    const subtitleId = uid()
    const btnId = uid()

    // Video hero always uses a dark overlay with light text for readability
    const overlayBg = variant === "dark"
      ? "rgba(0,0,0,0.65)"
      : "rgba(0,0,0,0.45)"

    const nodes: Record<string, EditorNode> = {
      [sectionId]: node(sectionId, "section", null, [videoId, overlayId, containerId], {
        position: "relative",
        minHeight: "600px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        backgroundColor: c.bg,
        paddingTop: "0px",
        paddingBottom: "0px",
        paddingLeft: "24px",
        paddingRight: "24px",
      }, {}, "Hero — Video"),

      [videoId]: node(videoId, "video", sectionId, [], {
        position: "absolute",
        top: "0px",
        left: "0px",
        width: "100%",
        height: "100%",
        zIndex: 0,
      }, { videoUrl: "", videoType: "html5", autoplay: true, muted: true, loop: true }),

      [overlayId]: node(overlayId, "flex", sectionId, [], {
        position: "absolute",
        top: "0px",
        left: "0px",
        width: "100%",
        height: "100%",
        backgroundColor: overlayBg,
        zIndex: 1,
      }),

      [containerId]: node(containerId, "container", sectionId, [headingId, subtitleId, btnId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        maxWidth: "720px",
        marginLeft: "auto",
        marginRight: "auto",
        gap: "20px",
        position: "relative",
        zIndex: 2,
        paddingTop: "120px",
        paddingBottom: "120px",
      }),

      [headingId]: node(headingId, "heading", containerId, [], {
        fontSize: "56px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        lineHeight: "1.08",
        letterSpacing: "-0.035em",
        textAlign: "center",
        color: "#ffffff",
      }, { text: "Immersive experiences\nthat captivate", level: "h1" }),

      [subtitleId]: node(subtitleId, "text", containerId, [], {
        fontSize: "17px",
        fontFamily: FONT,
        lineHeight: "1.6",
        textAlign: "center",
        color: "rgba(255,255,255,0.75)",
        maxWidth: "480px",
      }, { text: "Bring your vision to life with cinematic motion and bold storytelling." }),

      [btnId]: node(btnId, "button", containerId, [], {
        backgroundColor: "#ffffff",
        color: "#0a0a0a",
        paddingTop: "14px",
        paddingBottom: "14px",
        paddingLeft: "28px",
        paddingRight: "28px",
        borderRadius: "10px",
        fontSize: "14px",
        fontWeight: "500",
        fontFamily: FONT,
        marginTop: "8px",
      }, { text: "Play reel", variant: "primary" }),
    }

    nodes[sectionId].responsiveStyles = {
      tablet: { minHeight: "480px" },
      mobile: { minHeight: "400px" },
    }
    nodes[containerId].responsiveStyles = {
      tablet: { paddingTop: "80px", paddingBottom: "80px" },
      mobile: { paddingTop: "60px", paddingBottom: "60px" },
    }
    nodes[headingId].responsiveStyles = {
      tablet: { fontSize: "44px" },
      mobile: { fontSize: "34px" },
    }
    nodes[subtitleId].responsiveStyles = {
      mobile: { fontSize: "15px" },
    }

    return { nodes, rootNodeIds: [sectionId] }
  },
}

// ============================================================
// 11. Features — Bento Grid
// ============================================================

const featuresBento: StarterTemplate = {
  id: "tmpl-features-bento",
  name: "Features — Bento Grid",
  category: "features",
  description: "Asymmetric bento grid layout with 5 feature cells of varying sizes",
  variants: ["light", "dark"],
  build: (variant) => {
    const c = palette(variant)
    const sectionId = uid()
    const containerId = uid()
    const headerColId = uid()
    const headerTagId = uid()
    const headingId = uid()
    const gridId = uid()

    const cells = [
      { title: "Analytics dashboard", desc: "Track every metric that matters with real-time dashboards.", span: "1 / 3", rowSpan: "1 / 2" },
      { title: "Team collaboration", desc: "Work together in real time with built-in comments and approvals.", span: "3 / 4", rowSpan: "1 / 2" },
      { title: "Blazing fast", desc: "Sub-second load times powered by a global edge network.", span: "1 / 2", rowSpan: "2 / 3" },
      { title: "Smart automations", desc: "Set it and forget it. Automate repetitive workflows effortlessly.", span: "2 / 3", rowSpan: "2 / 3" },
      { title: "Enterprise ready", desc: "SOC2, SSO, and custom SLAs for teams that need them.", span: "3 / 4", rowSpan: "2 / 3" },
    ]

    const cellIds = cells.map(() => ({
      card: uid(), title: uid(), desc: uid(),
    }))

    const nodes: Record<string, EditorNode> = {
      [sectionId]: node(sectionId, "section", null, [containerId], {
        backgroundColor: c.bg,
        paddingTop: "80px",
        paddingBottom: "80px",
        paddingLeft: "24px",
        paddingRight: "24px",
      }, {}, "Features — Bento"),

      [containerId]: node(containerId, "container", sectionId, [headerColId, gridId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        maxWidth: "1120px",
        marginLeft: "auto",
        marginRight: "auto",
        gap: "48px",
      }),

      [headerColId]: node(headerColId, "flex", containerId, [headerTagId, headingId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "12px",
      }),

      [headerTagId]: node(headerTagId, "text", headerColId, [], {
        fontSize: "13px",
        fontWeight: "500",
        fontFamily: FONT,
        color: c.textMuted,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
      }, { text: "Features" }),

      [headingId]: node(headingId, "heading", headerColId, [], {
        fontSize: "36px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        lineHeight: "1.15",
        letterSpacing: "-0.03em",
        textAlign: "center",
        color: c.text,
      }, { text: "Built for modern teams", level: "h2" }),

      [gridId]: node(gridId, "grid", containerId, cellIds.map(ci => ci.card), {
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        gridTemplateRows: "auto auto",
        gap: "16px",
        width: "100%",
      }),
    }

    nodes[sectionId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[containerId].responsiveStyles = {
      tablet: { gap: "40px" },
      mobile: { gap: "32px" },
    }
    nodes[headingId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "28px" },
    }
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "1fr 1fr", gridTemplateRows: "auto" },
      mobile: { gridTemplateColumns: "1fr" },
    }

    cells.forEach((cell, i) => {
      const ids = cellIds[i]

      nodes[ids.card] = node(ids.card, "flex", gridId, [ids.title, ids.desc], {
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        gap: "10px",
        backgroundColor: c.bgCard,
        paddingTop: "32px",
        paddingBottom: "32px",
        paddingLeft: "28px",
        paddingRight: "28px",
        borderRadius: "14px",
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: c.border,
        minHeight: "200px",
        gridColumn: cell.span,
        gridRow: cell.rowSpan,
      })
      nodes[ids.card].responsiveStyles = {
        tablet: { gridColumn: "auto", gridRow: "auto", minHeight: "180px" },
        mobile: { gridColumn: "auto", gridRow: "auto", minHeight: "160px" },
      }

      nodes[ids.title] = node(ids.title, "heading", ids.card, [], {
        fontSize: "17px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        color: c.text,
        letterSpacing: "-0.01em",
      }, { text: cell.title, level: "h3" })

      nodes[ids.desc] = node(ids.desc, "text", ids.card, [], {
        fontSize: "14px",
        fontFamily: FONT,
        lineHeight: "1.6",
        color: c.textMuted,
      }, { text: cell.desc })
    })

    return { nodes, rootNodeIds: [sectionId] }
  },
}

// ============================================================
// 12. Features — Icon List
// ============================================================

const featuresIconList: StarterTemplate = {
  id: "tmpl-features-icon-list",
  name: "Features — Icon List",
  category: "features",
  description: "Vertical list with icon, heading, and description per row",
  variants: ["light", "dark"],
  build: (variant) => {
    const c = palette(variant)
    const sectionId = uid()
    const containerId = uid()
    const headerColId = uid()
    const headerTagId = uid()
    const headingId = uid()
    const headerTextId = uid()
    const listId = uid()

    const items = [
      { icon: "Layers", title: "Component library", desc: "A rich set of pre-built components you can customize and combine to build anything." },
      { icon: "Globe", title: "Global CDN", desc: "Assets served from 200+ edge locations worldwide for instant page loads everywhere." },
      { icon: "Shield", title: "Built-in security", desc: "SSL certificates, DDoS protection, and role-based access all included out of the box." },
      { icon: "BarChart3", title: "Real-time analytics", desc: "Understand your audience with privacy-friendly analytics and conversion tracking." },
    ]

    const itemIds = items.map(() => ({
      row: uid(), iconWrap: uid(), icon: uid(), textCol: uid(), title: uid(), desc: uid(),
    }))

    const nodes: Record<string, EditorNode> = {
      [sectionId]: node(sectionId, "section", null, [containerId], {
        backgroundColor: c.bg,
        paddingTop: "80px",
        paddingBottom: "80px",
        paddingLeft: "24px",
        paddingRight: "24px",
      }, {}, "Features — Icon List"),

      [containerId]: node(containerId, "container", sectionId, [headerColId, listId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        maxWidth: "720px",
        marginLeft: "auto",
        marginRight: "auto",
        gap: "48px",
      }),

      [headerColId]: node(headerColId, "flex", containerId, [headerTagId, headingId, headerTextId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "12px",
      }),

      [headerTagId]: node(headerTagId, "text", headerColId, [], {
        fontSize: "13px",
        fontWeight: "500",
        fontFamily: FONT,
        color: c.textMuted,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
      }, { text: "Features" }),

      [headingId]: node(headingId, "heading", headerColId, [], {
        fontSize: "36px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        lineHeight: "1.15",
        letterSpacing: "-0.03em",
        textAlign: "center",
        color: c.text,
      }, { text: "Why teams choose us", level: "h2" }),

      [headerTextId]: node(headerTextId, "text", headerColId, [], {
        fontSize: "16px",
        fontFamily: FONT,
        lineHeight: "1.6",
        textAlign: "center",
        color: c.textMuted,
      }, { text: "Everything you need, nothing you don't." }),

      [listId]: node(listId, "flex", containerId, itemIds.map(i => i.row), {
        display: "flex",
        flexDirection: "column",
        gap: "0px",
        width: "100%",
      }),
    }

    nodes[sectionId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[headingId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "28px" },
    }
    nodes[containerId].responsiveStyles = {
      tablet: { gap: "40px" },
      mobile: { gap: "32px" },
    }

    items.forEach((item, i) => {
      const ids = itemIds[i]

      nodes[ids.row] = node(ids.row, "flex", listId, [ids.iconWrap, ids.textCol], {
        display: "flex",
        flexDirection: "row",
        gap: "20px",
        alignItems: "flex-start",
        paddingTop: "24px",
        paddingBottom: "24px",
        borderBottomWidth: "1px",
        borderStyle: "solid",
        borderColor: c.border,
      })
      nodes[ids.row].responsiveStyles = {
        mobile: { gap: "16px" },
      }

      nodes[ids.iconWrap] = node(ids.iconWrap, "flex", ids.row, [ids.icon], {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "44px",
        height: "44px",
        minWidth: "44px",
        borderRadius: "10px",
        backgroundColor: "color-mix(in srgb, var(--foreground, #0a0a0a) 5%, transparent)",
      })

      nodes[ids.icon] = node(ids.icon, "icon", ids.iconWrap, [], {
        color: c.text,
      }, { iconName: item.icon, iconSize: 20 })

      nodes[ids.textCol] = node(ids.textCol, "flex", ids.row, [ids.title, ids.desc], {
        display: "flex",
        flexDirection: "column",
        gap: "6px",
        flexGrow: 1,
      })

      nodes[ids.title] = node(ids.title, "heading", ids.textCol, [], {
        fontSize: "16px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        color: c.text,
        letterSpacing: "-0.01em",
      }, { text: item.title, level: "h3" })

      nodes[ids.desc] = node(ids.desc, "text", ids.textCol, [], {
        fontSize: "14px",
        fontFamily: FONT,
        lineHeight: "1.6",
        color: c.textMuted,
      }, { text: item.desc })
    })

    return { nodes, rootNodeIds: [sectionId] }
  },
}

// ============================================================
// 13. Testimonials — Single Quote
// ============================================================

const testimonialsSingleQuote: StarterTemplate = {
  id: "tmpl-testimonials-single",
  name: "Testimonials — Single Quote",
  category: "testimonials",
  description: "Large centered quote with author info",
  variants: ["light", "dark"],
  build: (variant) => {
    const c = palette(variant)
    const sectionId = uid()
    const containerId = uid()
    const quoteMarkId = uid()
    const quoteTextId = uid()
    const authorRowId = uid()
    const authorInitialId = uid()
    const authorInfoId = uid()
    const authorNameId = uid()
    const authorRoleId = uid()

    const nodes: Record<string, EditorNode> = {
      [sectionId]: node(sectionId, "section", null, [containerId], {
        backgroundColor: c.bgAlt,
        paddingTop: "100px",
        paddingBottom: "100px",
        paddingLeft: "24px",
        paddingRight: "24px",
      }, {}, "Testimonial — Single"),

      [containerId]: node(containerId, "container", sectionId, [quoteMarkId, quoteTextId, authorRowId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        maxWidth: "720px",
        marginLeft: "auto",
        marginRight: "auto",
        gap: "28px",
      }),

      [quoteMarkId]: node(quoteMarkId, "text", containerId, [], {
        fontSize: "64px",
        fontFamily: FONT_HEADING,
        lineHeight: "1",
        color: c.textMuted,
        textAlign: "center",
      }, { text: "\u201C" }),

      [quoteTextId]: node(quoteTextId, "text", containerId, [], {
        fontSize: "24px",
        fontFamily: FONT,
        fontWeight: "400",
        lineHeight: "1.55",
        textAlign: "center",
        color: c.text,
        fontStyle: "italic",
      }, { text: "This product transformed how we work. What used to take our team weeks now takes hours. It's the single best investment we've made this year." }),

      [authorRowId]: node(authorRowId, "flex", containerId, [authorInitialId, authorInfoId], {
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: "12px",
        marginTop: "8px",
      }),

      [authorInitialId]: node(authorInitialId, "text", authorRowId, [], {
        width: "40px",
        height: "40px",
        borderRadius: "100px",
        backgroundColor: "color-mix(in srgb, var(--foreground, #0a0a0a) 8%, transparent)",
        color: c.textMuted,
        fontSize: "15px",
        fontWeight: "600",
        fontFamily: FONT,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        lineHeight: "40px",
      }, { text: "A" }),

      [authorInfoId]: node(authorInfoId, "flex", authorRowId, [authorNameId, authorRoleId], {
        display: "flex",
        flexDirection: "column",
        gap: "2px",
      }),

      [authorNameId]: node(authorNameId, "text", authorInfoId, [], {
        fontSize: "14px",
        fontWeight: "600",
        fontFamily: FONT,
        color: c.text,
      }, { text: "Alex Thompson" }),

      [authorRoleId]: node(authorRoleId, "text", authorInfoId, [], {
        fontSize: "13px",
        fontFamily: FONT,
        color: c.textMuted,
      }, { text: "VP of Engineering, Acme Corp" }),
    }

    nodes[sectionId].responsiveStyles = {
      tablet: { paddingTop: "80px", paddingBottom: "80px" },
      mobile: { paddingTop: "60px", paddingBottom: "60px" },
    }
    nodes[quoteTextId].responsiveStyles = {
      tablet: { fontSize: "20px" },
      mobile: { fontSize: "18px" },
    }
    nodes[quoteMarkId].responsiveStyles = {
      mobile: { fontSize: "48px" },
    }

    return { nodes, rootNodeIds: [sectionId] }
  },
}

// ============================================================
// 14. Pricing — Two Plans
// ============================================================

const pricingTwoPlans: StarterTemplate = {
  id: "tmpl-pricing-two-plans",
  name: "Pricing — Two Plans",
  category: "pricing",
  description: "Two plan cards side by side with features list using check marks",
  variants: ["light", "dark"],
  build: (variant) => {
    const c = palette(variant)
    const sectionId = uid()
    const containerId = uid()
    const headerColId = uid()
    const headerTagId = uid()
    const headingId = uid()
    const subtitleId = uid()
    const gridId = uid()

    const plans = [
      {
        name: "Starter",
        price: "$0",
        period: "/mo",
        desc: "Everything to get started.",
        features: ["1 project", "5 pages per project", "Basic analytics", "Community support", "Custom domain"],
        cta: "Get started free",
        highlighted: false,
      },
      {
        name: "Professional",
        price: "$29",
        period: "/mo",
        desc: "For serious creators.",
        features: ["Unlimited projects", "Unlimited pages", "Advanced analytics", "Priority support", "Custom domain", "Team members", "API access"],
        cta: "Start free trial",
        highlighted: true,
      },
    ]

    const planIds = plans.map(() => ({
      card: uid(), name: uid(), priceRow: uid(), price: uid(), period: uid(),
      desc: uid(), divider: uid(), featureList: uid(), btn: uid(),
      features: [] as string[],
    }))

    plans.forEach((plan, i) => {
      planIds[i].features = plan.features.map(() => uid())
    })

    const nodes: Record<string, EditorNode> = {
      [sectionId]: node(sectionId, "section", null, [containerId], {
        backgroundColor: c.bg,
        paddingTop: "80px",
        paddingBottom: "80px",
        paddingLeft: "24px",
        paddingRight: "24px",
      }, {}, "Pricing — Two Plans"),

      [containerId]: node(containerId, "container", sectionId, [headerColId, gridId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        maxWidth: "800px",
        marginLeft: "auto",
        marginRight: "auto",
        gap: "48px",
      }),

      [headerColId]: node(headerColId, "flex", containerId, [headerTagId, headingId, subtitleId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "12px",
      }),

      [headerTagId]: node(headerTagId, "text", headerColId, [], {
        fontSize: "13px",
        fontWeight: "500",
        fontFamily: FONT,
        color: c.textMuted,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
      }, { text: "Pricing" }),

      [headingId]: node(headingId, "heading", headerColId, [], {
        fontSize: "36px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        lineHeight: "1.15",
        letterSpacing: "-0.03em",
        textAlign: "center",
        color: c.text,
      }, { text: "Choose your plan", level: "h2" }),

      [subtitleId]: node(subtitleId, "text", headerColId, [], {
        fontSize: "16px",
        fontFamily: FONT,
        lineHeight: "1.6",
        textAlign: "center",
        color: c.textMuted,
      }, { text: "Start free, upgrade when you're ready. No credit card required." }),

      [gridId]: node(gridId, "grid", containerId, planIds.map(p => p.card), {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "16px",
        width: "100%",
        alignItems: "stretch",
      }),
    }

    nodes[sectionId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[headingId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "28px" },
    }
    nodes[containerId].responsiveStyles = {
      tablet: { gap: "40px" },
      mobile: { gap: "32px" },
    }
    nodes[gridId].responsiveStyles = {
      mobile: { gridTemplateColumns: "1fr" },
    }

    plans.forEach((plan, i) => {
      const ids = planIds[i]
      const hl = plan.highlighted

      nodes[ids.card] = node(ids.card, "flex", gridId, [ids.name, ids.priceRow, ids.desc, ids.divider, ids.featureList, ids.btn], {
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        backgroundColor: hl ? c.primary : c.bgCard,
        paddingTop: "32px",
        paddingBottom: "32px",
        paddingLeft: "32px",
        paddingRight: "32px",
        borderRadius: "14px",
        borderWidth: hl ? "0px" : "1px",
        borderStyle: "solid",
        borderColor: c.border,
      })

      nodes[ids.name] = node(ids.name, "text", ids.card, [], {
        fontSize: "14px",
        fontWeight: "500",
        fontFamily: FONT,
        color: hl ? "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)" : c.textMuted,
      }, { text: plan.name })

      nodes[ids.priceRow] = node(ids.priceRow, "flex", ids.card, [ids.price, ids.period], {
        display: "flex",
        flexDirection: "row",
        alignItems: "baseline",
        gap: "2px",
      })

      nodes[ids.price] = node(ids.price, "heading", ids.priceRow, [], {
        fontSize: "44px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        lineHeight: "1",
        letterSpacing: "-0.03em",
        color: hl ? c.primaryText : c.text,
      }, { text: plan.price, level: "h2" })
      nodes[ids.price].responsiveStyles = {
        tablet: { fontSize: "38px" },
        mobile: { fontSize: "34px" },
      }

      nodes[ids.period] = node(ids.period, "text", ids.priceRow, [], {
        fontSize: "14px",
        fontFamily: FONT,
        color: hl ? "color-mix(in srgb, var(--background, #fafafa) 55%, transparent)" : c.textMuted,
      }, { text: plan.period })

      nodes[ids.desc] = node(ids.desc, "text", ids.card, [], {
        fontSize: "14px",
        fontFamily: FONT,
        lineHeight: "1.5",
        color: hl ? "color-mix(in srgb, var(--background, #fafafa) 70%, transparent)" : c.textMuted,
      }, { text: plan.desc })

      nodes[ids.divider] = node(ids.divider, "divider", ids.card, [], {
        borderBottomWidth: "1px",
        borderStyle: "solid",
        borderColor: hl ? "color-mix(in srgb, var(--background, #fafafa) 15%, transparent)" : c.border,
      })

      nodes[ids.featureList] = node(ids.featureList, "flex", ids.card, ids.features, {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        flexGrow: 1,
      })

      plan.features.forEach((feature, fi) => {
        nodes[ids.features[fi]] = node(ids.features[fi], "text", ids.featureList, [], {
          fontSize: "13px",
          fontFamily: FONT,
          lineHeight: "1.5",
          color: hl ? "color-mix(in srgb, var(--background, #fafafa) 70%, transparent)" : c.textMuted,
        }, { text: `\u2713  ${feature}` })
      })

      nodes[ids.btn] = node(ids.btn, "button", ids.card, [], {
        backgroundColor: hl ? c.primaryText : "transparent",
        color: hl ? c.primary : c.text,
        paddingTop: "12px",
        paddingBottom: "12px",
        paddingLeft: "24px",
        paddingRight: "24px",
        borderRadius: "10px",
        borderWidth: hl ? "0px" : "1px",
        borderStyle: "solid",
        borderColor: c.border,
        fontSize: "14px",
        fontWeight: "500",
        fontFamily: FONT,
        textAlign: "center",
        width: "100%",
        marginTop: "auto",
      }, { text: plan.cta, variant: hl ? "primary" : "outline" })
    })

    return { nodes, rootNodeIds: [sectionId] }
  },
}

// ============================================================
// 15. About — Team & Values
// ============================================================

const aboutTeam: StarterTemplate = {
  id: "tmpl-about-team",
  name: "About — Team & Values",
  category: "about",
  description: "Team section with member photos and company values",
  variants: ["light", "dark"],
  build: (variant) => {
    const c = palette(variant)
    const sectionId = uid()
    const containerId = uid()
    const headerColId = uid()
    const headerTagId = uid()
    const headingId = uid()
    const headerTextId = uid()
    const teamGridId = uid()
    const valuesDividerId = uid()
    const valuesHeadingId = uid()
    const valuesGridId = uid()

    const members = [
      { name: "Sarah Chen", role: "CEO & Co-founder" },
      { name: "Marcus Rivera", role: "CTO" },
      { name: "Aisha Patel", role: "Head of Design" },
      { name: "James O'Brien", role: "Head of Engineering" },
    ]

    const memberIds = members.map(() => ({
      card: uid(), imageId: uid(), nameId: uid(), roleId: uid(),
    }))

    const values = [
      { title: "Transparency", desc: "We build in the open and share our journey — the wins and the challenges." },
      { title: "Craft", desc: "We sweat the details because great products are built on great foundations." },
      { title: "Empathy", desc: "We listen first, build second. Every decision starts with the user." },
    ]

    const valueIds = values.map(() => ({
      card: uid(), title: uid(), desc: uid(),
    }))

    const nodes: Record<string, EditorNode> = {
      [sectionId]: node(sectionId, "section", null, [containerId], {
        backgroundColor: c.bg,
        paddingTop: "80px",
        paddingBottom: "80px",
        paddingLeft: "24px",
        paddingRight: "24px",
      }, {}, "About — Team"),

      [containerId]: node(containerId, "container", sectionId, [headerColId, teamGridId, valuesDividerId, valuesHeadingId, valuesGridId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        maxWidth: "1120px",
        marginLeft: "auto",
        marginRight: "auto",
        gap: "48px",
      }),

      [headerColId]: node(headerColId, "flex", containerId, [headerTagId, headingId, headerTextId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "12px",
        maxWidth: "540px",
      }),

      [headerTagId]: node(headerTagId, "text", headerColId, [], {
        fontSize: "13px",
        fontWeight: "500",
        fontFamily: FONT,
        color: c.textMuted,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
      }, { text: "Our team" }),

      [headingId]: node(headingId, "heading", headerColId, [], {
        fontSize: "36px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        lineHeight: "1.15",
        letterSpacing: "-0.03em",
        textAlign: "center",
        color: c.text,
      }, { text: "Meet the people behind the product", level: "h2" }),

      [headerTextId]: node(headerTextId, "text", headerColId, [], {
        fontSize: "16px",
        fontFamily: FONT,
        lineHeight: "1.6",
        textAlign: "center",
        color: c.textMuted,
      }, { text: "A small, passionate team building tools we believe in." }),

      [teamGridId]: node(teamGridId, "grid", containerId, memberIds.map(m => m.card), {
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr 1fr",
        gap: "24px",
        width: "100%",
      }),

      [valuesDividerId]: node(valuesDividerId, "divider", containerId, [], {
        borderBottomWidth: "1px",
        borderStyle: "solid",
        borderColor: c.border,
        width: "100%",
      }),

      [valuesHeadingId]: node(valuesHeadingId, "heading", containerId, [], {
        fontSize: "28px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        lineHeight: "1.2",
        letterSpacing: "-0.02em",
        textAlign: "center",
        color: c.text,
      }, { text: "Our values", level: "h3" }),

      [valuesGridId]: node(valuesGridId, "grid", containerId, valueIds.map(v => v.card), {
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        gap: "24px",
        width: "100%",
      }),
    }

    nodes[sectionId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[headingId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "28px" },
    }
    nodes[containerId].responsiveStyles = {
      tablet: { gap: "40px" },
      mobile: { gap: "32px" },
    }
    nodes[teamGridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "1fr 1fr", gap: "20px" },
      mobile: { gridTemplateColumns: "1fr 1fr", gap: "16px" },
    }
    nodes[valuesGridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "1fr 1fr 1fr" },
      mobile: { gridTemplateColumns: "1fr" },
    }
    nodes[valuesHeadingId].responsiveStyles = {
      mobile: { fontSize: "24px" },
    }

    members.forEach((member, i) => {
      const ids = memberIds[i]

      nodes[ids.card] = node(ids.card, "flex", teamGridId, [ids.imageId, ids.nameId, ids.roleId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "12px",
      })

      nodes[ids.imageId] = node(ids.imageId, "image", ids.card, [], {
        width: "100%",
        aspectRatio: "1/1",
        borderRadius: "14px",
        backgroundColor: "color-mix(in srgb, var(--foreground, #0a0a0a) 5%, transparent)",
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: c.borderLight,
      }, { src: "", alt: `${member.name} photo`, objectFit: "cover" })

      nodes[ids.nameId] = node(ids.nameId, "text", ids.card, [], {
        fontSize: "15px",
        fontWeight: "600",
        fontFamily: FONT,
        color: c.text,
        textAlign: "center",
      }, { text: member.name })

      nodes[ids.roleId] = node(ids.roleId, "text", ids.card, [], {
        fontSize: "13px",
        fontFamily: FONT,
        color: c.textMuted,
        textAlign: "center",
      }, { text: member.role })
    })

    values.forEach((value, i) => {
      const ids = valueIds[i]

      nodes[ids.card] = node(ids.card, "flex", valuesGridId, [ids.title, ids.desc], {
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        paddingTop: "24px",
        paddingBottom: "24px",
        paddingLeft: "24px",
        paddingRight: "24px",
        backgroundColor: c.bgCard,
        borderRadius: "14px",
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: c.border,
      })

      nodes[ids.title] = node(ids.title, "heading", ids.card, [], {
        fontSize: "16px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        color: c.text,
        letterSpacing: "-0.01em",
      }, { text: value.title, level: "h4" })

      nodes[ids.desc] = node(ids.desc, "text", ids.card, [], {
        fontSize: "14px",
        fontFamily: FONT,
        lineHeight: "1.6",
        color: c.textMuted,
      }, { text: value.desc })
    })

    return { nodes, rootNodeIds: [sectionId] }
  },
}

// ============================================================
// 16. Blog Section
// ============================================================

const blogSection: StarterTemplate = {
  id: "tmpl-blog-section",
  name: "Blog Section",
  category: "content",
  description: "Heading and description with Embedded blog-list element",
  variants: ["light", "dark"],
  build: (variant) => {
    const c = palette(variant)
    const sectionId = uid()
    const containerId = uid()
    const headerColId = uid()
    const headerTagId = uid()
    const headingId = uid()
    const headerTextId = uid()
    const blogListId = uid()

    const nodes: Record<string, EditorNode> = {
      [sectionId]: node(sectionId, "section", null, [containerId], {
        backgroundColor: c.bg,
        paddingTop: "80px",
        paddingBottom: "80px",
        paddingLeft: "24px",
        paddingRight: "24px",
      }, {}, "Blog Section"),

      [containerId]: node(containerId, "container", sectionId, [headerColId, blogListId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        maxWidth: "1120px",
        marginLeft: "auto",
        marginRight: "auto",
        gap: "48px",
      }),

      [headerColId]: node(headerColId, "flex", containerId, [headerTagId, headingId, headerTextId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "12px",
        maxWidth: "540px",
      }),

      [headerTagId]: node(headerTagId, "text", headerColId, [], {
        fontSize: "13px",
        fontWeight: "500",
        fontFamily: FONT,
        color: c.textMuted,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
      }, { text: "Blog" }),

      [headingId]: node(headingId, "heading", headerColId, [], {
        fontSize: "36px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        lineHeight: "1.15",
        letterSpacing: "-0.03em",
        textAlign: "center",
        color: c.text,
      }, { text: "Latest from our blog", level: "h2" }),

      [headerTextId]: node(headerTextId, "text", headerColId, [], {
        fontSize: "16px",
        fontFamily: FONT,
        lineHeight: "1.6",
        textAlign: "center",
        color: c.textMuted,
      }, { text: "Insights, tutorials, and updates from the team." }),

      [blogListId]: node(blogListId, "blog-list", containerId, [], {
        width: "100%",
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        gap: "24px",
      }),
    }

    nodes[sectionId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[headingId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "28px" },
    }
    nodes[containerId].responsiveStyles = {
      tablet: { gap: "40px" },
      mobile: { gap: "32px" },
    }
    nodes[blogListId].responsiveStyles = {
      tablet: { gridTemplateColumns: "1fr 1fr", gap: "20px" },
      mobile: { gridTemplateColumns: "1fr", gap: "16px" },
    }

    return { nodes, rootNodeIds: [sectionId] }
  },
}

// ============================================================
// 17. Services — Cards Grid
// ============================================================

const servicesCards: StarterTemplate = {
  id: "tmpl-services-cards",
  name: "Services — Cards Grid",
  category: "content",
  description: "3-column grid of service cards with icon, title, and description",
  variants: ["light", "dark"],
  build: (variant) => {
    const c = palette(variant)
    const sectionId = uid()
    const containerId = uid()
    const headerColId = uid()
    const headerTagId = uid()
    const headingId = uid()
    const headerTextId = uid()
    const gridId = uid()

    const services = [
      { icon: "PenTool", title: "Brand Design", desc: "Crafting unique visual identities that tell your story and resonate with your audience." },
      { icon: "Code", title: "Web Development", desc: "Building performant, accessible websites and web applications with modern technologies." },
      { icon: "Megaphone", title: "Digital Marketing", desc: "Data-driven campaigns that grow your reach and convert visitors into customers." },
    ]

    const serviceIds = services.map(() => ({
      card: uid(), iconWrap: uid(), icon: uid(), title: uid(), desc: uid(),
    }))

    const nodes: Record<string, EditorNode> = {
      [sectionId]: node(sectionId, "section", null, [containerId], {
        backgroundColor: c.bg,
        paddingTop: "80px",
        paddingBottom: "80px",
        paddingLeft: "24px",
        paddingRight: "24px",
      }, {}, "Services"),

      [containerId]: node(containerId, "container", sectionId, [headerColId, gridId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        maxWidth: "1120px",
        marginLeft: "auto",
        marginRight: "auto",
        gap: "48px",
      }),

      [headerColId]: node(headerColId, "flex", containerId, [headerTagId, headingId, headerTextId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "12px",
        maxWidth: "540px",
      }),

      [headerTagId]: node(headerTagId, "text", headerColId, [], {
        fontSize: "13px",
        fontWeight: "500",
        fontFamily: FONT,
        color: c.textMuted,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
      }, { text: "Services" }),

      [headingId]: node(headingId, "heading", headerColId, [], {
        fontSize: "36px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        lineHeight: "1.15",
        letterSpacing: "-0.03em",
        textAlign: "center",
        color: c.text,
      }, { text: "What we do best", level: "h2" }),

      [headerTextId]: node(headerTextId, "text", headerColId, [], {
        fontSize: "16px",
        fontFamily: FONT,
        lineHeight: "1.6",
        textAlign: "center",
        color: c.textMuted,
      }, { text: "End-to-end services to bring your ideas to life." }),

      [gridId]: node(gridId, "grid", containerId, serviceIds.map(s => s.card), {
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        gap: "20px",
        width: "100%",
      }),
    }

    nodes[sectionId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[headingId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "28px" },
    }
    nodes[containerId].responsiveStyles = {
      tablet: { gap: "40px" },
      mobile: { gap: "32px" },
    }
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "1fr 1fr", gap: "16px" },
      mobile: { gridTemplateColumns: "1fr" },
    }

    services.forEach((service, i) => {
      const ids = serviceIds[i]

      nodes[ids.card] = node(ids.card, "flex", gridId, [ids.iconWrap, ids.title, ids.desc], {
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        backgroundColor: c.bgCard,
        paddingTop: "32px",
        paddingBottom: "32px",
        paddingLeft: "28px",
        paddingRight: "28px",
        borderRadius: "14px",
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: c.border,
      })

      nodes[ids.iconWrap] = node(ids.iconWrap, "flex", ids.card, [ids.icon], {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "48px",
        height: "48px",
        borderRadius: "12px",
        backgroundColor: "color-mix(in srgb, var(--foreground, #0a0a0a) 5%, transparent)",
      })

      nodes[ids.icon] = node(ids.icon, "icon", ids.iconWrap, [], {
        color: c.text,
      }, { iconName: service.icon, iconSize: 22 })

      nodes[ids.title] = node(ids.title, "heading", ids.card, [], {
        fontSize: "17px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        color: c.text,
        letterSpacing: "-0.01em",
      }, { text: service.title, level: "h3" })

      nodes[ids.desc] = node(ids.desc, "text", ids.card, [], {
        fontSize: "14px",
        fontFamily: FONT,
        lineHeight: "1.6",
        color: c.textMuted,
      }, { text: service.desc })
    })

    return { nodes, rootNodeIds: [sectionId] }
  },
}

// ============================================================
// 18. Portfolio — Gallery Grid
// ============================================================

const portfolioGallery: StarterTemplate = {
  id: "tmpl-portfolio-gallery",
  name: "Portfolio — Gallery Grid",
  category: "content",
  description: "Heading and description with Embedded portfolio-grid element",
  variants: ["light", "dark"],
  build: (variant) => {
    const c = palette(variant)
    const sectionId = uid()
    const containerId = uid()
    const headerColId = uid()
    const headerTagId = uid()
    const headingId = uid()
    const headerTextId = uid()
    const portfolioGridId = uid()

    const nodes: Record<string, EditorNode> = {
      [sectionId]: node(sectionId, "section", null, [containerId], {
        backgroundColor: c.bg,
        paddingTop: "80px",
        paddingBottom: "80px",
        paddingLeft: "24px",
        paddingRight: "24px",
      }, {}, "Portfolio"),

      [containerId]: node(containerId, "container", sectionId, [headerColId, portfolioGridId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        maxWidth: "1120px",
        marginLeft: "auto",
        marginRight: "auto",
        gap: "48px",
      }),

      [headerColId]: node(headerColId, "flex", containerId, [headerTagId, headingId, headerTextId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "12px",
        maxWidth: "540px",
      }),

      [headerTagId]: node(headerTagId, "text", headerColId, [], {
        fontSize: "13px",
        fontWeight: "500",
        fontFamily: FONT,
        color: c.textMuted,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
      }, { text: "Portfolio" }),

      [headingId]: node(headingId, "heading", headerColId, [], {
        fontSize: "36px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        lineHeight: "1.15",
        letterSpacing: "-0.03em",
        textAlign: "center",
        color: c.text,
      }, { text: "Selected work", level: "h2" }),

      [headerTextId]: node(headerTextId, "text", headerColId, [], {
        fontSize: "16px",
        fontFamily: FONT,
        lineHeight: "1.6",
        textAlign: "center",
        color: c.textMuted,
      }, { text: "A curated collection of projects we're proud of." }),

      [portfolioGridId]: node(portfolioGridId, "portfolio-grid", containerId, [], {
        width: "100%",
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        gap: "24px",
      }),
    }

    nodes[sectionId].responsiveStyles = {
      tablet: { paddingTop: "60px", paddingBottom: "60px" },
      mobile: { paddingTop: "48px", paddingBottom: "48px" },
    }
    nodes[headingId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "28px" },
    }
    nodes[containerId].responsiveStyles = {
      tablet: { gap: "40px" },
      mobile: { gap: "32px" },
    }
    nodes[portfolioGridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "1fr 1fr", gap: "20px" },
      mobile: { gridTemplateColumns: "1fr", gap: "16px" },
    }

    return { nodes, rootNodeIds: [sectionId] }
  },
}

// ============================================================
// Export All Templates
// ============================================================

// (Process Section 16 — removed per cleanup)
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const _removedProcessSection16 = {
  _removed: true,
  build: (variant: TemplateVariant) => {
    const c = palette(variant)
    const sectionId = uid()
    const containerId = uid()
    const leftColId = uid()
    const rightColId = uid()

    // Header
    const taglineId = uid()
    const headingId = uid()

    // Step 1
    const step1WrapId = uid()
    const step1BadgeId = uid()
    const step1TitleId = uid()
    const step1DescId = uid()

    // Step 2
    const step2WrapId = uid()
    const step2BadgeId = uid()
    const step2TitleId = uid()
    const step2DescId = uid()

    // Step 3
    const step3WrapId = uid()
    const step3BadgeId = uid()
    const step3TitleId = uid()
    const step3DescId = uid()

    // Right column
    const imageWrapId = uid()
    const imageId = uid()
    const ctaBtnId = uid()

    // Shared badge style
    const badgeStyle: NodeStyles = {
      fontSize: "13px",
      fontWeight: "600",
      fontFamily: FONT,
      color: c.text,
      backgroundColor: "color-mix(in srgb, var(--foreground, #0a0a0a) 6%, transparent)",
      paddingTop: "6px",
      paddingBottom: "6px",
      paddingLeft: "14px",
      paddingRight: "14px",
      borderRadius: "8px",
      width: "fit-content",
    }

    // Shared step wrapper style
    const stepWrapStyle: NodeStyles = {
      display: "flex",
      flexDirection: "column",
      gap: "8px",
    }

    // Shared step title style
    const stepTitleStyle: NodeStyles = {
      fontSize: "18px",
      fontWeight: "600",
      fontFamily: FONT_HEADING,
      lineHeight: "1.3",
      color: c.text,
    }

    // Shared step description style
    const stepDescStyle: NodeStyles = {
      fontSize: "15px",
      fontFamily: FONT,
      lineHeight: "1.65",
      color: c.textMuted,
    }

    const nodes: Record<string, EditorNode> = {
      [sectionId]: node(sectionId, "section", null, [containerId], {
        backgroundColor: c.bg,
        paddingTop: "100px",
        paddingBottom: "100px",
        paddingLeft: "24px",
        paddingRight: "24px",
      }, {}, "Process"),

      [containerId]: node(containerId, "columns", sectionId, [leftColId, rightColId], {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "64px",
        maxWidth: "1120px",
        marginLeft: "auto",
        marginRight: "auto",
        alignItems: "flex-start",
      }, { columnsLayout: "1fr 1fr" }),

      // ---- Left column: header + steps ----
      [leftColId]: node(leftColId, "flex", containerId, [taglineId, headingId, step1WrapId, step2WrapId, step3WrapId], {
        display: "flex",
        flexDirection: "column",
        gap: "28px",
      }),

      [taglineId]: node(taglineId, "text", leftColId, [], {
        fontSize: "14px",
        fontWeight: "600",
        fontFamily: FONT,
        color: c.textMuted,
        letterSpacing: "0.01em",
      }, { text: "Tagline" }),

      [headingId]: node(headingId, "heading", leftColId, [], {
        fontSize: "40px",
        fontWeight: "600",
        fontFamily: FONT_HEADING,
        lineHeight: "1.15",
        letterSpacing: "-0.025em",
        color: c.text,
        marginBottom: "8px",
      }, { text: "Lorem ipsum dolor sit amet consectetur adipiscing", level: "h2" }),

      // Step 1
      [step1WrapId]: node(step1WrapId, "flex", leftColId, [step1BadgeId, step1TitleId, step1DescId], stepWrapStyle),
      [step1BadgeId]: node(step1BadgeId, "text", step1WrapId, [], badgeStyle, { text: "Step 01" }),
      [step1TitleId]: node(step1TitleId, "heading", step1WrapId, [], stepTitleStyle, { text: "Lorem ipsum dolor sit", level: "h3" }),
      [step1DescId]: node(step1DescId, "text", step1WrapId, [], stepDescStyle, { text: "Lorem ipsum dolor sit amet, consectetur adipiscing viverra ornare, eros dolor nulla." }),

      // Step 2
      [step2WrapId]: node(step2WrapId, "flex", leftColId, [step2BadgeId, step2TitleId, step2DescId], stepWrapStyle),
      [step2BadgeId]: node(step2BadgeId, "text", step2WrapId, [], badgeStyle, { text: "Step 02" }),
      [step2TitleId]: node(step2TitleId, "heading", step2WrapId, [], stepTitleStyle, { text: "Lorem ipsum dolor sit", level: "h3" }),
      [step2DescId]: node(step2DescId, "text", step2WrapId, [], stepDescStyle, { text: "Lorem ipsum dolor sit amet, consectetur adipiscing viverra ornare, eros dolor nulla." }),

      // Step 3
      [step3WrapId]: node(step3WrapId, "flex", leftColId, [step3BadgeId, step3TitleId, step3DescId], stepWrapStyle),
      [step3BadgeId]: node(step3BadgeId, "text", step3WrapId, [], badgeStyle, { text: "Step 03" }),
      [step3TitleId]: node(step3TitleId, "heading", step3WrapId, [], stepTitleStyle, { text: "Lorem ipsum dolor sit", level: "h3" }),
      [step3DescId]: node(step3DescId, "text", step3WrapId, [], stepDescStyle, { text: "Lorem ipsum dolor sit amet, consectetur adipiscing viverra ornare, eros dolor nulla." }),

      // ---- Right column: image + CTA button ----
      [rightColId]: node(rightColId, "flex", containerId, [imageWrapId, ctaBtnId], {
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: "24px",
        position: "relative",
      }),

      [imageWrapId]: node(imageWrapId, "flex", rightColId, [imageId], {
        display: "flex",
        width: "100%",
        borderRadius: "24px",
        overflow: "hidden",
        backgroundColor: "color-mix(in srgb, var(--foreground, #0a0a0a) 6%, transparent)",
        transform: "rotate(2deg)",
      }),

      [imageId]: node(imageId, "image", imageWrapId, [], {
        width: "100%",
        aspectRatio: "3/4",
      }, { src: "", alt: "Process illustration", objectFit: "cover" }),

      [ctaBtnId]: node(ctaBtnId, "button", rightColId, [], {
        backgroundColor: c.primary,
        color: c.primaryText,
        paddingTop: "14px",
        paddingBottom: "14px",
        paddingLeft: "28px",
        paddingRight: "28px",
        borderRadius: "100px",
        fontSize: "15px",
        fontWeight: "500",
        fontFamily: FONT,
      }, { text: "Contact now →", variant: "primary" }),
    }

    // Responsive
    nodes[sectionId].responsiveStyles = {
      tablet: { paddingTop: "80px", paddingBottom: "80px" },
      mobile: { paddingTop: "60px", paddingBottom: "60px" },
    }
    nodes[containerId].responsiveStyles = {
      tablet: { gap: "40px" },
      mobile: { gridTemplateColumns: "1fr", gap: "40px" },
    }
    nodes[headingId].responsiveStyles = {
      tablet: { fontSize: "34px" },
      mobile: { fontSize: "30px" },
    }
    nodes[imageWrapId].responsiveStyles = {
      mobile: { transform: "rotate(0deg)" },
    }

    return { nodes, rootNodeIds: [sectionId] }
  },
}

export const STARTER_TEMPLATES: StarterTemplate[] = [
  heroCentered,
  heroSplit,
  features3Col,
  testimonialCards,
  ctaBold,
  pricing3Plans,
  footer4Col,
  faqStacked,
  heroAppLanding,
  heroVideoBg,
  featuresBento,
  featuresIconList,
  testimonialsSingleQuote,
  pricingTwoPlans,
  aboutTeam,
  blogSection,
  servicesCards,
  portfolioGallery,
]

export const TEMPLATE_CATEGORIES: { key: TemplateCategory | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "hero", label: "Hero" },
  { key: "features", label: "Features" },
  { key: "testimonials", label: "Social Proof" },
  { key: "cta", label: "CTA" },
  { key: "pricing", label: "Pricing" },
  { key: "about", label: "About" },
  { key: "content", label: "Content" },
  { key: "footer", label: "Footer" },
  { key: "faq", label: "FAQ" },
]

// ---- Insert Helper ----
// Remaps all node IDs to avoid conflicts, then merges into existing page

export function buildTemplateNodes(
  template: StarterTemplate,
  variant: TemplateVariant
): { nodes: Record<string, EditorNode>; rootNodeIds: string[] } {
  const { nodes: rawNodes, rootNodeIds: rawRootIds } = template.build(variant)

  // Remap all IDs to fresh UUIDs
  const idMap = new Map<string, string>()
  for (const id of Object.keys(rawNodes)) {
    idMap.set(id, crypto.randomUUID().slice(0, 12))
  }

  const newNodes: Record<string, EditorNode> = {}
  for (const [oldId, n] of Object.entries(rawNodes)) {
    const newId = idMap.get(oldId)!
    newNodes[newId] = {
      ...n,
      id: newId,
      parentId: n.parentId ? idMap.get(n.parentId) ?? n.parentId : null,
      children: n.children.map((cid) => idMap.get(cid) ?? cid),
    }
  }

  const newRootIds = rawRootIds.map((id) => idMap.get(id) ?? id)

  return { nodes: newNodes, rootNodeIds: newRootIds }
}
