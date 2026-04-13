// ============================================================
// CTA (Call-to-Action) Components
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, collect, SECTION_RESPONSIVE, HEADING_RESPONSIVE, GRID_RESPONSIVE_3COL, GRID_RESPONSIVE_2COL } from "./_helpers"
import { getPlaceholder } from "@/lib/placeholder-images"

// ============================================================
// 1. CTA Simple Banner — Dark section with headline + button
// ============================================================

const ctaSimpleBanner: ComponentDefinition = {
  id: "comp-cta-simple-banner",
  name: "CTA Simple Banner",
  category: "cta",
  description: "Dark background section with centered headline, description, and primary button",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), btnId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "CTA Banner"),

      [cId]: mkNode(cId, "container", sId, [headId, descId, btnId], {
        display: "flex", flexDirection: "column", maxWidth: "640px", width: "100%",
        gap: "24px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "40px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.textLight,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Ready to get started?", level: "h2", animation: "slide-up" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)",
        textAlign: "center", maxWidth: "480px",
      }, { text: "Join thousands of teams already using our platform to build better products.", animation: "slide-up", animationDelay: "100ms" }),

      [btnId]: mkNode(btnId, "button", cId, [], {
        fontSize: "15px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.textLight, color: N.bgDark, borderRadius: "8px",
      }, { text: "Get Started Free", variant: "primary", size: "lg", animation: "slide-up", animationDelay: "200ms" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "34px" },
      mobile: { fontSize: "28px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. CTA With Image — Split layout: text left, image right
// ============================================================

const ctaWithImage: ComponentDefinition = {
  id: "comp-cta-with-image",
  name: "CTA With Image",
  category: "cta",
  description: "Split layout with headline, description, and CTA button on the left and image on the right",
  build: () => {
    const sId = uid(), cId = uid(), rowId = uid()
    const leftCol = uid(), headId = uid(), descId = uid(), btnId = uid()
    const imgId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "CTA With Image"),

      [cId]: mkNode(cId, "container", sId, [rowId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
      }),

      [rowId]: mkNode(rowId, "flex", cId, [leftCol, imgId], {
        display: "flex", flexDirection: "row", gap: "48px", alignItems: "center", width: "100%",
      }),

      [leftCol]: mkNode(leftCol, "flex", rowId, [headId, descId, btnId], {
        display: "flex", flexDirection: "column", gap: "24px", flexBasis: "50%", flexShrink: 0,
      }),

      [headId]: mkNode(headId, "heading", leftCol, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        lineHeight: "1.2",
      }, { text: "Take your workflow to the next level", level: "h2", animation: "slide-up" }),

      [descId]: mkNode(descId, "text", leftCol, [], {
        fontSize: "17px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.6",
      }, { text: "Start building faster with our intuitive platform. No credit card required to get started.", animation: "slide-up", animationDelay: "100ms" }),

      [btnId]: mkNode(btnId, "button", leftCol, [], {
        fontSize: "15px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "8px",
        width: "fit-content",
      }, { text: "Start Free Trial", variant: "primary", size: "md", animation: "slide-up", animationDelay: "200ms" }),

      [imgId]: mkNode(imgId, "image", rowId, [], {
        width: "100%", flexBasis: "50%", borderRadius: "12px", aspectRatio: "4/3",
      }, { src: getPlaceholder("product", 0), alt: "Product screenshot", objectFit: "cover", animation: "slide-up", animationDelay: "200ms" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[rowId].responsiveStyles = {
      mobile: { flexDirection: "column", gap: "32px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. CTA Stats Banner — Stats row + headline + CTA
// ============================================================

const ctaStatsBanner: ComponentDefinition = {
  id: "comp-cta-stats-banner",
  name: "CTA Stats Banner",
  category: "cta",
  description: "CTA section with 3 stats in a row above, then headline and CTA button below",
  build: () => {
    const sId = uid(), cId = uid()
    const statsRow = uid(), divId = uid(), headId = uid(), descId = uid(), btnId = uid()

    const stats = [
      { num: "10K+", label: "Active Users" },
      { num: "99.9%", label: "Uptime" },
      { num: "4.9/5", label: "Rating" },
    ]
    const statIds = stats.map(() => ({ col: uid(), num: uid(), label: uid() }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "CTA Stats Banner"),

      [cId]: mkNode(cId, "container", sId, [statsRow, divId, headId, descId, btnId], {
        display: "flex", flexDirection: "column", maxWidth: "800px", width: "100%",
        gap: "32px", alignItems: "center",
      }),

      [statsRow]: mkNode(statsRow, "flex", cId, statIds.map((s) => s.col), {
        display: "flex", flexDirection: "row", justifyContent: "center", gap: "64px",
        alignItems: "center", width: "100%",
      }, { animation: "slide-up" }),

      [divId]: mkNode(divId, "divider", cId, [], {
        width: "100%", opacity: 0.2,
      }, { dividerStyle: "solid" }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.textLight,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Join the teams already winning", level: "h2", animation: "slide-up", animationDelay: "100ms" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "17px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)",
        textAlign: "center", maxWidth: "520px",
      }, { text: "Get started in minutes. No contracts, no setup fees, cancel anytime.", animation: "slide-up", animationDelay: "200ms" }),

      [btnId]: mkNode(btnId, "button", cId, [], {
        fontSize: "15px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.textLight, color: N.bgDark, borderRadius: "8px",
      }, { text: "Start Free Trial", variant: "primary", size: "lg", animation: "slide-up", animationDelay: "300ms" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "26px" },
    }
    nodes[statsRow].responsiveStyles = {
      tablet: { gap: "40px" },
      mobile: { flexDirection: "column", gap: "24px" },
    }

    stats.forEach((stat, i) => {
      const { col, num, label } = statIds[i]
      nodes[col] = mkNode(col, "flex", statsRow, [num, label], {
        display: "flex", flexDirection: "column", alignItems: "center", gap: "4px",
      })
      nodes[num] = mkNode(num, "heading", col, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.textLight,
        textAlign: "center",
      }, { text: stat.num, level: "h3" })
      nodes[num].responsiveStyles = {
        tablet: { fontSize: "30px" },
        mobile: { fontSize: "28px" },
      }
      nodes[label] = mkNode(label, "text", col, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)",
        textAlign: "center",
      }, { text: stat.label })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 4. CTA Download App — App Store + Google Play buttons
// ============================================================

const ctaDownloadApp: ComponentDefinition = {
  id: "comp-cta-download-app",
  name: "CTA Download App",
  category: "cta",
  description: "App download CTA with headline, description, and App Store / Google Play buttons",
  build: () => {
    const sId = uid(), cId = uid()
    const headId = uid(), descId = uid(), btnRow = uid()
    const appleIcon = uid(), appleBtn = uid(), googleIcon = uid(), googleBtn = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "CTA Download App"),

      [cId]: mkNode(cId, "container", sId, [headId, descId, btnRow], {
        display: "flex", flexDirection: "column", maxWidth: "640px", width: "100%",
        gap: "24px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Get the app today", level: "h2", animation: "slide-up" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "17px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "480px",
      }, { text: "Available on iOS and Android. Download now and start your free trial.", animation: "slide-up", animationDelay: "100ms" }),

      [btnRow]: mkNode(btnRow, "flex", cId, [appleBtn, googleBtn], {
        display: "flex", flexDirection: "row", gap: "12px", alignItems: "center",
        justifyContent: "center",
      }, { animation: "slide-up", animationDelay: "200ms" }),

      [appleBtn]: mkNode(appleBtn, "button", btnRow, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "8px",
      }, { text: "App Store", variant: "primary", size: "md" }),

      [googleBtn]: mkNode(googleBtn, "button", btnRow, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: "transparent", color: N.text, borderRadius: "8px",
        borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
      }, { text: "Google Play", variant: "outline", size: "md" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[btnRow].responsiveStyles = {
      mobile: { flexDirection: "column", width: "100%" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 5. CTA Newsletter — Email input + subscribe button
// ============================================================

const ctaNewsletter: ComponentDefinition = {
  id: "comp-cta-newsletter",
  name: "CTA Newsletter",
  category: "cta",
  description: "Newsletter signup with headline, description, and inline email input with subscribe button",
  build: () => {
    const sId = uid(), cId = uid()
    const headId = uid(), descId = uid(), formRow = uid(), inputHint = uid(), btnId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "CTA Newsletter"),

      [cId]: mkNode(cId, "container", sId, [headId, descId, formRow], {
        display: "flex", flexDirection: "column", maxWidth: "560px", width: "100%",
        gap: "24px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Stay in the loop", level: "h2", animation: "slide-up" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "17px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center",
      }, { text: "Subscribe to our newsletter for product updates, tips, and insights.", animation: "slide-up", animationDelay: "100ms" }),

      [formRow]: mkNode(formRow, "flex", cId, [inputHint, btnId], {
        display: "flex", flexDirection: "row", gap: "8px", alignItems: "center",
        width: "100%",
      }, { animation: "slide-up", animationDelay: "200ms" }),

      [inputHint]: mkNode(inputHint, "text", formRow, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        paddingTop: "12px", paddingBottom: "12px", paddingLeft: "16px", paddingRight: "16px",
        borderRadius: "8px", borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        backgroundColor: N.bg, flexGrow: 1,
      }, { text: "Enter your email address" }),

      [btnId]: mkNode(btnId, "button", formRow, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "8px",
        whiteSpace: "nowrap", flexShrink: 0,
      }, { text: "Subscribe", variant: "primary", size: "md" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[formRow].responsiveStyles = {
      mobile: { flexDirection: "column" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 6. CTA Floating — Card-style CTA on muted background
// ============================================================

const ctaFloating: ComponentDefinition = {
  id: "comp-cta-floating",
  name: "CTA Floating Card",
  category: "cta",
  description: "Card-style CTA floating on a muted background with rounded card, headline, and button",
  build: () => {
    const sId = uid(), cId = uid(), cardId = uid()
    const headId = uid(), descId = uid(), btnRow = uid(), btn1 = uid(), btn2 = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "CTA Floating Card"),

      [cId]: mkNode(cId, "container", sId, [cardId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        alignItems: "center",
      }),

      [cardId]: mkNode(cardId, "flex", cId, [headId, descId, btnRow], {
        display: "flex", flexDirection: "column", gap: "24px", alignItems: "center",
        paddingTop: "56px", paddingBottom: "56px", paddingLeft: "48px", paddingRight: "48px",
        backgroundColor: N.bgDark, borderRadius: "20px", width: "100%",
        boxShadow: N.cardShadowLg,
      }, { animation: "slide-up" }),

      [headId]: mkNode(headId, "heading", cardId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.textLight,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Start building something great", level: "h2" }),

      [descId]: mkNode(descId, "text", cardId, [], {
        fontSize: "17px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)",
        textAlign: "center", maxWidth: "480px",
      }, { text: "No credit card required. Set up in minutes and scale as you grow." }),

      [btnRow]: mkNode(btnRow, "flex", cardId, [btn1, btn2], {
        display: "flex", flexDirection: "row", gap: "12px", alignItems: "center",
        justifyContent: "center",
      }),

      [btn1]: mkNode(btn1, "button", btnRow, [], {
        fontSize: "15px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.textLight, color: N.bgDark, borderRadius: "8px",
      }, { text: "Get Started", variant: "primary", size: "md" }),

      [btn2]: mkNode(btn2, "button", btnRow, [], {
        fontSize: "15px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: "transparent", color: N.textLight, borderRadius: "8px",
        borderWidth: "1px", borderStyle: "solid",
        borderColor: "color-mix(in srgb, var(--background, #fafafa) 25%, transparent)",
      }, { text: "Learn More", variant: "outline", size: "md" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "26px" },
    }
    nodes[cardId].responsiveStyles = {
      tablet: { paddingTop: "40px", paddingBottom: "40px", paddingLeft: "32px", paddingRight: "32px" },
      mobile: { paddingTop: "32px", paddingBottom: "32px", paddingLeft: "24px", paddingRight: "24px", borderRadius: "16px" },
    }
    nodes[btnRow].responsiveStyles = {
      mobile: { flexDirection: "column", width: "100%" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Registry
// ============================================================

export const ctaComponents: ComponentDefinition[] = [
  ctaSimpleBanner,
  ctaWithImage,
  ctaStatsBanner,
  ctaDownloadApp,
  ctaNewsletter,
  ctaFloating,
]
