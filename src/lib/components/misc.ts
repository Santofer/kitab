// ============================================================
// Misc Components
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, collect, SECTION_RESPONSIVE, HEADING_RESPONSIVE, GRID_RESPONSIVE_3COL, GRID_RESPONSIVE_2COL } from "./_helpers"

// ============================================================
// 1. Coming Soon — Centered heading, subtitle, email form
// ============================================================

const comingSoon: ComponentDefinition = {
  id: "comp-coming-soon",
  name: "Coming Soon",
  category: "misc",
  description: "Centered coming soon page with heading, subtitle, email signup form, and countdown placeholder",
  build: () => {
    const sId = uid(), cId = uid()
    const tagId = uid(), headId = uid(), subId = uid()
    const countRow = uid()
    const formId = uid()

    const countItems = [
      { value: "12", label: "Days" },
      { value: "08", label: "Hours" },
      { value: "45", label: "Minutes" },
      { value: "30", label: "Seconds" },
    ]
    const countIds = countItems.map(() => ({ wrap: uid(), val: uid(), lbl: uid() }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "120px", paddingBottom: "120px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
        minHeight: "80vh",
      }, {}, "Coming Soon"),

      [cId]: mkNode(cId, "container", sId, [tagId, headId, subId, countRow, formId], {
        display: "flex", flexDirection: "column", maxWidth: "600px", width: "100%",
        gap: "32px", alignItems: "center",
      }),

      [tagId]: mkNode(tagId, "text", cId, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT, color: N.primary,
        textTransform: "uppercase", letterSpacing: "0.08em", textAlign: "center",
      }, { text: "Launching Soon" }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "48px", fontWeight: "800", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.1",
      }, { text: "Something Amazing Is Coming", level: "h1" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", lineHeight: "1.7", maxWidth: "480px",
      }, { text: "We are working hard to bring you something extraordinary. Sign up to be the first to know when we launch." }),

      // Countdown row
      [countRow]: mkNode(countRow, "flex", cId, countIds.map((c) => c.wrap), {
        display: "flex", flexDirection: "row", gap: "24px", alignItems: "center",
        justifyContent: "center",
      }),

      // Email form
      [formId]: mkNode(formId, "form", cId, [], {
        width: "100%", maxWidth: "420px",
      }, {
        formFields: [
          { id: uid(), type: "email", label: "Email", placeholder: "Enter your email address", required: true },
        ],
        submitText: "Notify Me",
        successMessage: "You are on the list! We will notify you when we launch.",
        formLayout: "inline",
      }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "80px", paddingBottom: "80px" },
      mobile: { paddingTop: "60px", paddingBottom: "60px", minHeight: "auto" },
    }
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h1

    // Countdown items
    countItems.forEach((item, i) => {
      const c = countIds[i]
      nodes[c.wrap] = mkNode(c.wrap, "flex", countRow, [c.val, c.lbl], {
        display: "flex", flexDirection: "column", alignItems: "center", gap: "4px",
        minWidth: "60px",
      })
      nodes[c.wrap].props = { animation: "slide-up", animationDelay: `${i * 0.1}s` }

      nodes[c.val] = mkNode(c.val, "heading", c.wrap, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1",
      }, { text: item.value, level: "h3" })

      nodes[c.lbl] = mkNode(c.lbl, "text", c.wrap, [], {
        fontSize: "12px", fontWeight: "500", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", textTransform: "uppercase", letterSpacing: "0.05em",
      }, { text: item.label })
    })

    nodes[countRow].responsiveStyles = {
      mobile: { gap: "16px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. Maintenance Page — Icon, heading, description
// ============================================================

const maintenancePage: ComponentDefinition = {
  id: "comp-maintenance",
  name: "Maintenance Page",
  category: "misc",
  description: "Centered maintenance page with icon, heading, and description text",
  build: () => {
    const sId = uid(), cId = uid()
    const iconId = uid(), headId = uid(), descId = uid(), subText = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "120px", paddingBottom: "120px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
        minHeight: "80vh",
      }, {}, "Maintenance Page"),

      [cId]: mkNode(cId, "container", sId, [iconId, headId, descId, subText], {
        display: "flex", flexDirection: "column", maxWidth: "520px", width: "100%",
        gap: "24px", alignItems: "center",
      }),

      [iconId]: mkNode(iconId, "icon", cId, [], {
        color: N.textMuted,
      }, { iconName: "wrench", iconSize: 48 }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Under Maintenance", level: "h1" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", lineHeight: "1.7", maxWidth: "440px",
      }, { text: "We are performing scheduled maintenance to improve your experience. We will be back shortly." }),

      [subText]: mkNode(subText, "text", cId, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center",
      }, { text: "Expected downtime: approximately 2 hours. Thank you for your patience." }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "80px", paddingBottom: "80px" },
      mobile: { paddingTop: "60px", paddingBottom: "60px", minHeight: "auto" },
    }
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[iconId].props.animation = "slide-up"
    nodes[headId].props = { ...nodes[headId].props, animation: "slide-up", animationDelay: "0.1s" }
    nodes[descId].props = { ...nodes[descId].props, animation: "slide-up", animationDelay: "0.2s" }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. 404 Simple — Large number, heading, description, button
