// ============================================================
// Pricing Components
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, collect, SECTION_RESPONSIVE, HEADING_RESPONSIVE, GRID_RESPONSIVE_3COL, GRID_RESPONSIVE_2COL } from "./_helpers"

// ============================================================
// 1. Pricing Three Tier — Classic 3-column pricing cards
// ============================================================

const pricingThreeTier: ComponentDefinition = {
  id: "comp-pricing-three-tier",
  name: "Pricing Three Tier",
  category: "pricing",
  description: "Classic three-tier pricing with free, pro, and enterprise plans",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), gridId = uid()

    const plans = [
      {
        name: "Starter", price: "$0", period: "/month", desc: "For individuals and small experiments",
        features: ["Up to 3 projects", "1 GB storage", "Community support", "Basic analytics"],
        cta: "Get Started", variant: "outline" as const, highlighted: false,
      },
      {
        name: "Pro", price: "$29", period: "/month", desc: "For growing teams that need more power",
        features: ["Unlimited projects", "100 GB storage", "Priority support", "Advanced analytics", "Custom domains", "Team collaboration"],
        cta: "Start Free Trial", variant: "primary" as const, highlighted: true,
      },
      {
        name: "Enterprise", price: "$99", period: "/month", desc: "For organizations with advanced needs",
        features: ["Everything in Pro", "Unlimited storage", "Dedicated support", "SSO & SAML", "Audit logs", "Custom SLA"],
        cta: "Contact Sales", variant: "outline" as const, highlighted: false,
      },
    ]

    const cardIds = plans.map(() => ({
      wrap: uid(), badge: uid(), nameId: uid(), priceRow: uid(), priceId: uid(), periodId: uid(),
      descId: uid(), divId: uid(), featCol: uid(), btnId: uid(),
      feats: [] as { row: string; icon: string; text: string }[],
    }))
    plans.forEach((plan, i) => {
      cardIds[i].feats = plan.features.map(() => ({ row: uid(), icon: uid(), text: uid() }))
    })

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Pricing Three Tier"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Simple, transparent pricing", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "Choose the plan that fits your needs. Upgrade or downgrade at any time.", animation: "slide-up", animationDelay: "100ms" }),

      [gridId]: mkNode(gridId, "grid", cId, cardIds.map((c) => c.wrap), {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "24px", width: "100%",
        alignItems: "stretch",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_3COL

    plans.forEach((plan, i) => {
      const c = cardIds[i]
      const children = plan.highlighted
        ? [c.badge, c.nameId, c.priceRow, c.descId, c.divId, c.featCol, c.btnId]
        : [c.nameId, c.priceRow, c.descId, c.divId, c.featCol, c.btnId]

      nodes[c.wrap] = mkNode(c.wrap, "flex", gridId, children, {
        display: "flex", flexDirection: "column", gap: "20px",
        paddingTop: "32px", paddingBottom: "32px", paddingLeft: "28px", paddingRight: "28px",
        borderRadius: "16px", borderWidth: plan.highlighted ? "2px" : "1px",
        borderStyle: "solid", borderColor: plan.highlighted ? N.primary : N.border,
        backgroundColor: N.bg, position: "relative",
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })

      if (plan.highlighted) {
        nodes[c.badge] = mkNode(c.badge, "text", c.wrap, [], {
          fontSize: "12px", fontWeight: "600", fontFamily: FONT, color: N.textLight,
          backgroundColor: N.primary, borderRadius: "100px",
          paddingTop: "4px", paddingBottom: "4px", paddingLeft: "12px", paddingRight: "12px",
          width: "fit-content", textTransform: "uppercase", letterSpacing: "0.05em",
        }, { text: "Most Popular" })
      }

      nodes[c.nameId] = mkNode(c.nameId, "heading", c.wrap, [], {
        fontSize: "20px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: plan.name, level: "h3" })

      nodes[c.priceRow] = mkNode(c.priceRow, "flex", c.wrap, [c.priceId, c.periodId], {
        display: "flex", flexDirection: "row", alignItems: "baseline", gap: "4px",
      })

      nodes[c.priceId] = mkNode(c.priceId, "heading", c.priceRow, [], {
        fontSize: "48px", fontWeight: "800", fontFamily: FONT_HEADING, color: N.text,
        lineHeight: "1",
      }, { text: plan.price, level: "h3" })
      nodes[c.priceId].responsiveStyles = {
        mobile: { fontSize: "40px" },
      }

      nodes[c.periodId] = mkNode(c.periodId, "text", c.priceRow, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
      }, { text: plan.period })

      nodes[c.descId] = mkNode(c.descId, "text", c.wrap, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.5",
      }, { text: plan.desc })

      nodes[c.divId] = mkNode(c.divId, "divider", c.wrap, [], {
        width: "100%",
      }, { dividerStyle: "solid" })

      nodes[c.featCol] = mkNode(c.featCol, "flex", c.wrap, c.feats.map((f) => f.row), {
        display: "flex", flexDirection: "column", gap: "12px",
      })

      plan.features.forEach((feat, j) => {
        const f = c.feats[j]
        nodes[f.row] = mkNode(f.row, "flex", c.featCol, [f.icon, f.text], {
          display: "flex", flexDirection: "row", gap: "10px", alignItems: "center",
        })
        nodes[f.icon] = mkNode(f.icon, "icon", f.row, [], {
          color: N.primary, flexShrink: 0,
        }, { iconName: "check", iconSize: 16 })
        nodes[f.text] = mkNode(f.text, "text", f.row, [], {
          fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.text,
        }, { text: feat })
      })

      const isPrimary = plan.variant === "primary"
      nodes[c.btnId] = mkNode(c.btnId, "button", c.wrap, [], {
        fontSize: "15px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: isPrimary ? N.text : "transparent",
        color: isPrimary ? N.textLight : N.text,
        borderRadius: "8px", marginTop: "auto", width: "100%",
        borderWidth: isPrimary ? "0" : "1px",
        borderStyle: isPrimary ? "none" : "solid",
        borderColor: isPrimary ? undefined : N.border,
      }, { text: plan.cta, variant: plan.variant, size: "md" })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. Pricing Comparison Table — Full feature comparison grid
// ============================================================

const pricingComparisonTable: ComponentDefinition = {
  id: "comp-pricing-comparison-table",
  name: "Pricing Comparison Table",
  category: "pricing",
  description: "Detailed feature comparison table across pricing tiers",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), tableCol = uid()

    // Header row
    const headerRow = uid(), hFeature = uid(), hStarter = uid(), hPro = uid(), hEnterprise = uid()

    const rows = [
      { feature: "Projects", starter: "3", pro: "Unlimited", enterprise: "Unlimited" },
      { feature: "Storage", starter: "1 GB", pro: "100 GB", enterprise: "Unlimited" },
      { feature: "Team Members", starter: "1", pro: "10", enterprise: "Unlimited" },
      { feature: "API Access", starter: "check", pro: "check", enterprise: "check" },
      { feature: "Custom Domains", starter: "x", pro: "check", enterprise: "check" },
      { feature: "Analytics", starter: "Basic", pro: "Advanced", enterprise: "Advanced" },
      { feature: "SSO / SAML", starter: "x", pro: "x", enterprise: "check" },
      { feature: "Priority Support", starter: "x", pro: "check", enterprise: "check" },
      { feature: "Dedicated Account Manager", starter: "x", pro: "x", enterprise: "check" },
    ]
    const rowIds = rows.map(() => ({
      row: uid(), feat: uid(), s: uid(), p: uid(), e: uid(),
    }))

    // Button row
    const btnRow = uid(), btn1 = uid(), btn2 = uid(), btn3 = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Pricing Comparison Table"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, tableCol, btnRow], {
        display: "flex", flexDirection: "column", maxWidth: "960px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Compare plans", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "A detailed look at what each plan includes.", animation: "slide-up", animationDelay: "100ms" }),

      [tableCol]: mkNode(tableCol, "flex", cId, [headerRow, ...rowIds.map((r) => r.row)], {
        display: "flex", flexDirection: "column", width: "100%",
        borderRadius: "12px", borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        overflow: "hidden",
      }, { animation: "slide-up", animationDelay: "200ms" }),

      // Header
      [headerRow]: mkNode(headerRow, "grid", tableCol, [hFeature, hStarter, hPro, hEnterprise], {
        display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", width: "100%",
        backgroundColor: N.bgAlt,
        paddingTop: "16px", paddingBottom: "16px", paddingLeft: "24px", paddingRight: "24px",
        gap: "16px",
      }),

      [hFeature]: mkNode(hFeature, "text", headerRow, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT, color: N.textMuted,
        textTransform: "uppercase", letterSpacing: "0.05em",
      }, { text: "Feature" }),

      [hStarter]: mkNode(hStarter, "text", headerRow, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT, color: N.textMuted,
        textTransform: "uppercase", letterSpacing: "0.05em", textAlign: "center",
      }, { text: "Starter" }),

      [hPro]: mkNode(hPro, "text", headerRow, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT, color: N.textMuted,
        textTransform: "uppercase", letterSpacing: "0.05em", textAlign: "center",
      }, { text: "Pro" }),

      [hEnterprise]: mkNode(hEnterprise, "text", headerRow, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT, color: N.textMuted,
        textTransform: "uppercase", letterSpacing: "0.05em", textAlign: "center",
      }, { text: "Enterprise" }),

      // Buttons
      [btnRow]: mkNode(btnRow, "grid", cId, [uid(), btn1, btn2, btn3], {
        display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", width: "100%",
        gap: "16px", paddingLeft: "24px", paddingRight: "24px",
      }, { animation: "slide-up", animationDelay: "300ms" }),

      [btn1]: mkNode(btn1, "button", btnRow, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: "transparent", color: N.text, borderRadius: "8px",
        borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
      }, { text: "Get Started", variant: "outline", size: "sm" }),

      [btn2]: mkNode(btn2, "button", btnRow, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "8px",
      }, { text: "Start Trial", variant: "primary", size: "sm" }),

      [btn3]: mkNode(btn3, "button", btnRow, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: "transparent", color: N.text, borderRadius: "8px",
        borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
      }, { text: "Contact Sales", variant: "outline", size: "sm" }),
    }

    // Empty spacer cell for button row first column
    const spacerCell = btnRow // reuse existing; actually need a new one
    const spacerCellId = nodes[btnRow].children[0]
    nodes[spacerCellId] = mkNode(spacerCellId, "flex", btnRow, [], {
      display: "flex",
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[headerRow].responsiveStyles = {
      mobile: { gridTemplateColumns: "2fr 1fr 1fr 1fr", fontSize: "11px" },
    }

    rows.forEach((r, i) => {
      const rIds = rowIds[i]
      nodes[rIds.row] = mkNode(rIds.row, "grid", tableCol, [rIds.feat, rIds.s, rIds.p, rIds.e], {
        display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", width: "100%",
        paddingTop: "14px", paddingBottom: "14px", paddingLeft: "24px", paddingRight: "24px",
        gap: "16px", borderTopWidth: "1px", borderTopStyle: "solid", borderTopColor: N.borderLight,
      })

      nodes[rIds.feat] = mkNode(rIds.feat, "text", rIds.row, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT, color: N.text,
      }, { text: r.feature })

      const vals = [
        { id: rIds.s, val: r.starter },
        { id: rIds.p, val: r.pro },
        { id: rIds.e, val: r.enterprise },
      ]

      vals.forEach(({ id, val }) => {
        if (val === "check") {
          nodes[id] = mkNode(id, "icon", rIds.row, [], {
            color: N.primary, justifySelf: "center",
          }, { iconName: "check", iconSize: 16 })
        } else if (val === "x") {
          nodes[id] = mkNode(id, "icon", rIds.row, [], {
            color: N.textMuted, opacity: 0.3, justifySelf: "center",
          }, { iconName: "minus", iconSize: 16 })
        } else {
          nodes[id] = mkNode(id, "text", rIds.row, [], {
            fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
            textAlign: "center",
          }, { text: val })
        }
      })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. Pricing Toggle — Monthly/Yearly toggle with two plans
// ============================================================

const pricingToggle: ComponentDefinition = {
  id: "comp-pricing-toggle",
  name: "Pricing Toggle",
  category: "pricing",
  description: "Two-plan pricing with a monthly/yearly toggle and savings badge",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid()
    const toggleRow = uid(), monthlyBtn = uid(), yearlyBtn = uid(), saveBadge = uid()
    const gridId = uid()

    const plans = [
      {
        name: "Standard", price: "$19", period: "/month",
        features: ["10 projects", "50 GB storage", "Email support", "Standard analytics", "5 team members"],
        cta: "Get Standard",
      },
      {
        name: "Premium", price: "$49", period: "/month",
        features: ["Unlimited projects", "500 GB storage", "Priority support", "Advanced analytics", "Unlimited members", "Custom integrations"],
        cta: "Get Premium",
      },
    ]

    const cardIds = plans.map(() => ({
      wrap: uid(), nameId: uid(), priceRow: uid(), priceId: uid(), periodId: uid(),
      divId: uid(), featCol: uid(), btnId: uid(),
      feats: [] as { row: string; icon: string; text: string }[],
    }))
    plans.forEach((plan, i) => {
      cardIds[i].feats = plan.features.map(() => ({ row: uid(), icon: uid(), text: uid() }))
    })

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Pricing Toggle"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, toggleRow, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "880px", width: "100%",
        gap: "40px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Pick your plan", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "480px",
      }, { text: "Start with a free trial. No credit card needed.", animation: "slide-up", animationDelay: "100ms" }),

      // Toggle
      [toggleRow]: mkNode(toggleRow, "flex", cId, [monthlyBtn, yearlyBtn, saveBadge], {
        display: "flex", flexDirection: "row", gap: "4px", alignItems: "center",
        paddingTop: "4px", paddingBottom: "4px", paddingLeft: "4px", paddingRight: "4px",
        borderRadius: "10px", backgroundColor: N.bg, borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
      }, { animation: "slide-up", animationDelay: "200ms" }),

      [monthlyBtn]: mkNode(monthlyBtn, "button", toggleRow, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "8px",
      }, { text: "Monthly", variant: "primary", size: "sm" }),

      [yearlyBtn]: mkNode(yearlyBtn, "button", toggleRow, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: "transparent", color: N.textMuted, borderRadius: "8px",
      }, { text: "Yearly", variant: "ghost", size: "sm" }),

      [saveBadge]: mkNode(saveBadge, "text", toggleRow, [], {
        fontSize: "12px", fontWeight: "600", fontFamily: FONT, color: N.primary,
        paddingLeft: "8px",
      }, { text: "Save 20%" }),

      // Plans grid
      [gridId]: mkNode(gridId, "grid", cId, cardIds.map((c) => c.wrap), {
        display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", width: "100%",
        alignItems: "stretch",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_2COL

    plans.forEach((plan, i) => {
      const c = cardIds[i]
      nodes[c.wrap] = mkNode(c.wrap, "flex", gridId, [c.nameId, c.priceRow, c.divId, c.featCol, c.btnId], {
        display: "flex", flexDirection: "column", gap: "20px",
        paddingTop: "32px", paddingBottom: "32px", paddingLeft: "28px", paddingRight: "28px",
        borderRadius: "16px", backgroundColor: N.bg,
        boxShadow: N.cardShadow,
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100 + 200}ms` })

      nodes[c.nameId] = mkNode(c.nameId, "heading", c.wrap, [], {
        fontSize: "20px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: plan.name, level: "h3" })

      nodes[c.priceRow] = mkNode(c.priceRow, "flex", c.wrap, [c.priceId, c.periodId], {
        display: "flex", flexDirection: "row", alignItems: "baseline", gap: "4px",
      })

      nodes[c.priceId] = mkNode(c.priceId, "heading", c.priceRow, [], {
        fontSize: "44px", fontWeight: "800", fontFamily: FONT_HEADING, color: N.text,
        lineHeight: "1",
      }, { text: plan.price, level: "h3" })
      nodes[c.priceId].responsiveStyles = {
        mobile: { fontSize: "36px" },
      }

      nodes[c.periodId] = mkNode(c.periodId, "text", c.priceRow, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
      }, { text: plan.period })

      nodes[c.divId] = mkNode(c.divId, "divider", c.wrap, [], {
        width: "100%",
      }, { dividerStyle: "solid" })

      nodes[c.featCol] = mkNode(c.featCol, "flex", c.wrap, c.feats.map((f) => f.row), {
        display: "flex", flexDirection: "column", gap: "12px",
      })

      plan.features.forEach((feat, j) => {
        const f = c.feats[j]
        nodes[f.row] = mkNode(f.row, "flex", c.featCol, [f.icon, f.text], {
          display: "flex", flexDirection: "row", gap: "10px", alignItems: "center",
        })
        nodes[f.icon] = mkNode(f.icon, "icon", f.row, [], {
          color: N.primary, flexShrink: 0,
        }, { iconName: "check", iconSize: 16 })
        nodes[f.text] = mkNode(f.text, "text", f.row, [], {
          fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.text,
        }, { text: feat })
      })

      nodes[c.btnId] = mkNode(c.btnId, "button", c.wrap, [], {
        fontSize: "15px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: i === 1 ? N.text : "transparent",
        color: i === 1 ? N.textLight : N.text,
        borderRadius: "8px", marginTop: "auto", width: "100%",
        borderWidth: i === 1 ? "0" : "1px",
        borderStyle: i === 1 ? "none" : "solid",
        borderColor: i === 1 ? undefined : N.border,
      }, { text: plan.cta, variant: i === 1 ? "primary" : "outline", size: "md" })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 4. Pricing Single Highlight — Single featured plan card
// ============================================================

const pricingSingleHighlight: ComponentDefinition = {
  id: "comp-pricing-single-highlight",
  name: "Pricing Single Highlight",
  category: "pricing",
  description: "Single highlighted pricing card centered on a dark background",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid()
    const cardId = uid(), planName = uid(), priceRow = uid(), priceId = uid(), periodId = uid()
    const descId = uid(), divId = uid(), featCol = uid(), btnId = uid(), noteId = uid()

    const features = [
      "Unlimited projects and workspaces",
      "500 GB cloud storage",
      "Priority email and chat support",
      "Advanced analytics and reporting",
      "Custom integrations via API",
      "Team management with roles",
    ]
    const featIds = features.map(() => ({ row: uid(), icon: uid(), text: uid() }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Pricing Single Highlight"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, cardId], {
        display: "flex", flexDirection: "column", maxWidth: "520px", width: "100%",
        gap: "40px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.textLight,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "One plan, everything included", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)",
        textAlign: "center", maxWidth: "440px",
      }, { text: "No hidden fees, no feature gates. Get the full platform from day one.", animation: "slide-up", animationDelay: "100ms" }),

      [cardId]: mkNode(cardId, "flex", cId, [planName, priceRow, descId, divId, featCol, btnId, noteId], {
        display: "flex", flexDirection: "column", gap: "24px",
        paddingTop: "40px", paddingBottom: "40px", paddingLeft: "36px", paddingRight: "36px",
        borderRadius: "20px", backgroundColor: N.bg, width: "100%",
        boxShadow: N.cardShadowLg,
      }, { animation: "slide-up", animationDelay: "200ms" }),

      [planName]: mkNode(planName, "heading", cardId, [], {
        fontSize: "18px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.primary,
      }, { text: "Pro Plan", level: "h3" }),

      [priceRow]: mkNode(priceRow, "flex", cardId, [priceId, periodId], {
        display: "flex", flexDirection: "row", alignItems: "baseline", gap: "4px",
      }),

      [priceId]: mkNode(priceId, "heading", priceRow, [], {
        fontSize: "56px", fontWeight: "800", fontFamily: FONT_HEADING, color: N.text,
        lineHeight: "1",
      }, { text: "$39", level: "h3" }),

      [periodId]: mkNode(periodId, "text", priceRow, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
      }, { text: "/month" }),

      [descId]: mkNode(descId, "text", cardId, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.5",
      }, { text: "Billed annually. 14-day free trial included." }),

      [divId]: mkNode(divId, "divider", cardId, [], {
        width: "100%",
      }, { dividerStyle: "solid" }),

      [featCol]: mkNode(featCol, "flex", cardId, featIds.map((f) => f.row), {
        display: "flex", flexDirection: "column", gap: "14px",
      }),

      [btnId]: mkNode(btnId, "button", cardId, [], {
        fontSize: "15px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "8px",
        width: "100%",
      }, { text: "Start Free Trial", variant: "primary", size: "lg" }),

      [noteId]: mkNode(noteId, "text", cardId, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center",
      }, { text: "No credit card required. Cancel anytime." }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "30px" },
      mobile: { fontSize: "26px" },
    }
    nodes[priceId].responsiveStyles = {
      mobile: { fontSize: "44px" },
    }
    nodes[cardId].responsiveStyles = {
      mobile: { paddingLeft: "24px", paddingRight: "24px", paddingTop: "32px", paddingBottom: "32px" },
    }

    features.forEach((feat, i) => {
      const f = featIds[i]
      nodes[f.row] = mkNode(f.row, "flex", featCol, [f.icon, f.text], {
        display: "flex", flexDirection: "row", gap: "10px", alignItems: "center",
      })
      nodes[f.icon] = mkNode(f.icon, "icon", f.row, [], {
        color: N.primary, flexShrink: 0,
      }, { iconName: "check", iconSize: 16 })
      nodes[f.text] = mkNode(f.text, "text", f.row, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.text,
      }, { text: feat })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Registry
// ============================================================

export const pricingComponents: ComponentDefinition[] = [
  pricingThreeTier,
  pricingComparisonTable,
  pricingToggle,
  pricingSingleHighlight,
]
