// ============================================================
// Feature Components
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, collect, SECTION_RESPONSIVE, HEADING_RESPONSIVE, GRID_RESPONSIVE_3COL, GRID_RESPONSIVE_2COL } from "./_helpers"
import { getPlaceholder } from "@/lib/placeholder-images"

// ============================================================
// 1. Feature Grid — 3-column grid with icon, title, description
// ============================================================

const featureGrid: ComponentDefinition = {
  id: "comp-feature-grid",
  name: "Feature Grid",
  category: "features",
  description: "3-column grid of feature cards with icons, titles, and descriptions",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), gridId = uid()

    const features = [
      { icon: "zap", title: "Lightning Fast", desc: "Optimized for speed with sub-second response times across all operations." },
      { icon: "shield", title: "Enterprise Security", desc: "Bank-grade encryption and SOC 2 compliance to keep your data safe." },
      { icon: "bar-chart", title: "Advanced Analytics", desc: "Real-time dashboards and custom reports to track every metric that matters." },
      { icon: "users", title: "Team Collaboration", desc: "Built-in tools for seamless teamwork with real-time syncing and comments." },
      { icon: "globe", title: "Global CDN", desc: "Content delivered from 200+ edge locations for blazing performance worldwide." },
      { icon: "settings", title: "Fully Customizable", desc: "Tailor every aspect of the platform to match your unique workflow and brand." },
    ]
    const cardIds = features.map(() => ({ wrap: uid(), icon: uid(), title: uid(), desc: uid() }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Feature Grid"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Everything you need to scale", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "Powerful features designed to help your team move faster and build better products.", animation: "slide-up", animationDelay: "100ms" }),

      [gridId]: mkNode(gridId, "grid", cId, cardIds.map((c) => c.wrap), {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "32px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_3COL

    features.forEach((f, i) => {
      const c = cardIds[i]
      nodes[c.wrap] = mkNode(c.wrap, "flex", gridId, [c.icon, c.title, c.desc], {
        display: "flex", flexDirection: "column", gap: "16px",
        paddingTop: "28px", paddingBottom: "28px", paddingLeft: "28px", paddingRight: "28px",
        borderRadius: "12px", borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        backgroundColor: N.bg,
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })

      nodes[c.icon] = mkNode(c.icon, "icon", c.wrap, [], {
        color: N.primary,
      }, { iconName: f.icon, iconSize: 28 })

      nodes[c.title] = mkNode(c.title, "heading", c.wrap, [], {
        fontSize: "18px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: f.title, level: "h3" })

      nodes[c.desc] = mkNode(c.desc, "text", c.wrap, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.6",
      }, { text: f.desc })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. Feature Alternating — Alternating image/text rows
// ============================================================

const featureAlternating: ComponentDefinition = {
  id: "comp-feature-alternating",
  name: "Feature Alternating",
  category: "features",
  description: "Alternating left-right layout with image and text for each feature",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid()

    const features = [
      { title: "Intuitive Dashboard", desc: "Get a bird's-eye view of your entire operation. Monitor KPIs, track progress, and spot trends with beautifully crafted visualizations.", img: "Dashboard preview" },
      { title: "Automated Workflows", desc: "Eliminate repetitive tasks with powerful automation rules. Set triggers, define actions, and let the platform handle the rest.", img: "Workflow automation preview" },
      { title: "Real-Time Collaboration", desc: "Work together seamlessly with live editing, threaded comments, and instant notifications. No more version conflicts.", img: "Collaboration preview" },
    ]
    const rowIds = features.map(() => ({ row: uid(), textCol: uid(), title: uid(), desc: uid(), img: uid() }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Feature Alternating"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, ...rowIds.map((r) => r.row)], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "64px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Built for the way you work", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "Every feature is designed to save you time and help your team deliver more.", animation: "slide-up", animationDelay: "100ms" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    features.forEach((f, i) => {
      const r = rowIds[i]
      const isReversed = i % 2 === 1
      const children = isReversed ? [r.img, r.textCol] : [r.textCol, r.img]

      nodes[r.row] = mkNode(r.row, "flex", cId, children, {
        display: "flex", flexDirection: "row", gap: "48px", alignItems: "center", width: "100%",
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })
      nodes[r.row].responsiveStyles = {
        mobile: { flexDirection: "column", gap: "32px" },
      }

      nodes[r.textCol] = mkNode(r.textCol, "flex", r.row, [r.title, r.desc], {
        display: "flex", flexDirection: "column", gap: "16px", flexBasis: "50%", flexShrink: 0,
      })
      nodes[r.textCol].responsiveStyles = {
        mobile: { flexBasis: "auto", width: "100%", flexShrink: 1 },
      }

      nodes[r.title] = mkNode(r.title, "heading", r.textCol, [], {
        fontSize: "28px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        lineHeight: "1.3",
      }, { text: f.title, level: "h3" })
      nodes[r.title].responsiveStyles = HEADING_RESPONSIVE.h3

      nodes[r.desc] = mkNode(r.desc, "text", r.textCol, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.7",
      }, { text: f.desc })

      nodes[r.img] = mkNode(r.img, "image", r.row, [], {
        width: "100%", flexBasis: "50%", borderRadius: "12px", aspectRatio: "4/3",
        backgroundColor: N.bgAlt,
      }, { src: getPlaceholder("feature", i), alt: f.img, objectFit: "cover" })
      nodes[r.img].responsiveStyles = {
        mobile: { flexBasis: "auto", order: "-1" },
      }
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. Feature Icon Boxes — Compact icon + text boxes on muted bg
// ============================================================

const featureIconBoxes: ComponentDefinition = {
  id: "comp-feature-icon-boxes",
  name: "Feature Icon Boxes",
  category: "features",
  description: "Compact feature boxes with colored icon backgrounds on a muted section",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), gridId = uid()

    const features = [
      { icon: "layers", title: "Modular Architecture", desc: "Compose your stack from independent, reusable modules." },
      { icon: "lock", title: "Role-Based Access", desc: "Granular permissions to control who sees and does what." },
      { icon: "refresh-cw", title: "Auto Syncing", desc: "Changes propagate instantly across all connected devices." },
      { icon: "cpu", title: "Edge Computing", desc: "Process data closer to users for minimal latency." },
    ]
    const cardIds = features.map(() => ({ wrap: uid(), iconWrap: uid(), icon: uid(), title: uid(), desc: uid() }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Feature Icon Boxes"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Powerful under the hood", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "Technical capabilities that set us apart from the competition.", animation: "slide-up", animationDelay: "100ms" }),

      [gridId]: mkNode(gridId, "grid", cId, cardIds.map((c) => c.wrap), {
        display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "24px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_2COL

    features.forEach((f, i) => {
      const c = cardIds[i]
      nodes[c.wrap] = mkNode(c.wrap, "flex", gridId, [c.iconWrap, c.title, c.desc], {
        display: "flex", flexDirection: "column", gap: "16px",
        paddingTop: "32px", paddingBottom: "32px", paddingLeft: "32px", paddingRight: "32px",
        borderRadius: "12px", backgroundColor: N.bg, boxShadow: N.cardShadow,
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })

      nodes[c.iconWrap] = mkNode(c.iconWrap, "flex", c.wrap, [c.icon], {
        display: "flex", alignItems: "center", justifyContent: "center",
        width: "48px", height: "48px", borderRadius: "10px",
        backgroundColor: N.bgAlt,
      })

      nodes[c.icon] = mkNode(c.icon, "icon", c.iconWrap, [], {
        color: N.primary,
      }, { iconName: f.icon, iconSize: 22 })

      nodes[c.title] = mkNode(c.title, "heading", c.wrap, [], {
        fontSize: "18px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: f.title, level: "h3" })

      nodes[c.desc] = mkNode(c.desc, "text", c.wrap, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.6",
      }, { text: f.desc })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 4. Feature Bento Grid — Asymmetric bento-style grid
// ============================================================

const featureBentoGrid: ComponentDefinition = {
  id: "comp-feature-bento-grid",
  name: "Feature Bento Grid",
  category: "features",
  description: "Asymmetric bento-style grid with mixed card sizes for visual hierarchy",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), gridId = uid()

    // Large card (spans 2 cols)
    const lgWrap = uid(), lgIcon = uid(), lgTitle = uid(), lgDesc = uid(), lgImg = uid()
    // Two small cards
    const sm1Wrap = uid(), sm1Icon = uid(), sm1Title = uid(), sm1Desc = uid()
    const sm2Wrap = uid(), sm2Icon = uid(), sm2Title = uid(), sm2Desc = uid()
    // Bottom wide card (spans 2 cols)
    const btmWrap = uid(), btmIcon = uid(), btmTitle = uid(), btmDesc = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Feature Bento Grid"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "A better way to build", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "Explore the capabilities that make our platform the choice of leading teams.", animation: "slide-up", animationDelay: "100ms" }),

      [gridId]: mkNode(gridId, "grid", cId, [lgWrap, sm1Wrap, sm2Wrap, btmWrap], {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "24px", width: "100%",
      }),

      // Large card — spans 2 cols
      [lgWrap]: mkNode(lgWrap, "flex", gridId, [lgIcon, lgTitle, lgDesc, lgImg], {
        display: "flex", flexDirection: "column", gap: "16px",
        paddingTop: "32px", paddingBottom: "0", paddingLeft: "32px", paddingRight: "32px",
        borderRadius: "16px", backgroundColor: N.bgAlt, gridColumn: "span 2",
        overflow: "hidden",
      }, { animation: "slide-up", animationDelay: "200ms" }),

      [lgIcon]: mkNode(lgIcon, "icon", lgWrap, [], {
        color: N.primary,
      }, { iconName: "layout", iconSize: 28 }),

      [lgTitle]: mkNode(lgTitle, "heading", lgWrap, [], {
        fontSize: "22px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
      }, { text: "Visual Page Builder", level: "h3" }),

      [lgDesc]: mkNode(lgDesc, "text", lgWrap, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.6",
      }, { text: "Drag and drop components to create stunning pages without writing a single line of code." }),

      [lgImg]: mkNode(lgImg, "image", lgWrap, [], {
        width: "100%", aspectRatio: "16/9", borderRadius: "8px 8px 0 0",
        marginTop: "8px",
      }, { src: getPlaceholder("product", 0), alt: "Visual builder preview", objectFit: "cover" }),

      // Small card 1
      [sm1Wrap]: mkNode(sm1Wrap, "flex", gridId, [sm1Icon, sm1Title, sm1Desc], {
        display: "flex", flexDirection: "column", gap: "16px",
        paddingTop: "32px", paddingBottom: "32px", paddingLeft: "28px", paddingRight: "28px",
        borderRadius: "16px", backgroundColor: N.bgAlt,
      }, { animation: "slide-up", animationDelay: "300ms" }),

      [sm1Icon]: mkNode(sm1Icon, "icon", sm1Wrap, [], {
        color: N.primary,
      }, { iconName: "git-branch", iconSize: 28 }),

      [sm1Title]: mkNode(sm1Title, "heading", sm1Wrap, [], {
        fontSize: "18px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: "Version Control", level: "h3" }),

      [sm1Desc]: mkNode(sm1Desc, "text", sm1Wrap, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.6",
      }, { text: "Track every change with full revision history and one-click rollback." }),

      // Small card 2
      [sm2Wrap]: mkNode(sm2Wrap, "flex", gridId, [sm2Icon, sm2Title, sm2Desc], {
        display: "flex", flexDirection: "column", gap: "16px",
        paddingTop: "32px", paddingBottom: "32px", paddingLeft: "28px", paddingRight: "28px",
        borderRadius: "16px", backgroundColor: N.bgAlt,
      }, { animation: "slide-up", animationDelay: "400ms" }),

      [sm2Icon]: mkNode(sm2Icon, "icon", sm2Wrap, [], {
        color: N.primary,
      }, { iconName: "send", iconSize: 28 }),

      [sm2Title]: mkNode(sm2Title, "heading", sm2Wrap, [], {
        fontSize: "18px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: "One-Click Deploy", level: "h3" }),

      [sm2Desc]: mkNode(sm2Desc, "text", sm2Wrap, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.6",
      }, { text: "Push changes live in seconds with zero-downtime deployments." }),

      // Bottom wide card — spans 2 cols
      [btmWrap]: mkNode(btmWrap, "flex", gridId, [btmIcon, btmTitle, btmDesc], {
        display: "flex", flexDirection: "column", gap: "16px",
        paddingTop: "32px", paddingBottom: "32px", paddingLeft: "32px", paddingRight: "32px",
        borderRadius: "16px", backgroundColor: N.bgAlt, gridColumn: "span 2",
      }, { animation: "slide-up", animationDelay: "500ms" }),

      [btmIcon]: mkNode(btmIcon, "icon", btmWrap, [], {
        color: N.primary,
      }, { iconName: "database", iconSize: 28 }),

      [btmTitle]: mkNode(btmTitle, "heading", btmWrap, [], {
        fontSize: "22px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
      }, { text: "Integrated Data Layer", level: "h3" }),

      [btmDesc]: mkNode(btmDesc, "text", btmWrap, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.6", maxWidth: "520px",
      }, { text: "Connect to any database or API. Built-in caching, validation, and real-time subscriptions out of the box." }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "1fr 1fr" },
      mobile: { gridTemplateColumns: "1fr" },
    }
    nodes[lgWrap].responsiveStyles = {
      mobile: { gridColumn: "span 1" },
    }
    nodes[btmWrap].responsiveStyles = {
      mobile: { gridColumn: "span 1" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 5. Feature Comparison — Two-column before/after comparison
// ============================================================

const featureComparison: ComponentDefinition = {
  id: "comp-feature-comparison",
  name: "Feature Comparison",
  category: "features",
  description: "Side-by-side comparison of before and after, with icon lists",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), gridId = uid()

    const beforeCol = uid(), beforeHead = uid()
    const afterCol = uid(), afterHead = uid()

    const beforeItems = [
      "Manual data entry and spreadsheets",
      "Scattered communication across tools",
      "Slow deployment cycles taking days",
      "No visibility into team progress",
    ]
    const afterItems = [
      "Automated pipelines and smart forms",
      "Centralized workspace for all communication",
      "One-click deployments in under a minute",
      "Real-time dashboards and status tracking",
    ]

    const beforeItemIds = beforeItems.map(() => ({ row: uid(), icon: uid(), text: uid() }))
    const afterItemIds = afterItems.map(() => ({ row: uid(), icon: uid(), text: uid() }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Feature Comparison"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1080px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "The old way vs. the new way", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "See how our platform replaces outdated processes with modern solutions.", animation: "slide-up", animationDelay: "100ms" }),

      [gridId]: mkNode(gridId, "grid", cId, [beforeCol, afterCol], {
        display: "grid", gridTemplateColumns: "1fr 1fr", gap: "32px", width: "100%",
      }),

      // Before column
      [beforeCol]: mkNode(beforeCol, "flex", gridId, [beforeHead, ...beforeItemIds.map((b) => b.row)], {
        display: "flex", flexDirection: "column", gap: "20px",
        paddingTop: "32px", paddingBottom: "32px", paddingLeft: "32px", paddingRight: "32px",
        borderRadius: "16px", backgroundColor: N.bgAlt,
      }, { animation: "slide-up", animationDelay: "200ms" }),

      [beforeHead]: mkNode(beforeHead, "heading", beforeCol, [], {
        fontSize: "20px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.textMuted,
        marginBottom: "4px",
      }, { text: "Before", level: "h3" }),

      // After column
      [afterCol]: mkNode(afterCol, "flex", gridId, [afterHead, ...afterItemIds.map((a) => a.row)], {
        display: "flex", flexDirection: "column", gap: "20px",
        paddingTop: "32px", paddingBottom: "32px", paddingLeft: "32px", paddingRight: "32px",
        borderRadius: "16px", backgroundColor: N.bgDark,
      }, { animation: "slide-up", animationDelay: "300ms" }),

      [afterHead]: mkNode(afterHead, "heading", afterCol, [], {
        fontSize: "20px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.textLight,
        marginBottom: "4px",
      }, { text: "After", level: "h3" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_2COL

    beforeItems.forEach((item, i) => {
      const b = beforeItemIds[i]
      nodes[b.row] = mkNode(b.row, "flex", beforeCol, [b.icon, b.text], {
        display: "flex", flexDirection: "row", gap: "12px", alignItems: "flex-start",
      })
      nodes[b.icon] = mkNode(b.icon, "icon", b.row, [], {
        color: N.textMuted, flexShrink: 0, marginTop: "2px",
      }, { iconName: "x", iconSize: 18 })
      nodes[b.text] = mkNode(b.text, "text", b.row, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.5",
      }, { text: item })
    })

    afterItems.forEach((item, i) => {
      const a = afterItemIds[i]
      nodes[a.row] = mkNode(a.row, "flex", afterCol, [a.icon, a.text], {
        display: "flex", flexDirection: "row", gap: "12px", alignItems: "flex-start",
      })
      nodes[a.icon] = mkNode(a.icon, "icon", a.row, [], {
        color: N.textLight, flexShrink: 0, marginTop: "2px",
      }, { iconName: "check", iconSize: 18 })
      nodes[a.text] = mkNode(a.text, "text", a.row, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textLight,
        lineHeight: "1.5",
      }, { text: item })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 6. Feature Numbered Steps — Vertical numbered steps
// ============================================================

const featureNumberedSteps: ComponentDefinition = {
  id: "comp-feature-numbered-steps",
  name: "Feature Numbered Steps",
  category: "features",
  description: "Vertical numbered steps showing a process or workflow",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), stepsCol = uid()

    const steps = [
      { num: "01", title: "Create Your Account", desc: "Sign up in under 60 seconds with just your email. No credit card required." },
      { num: "02", title: "Connect Your Tools", desc: "Integrate with Slack, GitHub, Jira, and 50+ other tools your team already uses." },
      { num: "03", title: "Configure Your Workspace", desc: "Set up projects, invite team members, and customize workflows to fit your process." },
      { num: "04", title: "Launch and Scale", desc: "Go live with confidence. Our infrastructure scales automatically as your team grows." },
    ]
    const stepIds = steps.map(() => ({ row: uid(), numId: uid(), textCol: uid(), title: uid(), desc: uid() }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Feature Numbered Steps"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, stepsCol], {
        display: "flex", flexDirection: "column", maxWidth: "720px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Get started in four simple steps", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "520px",
      }, { text: "From sign-up to launch, we have made every step effortless.", animation: "slide-up", animationDelay: "100ms" }),

      [stepsCol]: mkNode(stepsCol, "flex", cId, stepIds.map((s) => s.row), {
        display: "flex", flexDirection: "column", gap: "40px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    steps.forEach((step, i) => {
      const s = stepIds[i]
      nodes[s.row] = mkNode(s.row, "flex", stepsCol, [s.numId, s.textCol], {
        display: "flex", flexDirection: "row", gap: "24px", alignItems: "flex-start",
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })

      nodes[s.numId] = mkNode(s.numId, "heading", s.row, [], {
        fontSize: "48px", fontWeight: "800", fontFamily: FONT_HEADING,
        color: N.borderLight, lineHeight: "1", flexShrink: 0,
        minWidth: "60px",
      }, { text: step.num, level: "h3" })
      nodes[s.numId].responsiveStyles = {
        mobile: { fontSize: "36px", minWidth: "48px" },
      }

      nodes[s.textCol] = mkNode(s.textCol, "flex", s.row, [s.title, s.desc], {
        display: "flex", flexDirection: "column", gap: "8px", paddingTop: "4px",
      })

      nodes[s.title] = mkNode(s.title, "heading", s.textCol, [], {
        fontSize: "20px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: step.title, level: "h3" })

      nodes[s.desc] = mkNode(s.desc, "text", s.textCol, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.6",
      }, { text: step.desc })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 7. Feature Cards — Horizontal cards with icon, text, and link
// ============================================================

const featureCards: ComponentDefinition = {
  id: "comp-feature-cards",
  name: "Feature Cards",
  category: "features",
  description: "Large feature cards with icons, descriptions, and learn-more links",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), gridId = uid()

    const features = [
      { icon: "code", title: "Developer API", desc: "A comprehensive REST and GraphQL API with SDKs for Python, Node, Go, and Ruby. Build custom integrations in minutes." },
      { icon: "shield", title: "Access Management", desc: "Fine-grained role-based permissions, SSO support, and audit logging to keep your organization secure and compliant." },
      { icon: "activity", title: "Performance Monitoring", desc: "Track uptime, response times, and error rates in real time. Get alerted before issues impact your users." },
    ]
    const cardIds = features.map(() => ({
      wrap: uid(), topRow: uid(), icon: uid(), title: uid(), desc: uid(), link: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Feature Cards"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Platform capabilities", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "Enterprise-grade tools for teams of every size.", animation: "slide-up", animationDelay: "100ms" }),

      [gridId]: mkNode(gridId, "grid", cId, cardIds.map((c) => c.wrap), {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "24px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_3COL

    features.forEach((f, i) => {
      const c = cardIds[i]
      nodes[c.wrap] = mkNode(c.wrap, "flex", gridId, [c.icon, c.title, c.desc, c.link], {
        display: "flex", flexDirection: "column", gap: "16px",
        paddingTop: "32px", paddingBottom: "32px", paddingLeft: "28px", paddingRight: "28px",
        borderRadius: "12px", borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        backgroundColor: N.bg, boxShadow: N.cardShadow,
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })

      nodes[c.icon] = mkNode(c.icon, "icon", c.wrap, [], {
        color: N.primary,
      }, { iconName: f.icon, iconSize: 28 })

      nodes[c.title] = mkNode(c.title, "heading", c.wrap, [], {
        fontSize: "20px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: f.title, level: "h3" })

      nodes[c.desc] = mkNode(c.desc, "text", c.wrap, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.7",
      }, { text: f.desc })

      nodes[c.link] = mkNode(c.link, "text", c.wrap, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT, color: N.primary,
        marginTop: "auto",
      }, { text: "Learn more \u2192" })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 8. Feature Tabs — Tabbed feature showcase with image
// ============================================================

const featureTabs: ComponentDefinition = {
  id: "comp-feature-tabs",
  name: "Feature Tabs",
  category: "features",
  description: "Tabbed interface showcasing features with image preview area",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid()
    const tabsRow = uid(), contentRow = uid()
    const tab1 = uid(), tab2 = uid(), tab3 = uid()
    const leftCol = uid(), featureTitle = uid(), featureDesc = uid(), featureBtn = uid()
    const imgId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Feature Tabs"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, tabsRow, contentRow], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "40px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Explore our features", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "Click through each tab to discover what makes our platform unique.", animation: "slide-up", animationDelay: "100ms" }),

      // Tab buttons row
      [tabsRow]: mkNode(tabsRow, "flex", cId, [tab1, tab2, tab3], {
        display: "flex", flexDirection: "row", gap: "8px", alignItems: "center",
        justifyContent: "center",
        paddingTop: "4px", paddingBottom: "4px", paddingLeft: "4px", paddingRight: "4px",
        borderRadius: "10px", backgroundColor: N.bgAlt,
      }, { animation: "slide-up", animationDelay: "200ms" }),

      [tab1]: mkNode(tab1, "button", tabsRow, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.bg, color: N.text, borderRadius: "8px",
        boxShadow: N.cardShadow,
      }, { text: "Analytics", variant: "secondary", size: "md" }),

      [tab2]: mkNode(tab2, "button", tabsRow, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: "transparent", color: N.textMuted, borderRadius: "8px",
      }, { text: "Automation", variant: "ghost", size: "md" }),

      [tab3]: mkNode(tab3, "button", tabsRow, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: "transparent", color: N.textMuted, borderRadius: "8px",
      }, { text: "Integrations", variant: "ghost", size: "md" }),

      // Content row
      [contentRow]: mkNode(contentRow, "flex", cId, [leftCol, imgId], {
        display: "flex", flexDirection: "row", gap: "48px", alignItems: "center", width: "100%",
      }, { animation: "slide-up", animationDelay: "300ms" }),

      [leftCol]: mkNode(leftCol, "flex", contentRow, [featureTitle, featureDesc, featureBtn], {
        display: "flex", flexDirection: "column", gap: "20px", flexBasis: "40%", flexShrink: 0,
      }),

      [featureTitle]: mkNode(featureTitle, "heading", leftCol, [], {
        fontSize: "28px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        lineHeight: "1.3",
      }, { text: "Analytics that drive decisions", level: "h3" }),

      [featureDesc]: mkNode(featureDesc, "text", leftCol, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.7",
      }, { text: "Track user behavior, measure conversion funnels, and generate custom reports. Our analytics suite gives you the insights you need to make data-driven decisions with confidence." }),

      [featureBtn]: mkNode(featureBtn, "button", leftCol, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "8px",
        width: "fit-content",
      }, { text: "Try It Free", variant: "primary", size: "md" }),

      [imgId]: mkNode(imgId, "image", contentRow, [], {
        width: "100%", flexBasis: "60%", borderRadius: "12px", aspectRatio: "16/10",
        backgroundColor: N.bgAlt,
      }, { src: getPlaceholder("product", 1), alt: "Analytics dashboard preview", objectFit: "cover" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[featureTitle].responsiveStyles = HEADING_RESPONSIVE.h3
    nodes[tabsRow].responsiveStyles = {
      mobile: { flexDirection: "column", width: "100%" },
    }
    nodes[contentRow].responsiveStyles = {
      mobile: { flexDirection: "column", gap: "32px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Registry
// ============================================================

export const featuresComponents: ComponentDefinition[] = [
  featureGrid,
  featureAlternating,
  featureIconBoxes,
  featureBentoGrid,
  featureComparison,
  featureNumberedSteps,
  featureCards,
  featureTabs,
]