// ============================================================

const error404: ComponentDefinition = {
  id: "comp-404-simple",
  name: "404 Simple",
  category: "misc",
  description: "Simple 404 error page with large number, heading, description, and back-to-home button",
  build: () => {
    const sId = uid(), cId = uid()
    const numId = uid(), headId = uid(), descId = uid(), btnId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "120px", paddingBottom: "120px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
        minHeight: "80vh",
      }, {}, "404 Simple"),

      [cId]: mkNode(cId, "container", sId, [numId, headId, descId, btnId], {
        display: "flex", flexDirection: "column", maxWidth: "520px", width: "100%",
        gap: "24px", alignItems: "center",
      }),

      [numId]: mkNode(numId, "heading", cId, [], {
        fontSize: "120px", fontWeight: "800", fontFamily: FONT_HEADING, color: N.border,
        textAlign: "center", lineHeight: "1",
      }, { text: "404", level: "h1" }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "28px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.3",
      }, { text: "Page Not Found", level: "h2" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", lineHeight: "1.7", maxWidth: "400px",
      }, { text: "The page you are looking for does not exist or has been moved. Let us get you back on track." }),

      [btnId]: mkNode(btnId, "button", cId, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "8px",
        marginTop: "8px",
      }, { text: "Back to Home", variant: "primary", size: "md", href: "/" }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "80px", paddingBottom: "80px" },
      mobile: { paddingTop: "60px", paddingBottom: "60px", minHeight: "auto" },
    }
    nodes[numId].responsiveStyles = {
      tablet: { fontSize: "96px" },
      mobile: { fontSize: "72px" },
    }
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h3
    nodes[numId].props = { ...nodes[numId].props, animation: "scale-up" }
    nodes[headId].props = { ...nodes[headId].props, animation: "slide-up", animationDelay: "0.1s" }
    nodes[descId].props = { ...nodes[descId].props, animation: "slide-up", animationDelay: "0.2s" }
    nodes[btnId].props = { ...nodes[btnId].props, animation: "slide-up", animationDelay: "0.3s" }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 4. 404 Creative — Dark bg, decorative elements, CTA
// ============================================================

const error404Creative: ComponentDefinition = {
  id: "comp-404-creative",
  name: "404 Creative",
  category: "misc",
  description: "Creative 404 page with dark background, decorative elements, large text, and CTA button",
  build: () => {
    const sId = uid(), cId = uid()
    const decoTop = uid(), decoBottom = uid()
    const numId = uid(), headId = uid(), descId = uid(), btnRow = uid(), btn1 = uid(), btn2 = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "120px", paddingBottom: "120px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
        minHeight: "80vh",
      }, {}, "404 Creative"),

      // Decorative circle top-right
      [decoTop]: mkNode(decoTop, "flex", sId, [], {
        display: "flex", width: "300px", height: "300px", borderRadius: "50%",
        backgroundColor: "color-mix(in srgb, var(--primary, #171717) 15%, transparent)",
        position: "absolute", top: "-80px", right: "-80px",
      }),

      // Decorative circle bottom-left
      [decoBottom]: mkNode(decoBottom, "flex", sId, [], {
        display: "flex", width: "200px", height: "200px", borderRadius: "50%",
        backgroundColor: "color-mix(in srgb, var(--primary, #171717) 10%, transparent)",
        position: "absolute", bottom: "-60px", left: "-60px",
      }),

      [cId]: mkNode(cId, "container", sId, [numId, headId, descId, btnRow], {
        display: "flex", flexDirection: "column", maxWidth: "600px", width: "100%",
        gap: "24px", alignItems: "center", position: "relative", zIndex: 1,
      }),

      [numId]: mkNode(numId, "heading", cId, [], {
        fontSize: "140px", fontWeight: "900", fontFamily: FONT_HEADING,
        color: "color-mix(in srgb, var(--background, #fafafa) 10%, transparent)",
        textAlign: "center", lineHeight: "1",
      }, { text: "404", level: "h1" }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "32px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.textLight,
        textAlign: "center", lineHeight: "1.3", marginTop: "-40px",
      }, { text: "Oops! Lost in Space", level: "h2" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)",
        textAlign: "center", lineHeight: "1.7", maxWidth: "420px",
      }, { text: "The page you were looking for has drifted into the void. But don't worry, there is plenty more to explore." }),

      [btnRow]: mkNode(btnRow, "flex", cId, [btn1, btn2], {
        display: "flex", flexDirection: "row", gap: "12px", alignItems: "center",
        marginTop: "8px",
      }),

      [btn1]: mkNode(btn1, "button", btnRow, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.textLight, color: N.bgDark, borderRadius: "8px",
      }, { text: "Go Home", variant: "primary", size: "md", href: "/" }),

      [btn2]: mkNode(btn2, "button", btnRow, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: "transparent", color: N.textLight, borderRadius: "8px",
        borderWidth: "1px", borderStyle: "solid",
        borderColor: "color-mix(in srgb, var(--background, #fafafa) 25%, transparent)",
      }, { text: "Contact Support", variant: "outline", size: "md" }),
    }

    // Fix section children to include decorative elements
    nodes[sId].children = [decoTop, decoBottom, cId]

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "80px", paddingBottom: "80px" },
      mobile: { paddingTop: "60px", paddingBottom: "60px", minHeight: "auto" },
    }
    nodes[numId].responsiveStyles = {
      tablet: { fontSize: "110px" },
      mobile: { fontSize: "80px" },
    }
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h3
    nodes[numId].props = { ...nodes[numId].props, animation: "scale-up" }
    nodes[headId].props = { ...nodes[headId].props, animation: "slide-up", animationDelay: "0.1s" }
    nodes[descId].props = { ...nodes[descId].props, animation: "slide-up", animationDelay: "0.2s" }
    nodes[btnRow].props = { animation: "slide-up", animationDelay: "0.3s" }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 5. Stats Counters — Row of 4 animated counters
// ============================================================

const statsCounters: ComponentDefinition = {
  id: "comp-stats-counters",
  name: "Stats Counters",
  category: "misc",
  description: "Row of 4 animated counter elements with labels on a dark background",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), gridId = uid()

    const stats = [
      { target: 500, suffix: "+", prefix: "", label: "Happy Clients" },
      { target: 120, suffix: "+", prefix: "", label: "Projects Delivered" },
      { target: 15, suffix: "", prefix: "", label: "Years of Experience" },
      { target: 30, suffix: "+", prefix: "", label: "Team Members" },
    ]
    const statIds = stats.map(() => ({ wrap: uid(), counter: uid(), label: uid() }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Stats Counters"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.textLight,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Our Impact in Numbers", level: "h2" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)",
        textAlign: "center", maxWidth: "520px",
      }, { text: "Real results that demonstrate the value we deliver to our clients." }),

      [gridId]: mkNode(gridId, "grid", cId, statIds.map((s) => s.wrap), {
        display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "24px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "1fr 1fr" },
      mobile: { gridTemplateColumns: "1fr 1fr", gap: "20px" },
    }

    stats.forEach((stat, i) => {
      const s = statIds[i]

      nodes[s.wrap] = mkNode(s.wrap, "flex", gridId, [s.counter, s.label], {
        display: "flex", flexDirection: "column", alignItems: "center", gap: "8px",
        paddingTop: "24px", paddingBottom: "24px",
      })
      nodes[s.wrap].props = { animation: "slide-up", animationDelay: `${i * 0.1}s` }

      nodes[s.counter] = mkNode(s.counter, "counter", s.wrap, [], {
        fontSize: "48px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.textLight,
        textAlign: "center",
      }, { counterTarget: stat.target, counterDuration: 2000, counterPrefix: stat.prefix, counterSuffix: stat.suffix })
      nodes[s.counter].responsiveStyles = {
        tablet: { fontSize: "40px" },
        mobile: { fontSize: "36px" },
      }

      nodes[s.label] = mkNode(s.label, "text", s.wrap, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)",
        textAlign: "center", textTransform: "uppercase", letterSpacing: "0.05em",
      }, { text: stat.label })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 6. Stats With Icons — Grid of 4 cards with icon, counter, label
// ============================================================

const statsWithIcons: ComponentDefinition = {
  id: "comp-stats-icons",
  name: "Stats With Icons",
  category: "misc",
  description: "Grid of 4 cards each with an icon, animated counter number, and label text",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), gridId = uid()

    const stats = [
      { icon: "users", target: 10000, suffix: "+", prefix: "", label: "Active Users" },
      { icon: "briefcase", target: 850, suffix: "+", prefix: "", label: "Business Clients" },
      { icon: "globe", target: 45, suffix: "", prefix: "", label: "Countries Served" },
      { icon: "star", target: 99, suffix: "%", prefix: "", label: "Satisfaction Rate" },
    ]
    const statIds = stats.map(() => ({
      card: uid(), iconId: uid(), counter: uid(), label: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Stats With Icons"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Trusted Worldwide", level: "h2" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "520px",
      }, { text: "Numbers that reflect the trust and growth of our global community." }),

      [gridId]: mkNode(gridId, "grid", cId, statIds.map((s) => s.card), {
        display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "24px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "1fr 1fr" },
      mobile: { gridTemplateColumns: "1fr 1fr", gap: "16px" },
    }

    stats.forEach((stat, i) => {
      const s = statIds[i]

      nodes[s.card] = mkNode(s.card, "flex", gridId, [s.iconId, s.counter, s.label], {
        display: "flex", flexDirection: "column", alignItems: "center", gap: "12px",
        paddingTop: "32px", paddingBottom: "32px", paddingLeft: "24px", paddingRight: "24px",
        backgroundColor: N.bg, borderRadius: "12px",
        borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
      })
      nodes[s.card].props = { animation: "slide-up", animationDelay: `${i * 0.1}s` }

      nodes[s.iconId] = mkNode(s.iconId, "icon", s.card, [], {
        color: N.primary,
      }, { iconName: stat.icon, iconSize: 28 })

      nodes[s.counter] = mkNode(s.counter, "counter", s.card, [], {
        fontSize: "40px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { counterTarget: stat.target, counterDuration: 2000, counterPrefix: stat.prefix, counterSuffix: stat.suffix })
      nodes[s.counter].responsiveStyles = {
        tablet: { fontSize: "34px" },
        mobile: { fontSize: "28px" },
      }

      nodes[s.label] = mkNode(s.label, "text", s.card, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT, color: N.textMuted,
        textAlign: "center",
      }, { text: stat.label })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Registry
// ============================================================

export const miscComponents: ComponentDefinition[] = [
  comingSoon,
  maintenancePage,
  error404,
  error404Creative,
  statsCounters,
  statsWithIcons,
]
