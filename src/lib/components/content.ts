// ============================================================
// Content Components
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, collect, SECTION_RESPONSIVE, HEADING_RESPONSIVE, GRID_RESPONSIVE_3COL, GRID_RESPONSIVE_2COL } from "./_helpers"
import { getPlaceholder } from "@/lib/placeholder-images"
import { getLogoPlaceholder } from "@/lib/placeholder-logos"

// ============================================================
// 1. Content Text Image Split — Text left, image right
// ============================================================

const contentTextImageSplit: ComponentDefinition = {
  id: "comp-content-text-image-split",
  name: "Content Text Image Split",
  category: "content",
  description: "Split layout with rich text content on the left and a large image on the right",
  build: () => {
    const sId = uid(), cId = uid(), rowId = uid()
    const leftCol = uid(), tagId = uid(), headId = uid(), descId = uid(), desc2Id = uid()
    const imgId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Content Text Image Split"),

      [cId]: mkNode(cId, "container", sId, [rowId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
      }),

      [rowId]: mkNode(rowId, "flex", cId, [leftCol, imgId], {
        display: "flex", flexDirection: "row", gap: "64px", alignItems: "center", width: "100%",
      }),

      [leftCol]: mkNode(leftCol, "flex", rowId, [tagId, headId, descId, desc2Id], {
        display: "flex", flexDirection: "column", gap: "20px", flexBasis: "50%", flexShrink: 0,
      }),

      [tagId]: mkNode(tagId, "text", leftCol, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT, color: N.primary,
        textTransform: "uppercase", letterSpacing: "0.05em",
      }, { text: "About Us", animation: "slide-up" }),

      [headId]: mkNode(headId, "heading", leftCol, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        lineHeight: "1.2",
      }, { text: "We build tools that teams actually love using", level: "h2", animation: "slide-up", animationDelay: "100ms" }),

      [descId]: mkNode(descId, "text", leftCol, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.7",
      }, { text: "Founded in 2020, our mission has been to eliminate the friction that slows teams down. We believe software should adapt to how people work, not the other way around.", animation: "slide-up", animationDelay: "200ms" }),

      [desc2Id]: mkNode(desc2Id, "text", leftCol, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.7",
      }, { text: "Today, over 10,000 teams rely on our platform to ship faster, collaborate better, and stay aligned across every project.", animation: "slide-up", animationDelay: "300ms" }),

      [imgId]: mkNode(imgId, "image", rowId, [], {
        width: "100%", flexBasis: "50%", borderRadius: "16px", aspectRatio: "4/3",
        backgroundColor: N.bgAlt,
      }, { src: getPlaceholder("hero", 1), alt: "Team working together", objectFit: "cover", animation: "slide-up", animationDelay: "200ms" }),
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
// 2. Content Timeline — Vertical timeline with milestones
// ============================================================

const contentTimeline: ComponentDefinition = {
  id: "comp-content-timeline",
  name: "Content Timeline",
  category: "content",
  description: "Vertical timeline showing company milestones or process steps",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), timeCol = uid()

    const milestones = [
      { year: "2020", title: "Company Founded", desc: "Started with a small team of three in a co-working space with a big vision." },
      { year: "2021", title: "First 1,000 Users", desc: "Reached our first milestone and closed a $2M seed round to accelerate growth." },
      { year: "2022", title: "Series A Funding", desc: "Raised $15M to expand the team and launch our enterprise product line." },
      { year: "2023", title: "Global Expansion", desc: "Opened offices in London and Tokyo, serving customers across 40 countries." },
      { year: "2024", title: "50,000 Teams", desc: "Crossed the 50,000 active team mark with a 98% customer retention rate." },
    ]
    const itemIds = milestones.map(() => ({
      row: uid(), dotCol: uid(), dot: uid(), line: uid(), textCol: uid(), year: uid(), title: uid(), desc: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Content Timeline"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, timeCol], {
        display: "flex", flexDirection: "column", maxWidth: "720px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Our journey so far", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "520px",
      }, { text: "Key milestones that shaped who we are today.", animation: "slide-up", animationDelay: "100ms" }),

      [timeCol]: mkNode(timeCol, "flex", cId, itemIds.map((m) => m.row), {
        display: "flex", flexDirection: "column", gap: "0px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    milestones.forEach((m, i) => {
      const item = itemIds[i]
      const isLast = i === milestones.length - 1

      nodes[item.row] = mkNode(item.row, "flex", timeCol, [item.dotCol, item.textCol], {
        display: "flex", flexDirection: "row", gap: "24px", alignItems: "stretch",
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })

      nodes[item.dotCol] = mkNode(item.dotCol, "flex", item.row, [item.dot, ...(isLast ? [] : [item.line])], {
        display: "flex", flexDirection: "column", alignItems: "center", width: "24px",
        flexShrink: 0, paddingTop: "6px",
      })

      nodes[item.dot] = mkNode(item.dot, "flex", item.dotCol, [], {
        display: "flex", width: "12px", height: "12px", borderRadius: "50%",
        backgroundColor: N.primary, flexShrink: 0,
      })

      if (!isLast) {
        nodes[item.line] = mkNode(item.line, "flex", item.dotCol, [], {
          display: "flex", width: "2px", flexGrow: 1,
          backgroundColor: N.borderLight, marginTop: "8px",
        })
      }

      nodes[item.textCol] = mkNode(item.textCol, "flex", item.row, [item.year, item.title, item.desc], {
        display: "flex", flexDirection: "column", gap: "8px",
        paddingBottom: isLast ? "0px" : "40px",
      })

      nodes[item.year] = mkNode(item.year, "text", item.textCol, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT, color: N.primary,
        textTransform: "uppercase", letterSpacing: "0.05em",
      }, { text: m.year })

      nodes[item.title] = mkNode(item.title, "heading", item.textCol, [], {
        fontSize: "18px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: m.title, level: "h3" })

      nodes[item.desc] = mkNode(item.desc, "text", item.textCol, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.6",
      }, { text: m.desc })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. Content Accordion FAQ — Frequently asked questions
// ============================================================

const contentAccordionFaq: ComponentDefinition = {
  id: "comp-content-accordion-faq",
  name: "Content Accordion FAQ",
  category: "content",
  description: "Frequently asked questions with expandable accordion items",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), faqCol = uid()

    const faqs = [
      { q: "How long is the free trial?", a: "Our free trial lasts 14 days with full access to all features. No credit card is required to start." },
      { q: "Can I change my plan later?", a: "Absolutely. You can upgrade, downgrade, or cancel your plan at any time from your account settings. Changes take effect immediately." },
      { q: "Is my data secure?", a: "Yes. We use AES-256 encryption at rest and TLS 1.3 in transit. Our infrastructure is SOC 2 Type II certified and we conduct regular security audits." },
      { q: "Do you offer team discounts?", a: "Yes, we offer volume discounts for teams of 10 or more. Contact our sales team for a custom quote tailored to your organization." },
      { q: "What integrations do you support?", a: "We integrate with over 50 tools including Slack, GitHub, Jira, Figma, Notion, and Google Workspace. Custom integrations are available via our REST API." },
      { q: "How do I cancel my subscription?", a: "You can cancel anytime from your account settings. Your access continues until the end of your current billing period with no additional charges." },
    ]
    const faqIds = faqs.map(() => ({
      wrap: uid(), qRow: uid(), qText: uid(), icon: uid(), aText: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Content Accordion FAQ"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, faqCol], {
        display: "flex", flexDirection: "column", maxWidth: "720px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Frequently asked questions", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "520px",
      }, { text: "Everything you need to know about our platform.", animation: "slide-up", animationDelay: "100ms" }),

      [faqCol]: mkNode(faqCol, "flex", cId, faqIds.map((f) => f.wrap), {
        display: "flex", flexDirection: "column", gap: "0px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    faqs.forEach((faq, i) => {
      const f = faqIds[i]
      nodes[f.wrap] = mkNode(f.wrap, "flex", faqCol, [f.qRow, f.aText], {
        display: "flex", flexDirection: "column", gap: "12px",
        paddingTop: "20px", paddingBottom: "20px",
        borderBottomWidth: "1px", borderBottomStyle: "solid", borderBottomColor: N.border,
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })

      nodes[f.qRow] = mkNode(f.qRow, "flex", f.wrap, [f.qText, f.icon], {
        display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "center",
        gap: "16px",
      })

      nodes[f.qText] = mkNode(f.qText, "heading", f.qRow, [], {
        fontSize: "16px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: faq.q, level: "h4" })

      nodes[f.icon] = mkNode(f.icon, "icon", f.qRow, [], {
        color: N.textMuted, flexShrink: 0,
      }, { iconName: "chevron-down", iconSize: 18 })

      nodes[f.aText] = mkNode(f.aText, "text", f.wrap, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.7",
      }, { text: faq.a })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 4. Content Stats Bar — Horizontal row of key statistics
// ============================================================

const contentStatsBar: ComponentDefinition = {
  id: "comp-content-stats-bar",
  name: "Content Stats Bar",
  category: "content",
  description: "Horizontal bar of key statistics with large numbers and labels",
  build: () => {
    const sId = uid(), cId = uid(), gridId = uid()

    const stats = [
      { num: "50K+", label: "Active Teams" },
      { num: "120+", label: "Countries" },
      { num: "99.99%", label: "Uptime SLA" },
      { num: "4.9/5", label: "Customer Rating" },
    ]
    const statIds = stats.map(() => ({ col: uid(), num: uid(), label: uid() }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "60px", paddingBottom: "60px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Content Stats Bar"),

      [cId]: mkNode(cId, "container", sId, [gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
      }),

      [gridId]: mkNode(gridId, "grid", cId, statIds.map((s) => s.col), {
        display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "32px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "48px", paddingBottom: "48px" },
      mobile: { paddingTop: "40px", paddingBottom: "40px" },
    }
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "repeat(2, 1fr)", gap: "24px" },
      mobile: { gridTemplateColumns: "1fr 1fr", gap: "20px" },
    }

    stats.forEach((stat, i) => {
      const s = statIds[i]
      nodes[s.col] = mkNode(s.col, "flex", gridId, [s.num, s.label], {
        display: "flex", flexDirection: "column", gap: "4px", alignItems: "center",
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })

      nodes[s.num] = mkNode(s.num, "heading", s.col, [], {
        fontSize: "40px", fontWeight: "800", fontFamily: FONT_HEADING, color: N.textLight,
        textAlign: "center", lineHeight: "1",
      }, { text: stat.num, level: "h3" })
      nodes[s.num].responsiveStyles = {
        tablet: { fontSize: "34px" },
        mobile: { fontSize: "28px" },
      }

      nodes[s.label] = mkNode(s.label, "text", s.col, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)",
        textAlign: "center",
      }, { text: stat.label })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 5. Content Logo Grid — Trusted-by logo showcase
// ============================================================

const contentLogoGrid: ComponentDefinition = {
  id: "comp-content-logo-grid",
  name: "Content Logo Grid",
  category: "content",
  description: "Trusted-by section with a grid of company logos",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), gridId = uid()

    const logos = [
      "Acme Corp", "Globex", "Initech", "Umbrella", "Stark Industries", "Wayne Enterprises",
    ]
    const logoIds = logos.map(() => uid())

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "60px", paddingBottom: "60px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Content Logo Grid"),

      [cId]: mkNode(cId, "container", sId, [headId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1080px", width: "100%",
        gap: "40px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "text", cId, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", textTransform: "uppercase", letterSpacing: "0.08em",
      }, { text: "Trusted by leading companies worldwide", animation: "slide-up" }),

      [gridId]: mkNode(gridId, "grid", cId, logoIds, {
        display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "32px", width: "100%",
        alignItems: "center", justifyItems: "center",
      }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "48px", paddingBottom: "48px" },
      mobile: { paddingTop: "40px", paddingBottom: "40px" },
    }
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "repeat(3, 1fr)" },
      mobile: { gridTemplateColumns: "repeat(2, 1fr)", gap: "24px" },
    }

    logos.forEach((logo, i) => {
      nodes[logoIds[i]] = mkNode(logoIds[i], "image", gridId, [], {
        width: "auto", height: "32px", opacity: 0.5,
      }, { src: getLogoPlaceholder(i), alt: `${logo} logo`, objectFit: "contain", animation: "slide-up", animationDelay: `${(i + 1) * 80}ms` })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 6. Content Team Grid — Team member photo grid
// ============================================================

const contentTeamGrid: ComponentDefinition = {
  id: "comp-content-team-grid",
  name: "Content Team Grid",
  category: "content",
  description: "Team section with photo, name, and role for each member",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), gridId = uid()

    const members = [
      { name: "Alex Chen", role: "CEO & Co-Founder" },
      { name: "Maria Garcia", role: "CTO & Co-Founder" },
      { name: "James Wilson", role: "Head of Design" },
      { name: "Sarah Kim", role: "Head of Engineering" },
      { name: "David Patel", role: "VP of Sales" },
      { name: "Emma Johnson", role: "VP of Marketing" },
    ]
    const memberIds = members.map(() => ({
      wrap: uid(), img: uid(), nameId: uid(), roleId: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Content Team Grid"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Meet the team", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "520px",
      }, { text: "The people behind the product, driven by a shared passion for great software.", animation: "slide-up", animationDelay: "100ms" }),

      [gridId]: mkNode(gridId, "grid", cId, memberIds.map((m) => m.wrap), {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "32px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_3COL

    members.forEach((member, i) => {
      const m = memberIds[i]
      nodes[m.wrap] = mkNode(m.wrap, "flex", gridId, [m.img, m.nameId, m.roleId], {
        display: "flex", flexDirection: "column", gap: "12px", alignItems: "center",
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })

      nodes[m.img] = mkNode(m.img, "image", m.wrap, [], {
        width: "100%", aspectRatio: "1/1", borderRadius: "12px",
        backgroundColor: N.bgAlt,
      }, { src: getPlaceholder("team", i), alt: `${member.name} photo`, objectFit: "cover" })

      nodes[m.nameId] = mkNode(m.nameId, "heading", m.wrap, [], {
        fontSize: "16px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: member.name, level: "h4" })

      nodes[m.roleId] = mkNode(m.roleId, "text", m.wrap, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center",
      }, { text: member.role })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 7. Content Blog Cards — Blog post preview cards
// ============================================================

const contentBlogCards: ComponentDefinition = {
  id: "comp-content-blog-cards",
  name: "Content Blog Cards",
  category: "content",
  description: "3-column grid of blog post cards with image, category, title, and excerpt",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), gridId = uid()

    const posts = [
      { cat: "Engineering", title: "How We Reduced API Latency by 80%", excerpt: "A deep dive into the architectural changes that dramatically improved our response times across all endpoints.", date: "Feb 15, 2025" },
      { cat: "Product", title: "Introducing Smart Workflows", excerpt: "Automate repetitive tasks with our new visual workflow builder. Set conditions, triggers, and actions without code.", date: "Feb 8, 2025" },
      { cat: "Company", title: "Our Series B and What Comes Next", excerpt: "We raised $40M to expand our platform, grow the team, and double down on the features our customers love.", date: "Jan 28, 2025" },
    ]
    const cardIds = posts.map(() => ({
      wrap: uid(), img: uid(), body: uid(), cat: uid(), title: uid(), excerpt: uid(), metaRow: uid(), date: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Content Blog Cards"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Latest from our blog", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "520px",
      }, { text: "Insights, updates, and stories from across the team.", animation: "slide-up", animationDelay: "100ms" }),

      [gridId]: mkNode(gridId, "grid", cId, cardIds.map((c) => c.wrap), {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "24px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_3COL

    posts.forEach((post, i) => {
      const c = cardIds[i]
      nodes[c.wrap] = mkNode(c.wrap, "flex", gridId, [c.img, c.body], {
        display: "flex", flexDirection: "column", gap: "0px",
        borderRadius: "12px", borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        backgroundColor: N.bg, overflow: "hidden",
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })

      nodes[c.img] = mkNode(c.img, "image", c.wrap, [], {
        width: "100%", aspectRatio: "16/9",
        backgroundColor: N.bgAlt,
      }, { src: getPlaceholder("blog", i), alt: `${post.title} thumbnail`, objectFit: "cover" })

      nodes[c.body] = mkNode(c.body, "flex", c.wrap, [c.cat, c.title, c.excerpt, c.metaRow], {
        display: "flex", flexDirection: "column", gap: "12px",
        paddingTop: "20px", paddingBottom: "20px", paddingLeft: "20px", paddingRight: "20px",
      })

      nodes[c.cat] = mkNode(c.cat, "text", c.body, [], {
        fontSize: "12px", fontWeight: "600", fontFamily: FONT, color: N.primary,
        textTransform: "uppercase", letterSpacing: "0.05em",
      }, { text: post.cat })

      nodes[c.title] = mkNode(c.title, "heading", c.body, [], {
        fontSize: "18px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
        lineHeight: "1.4",
      }, { text: post.title, level: "h3" })

      nodes[c.excerpt] = mkNode(c.excerpt, "text", c.body, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.6",
      }, { text: post.excerpt })

      nodes[c.metaRow] = mkNode(c.metaRow, "flex", c.body, [c.date], {
        display: "flex", flexDirection: "row", alignItems: "center", marginTop: "auto",
      })

      nodes[c.date] = mkNode(c.date, "text", c.metaRow, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
      }, { text: post.date })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 8. Content Portfolio Grid — Project showcase grid
// ============================================================

const contentPortfolioGrid: ComponentDefinition = {
  id: "comp-content-portfolio-grid",
  name: "Content Portfolio Grid",
  category: "content",
  description: "Portfolio grid showcasing projects with images, titles, and categories",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), gridId = uid()

    const projects = [
      { title: "Brand Redesign", category: "Branding" },
      { title: "Mobile App", category: "Product Design" },
      { title: "Marketing Site", category: "Web Development" },
      { title: "Dashboard UI", category: "Product Design" },
      { title: "E-Commerce Platform", category: "Web Development" },
      { title: "Illustration Series", category: "Branding" },
    ]
    const projIds = projects.map(() => ({
      wrap: uid(), img: uid(), textCol: uid(), title: uid(), cat: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Content Portfolio Grid"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Selected work", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "520px",
      }, { text: "A curated selection of projects we are proud of.", animation: "slide-up", animationDelay: "100ms" }),

      [gridId]: mkNode(gridId, "grid", cId, projIds.map((p) => p.wrap), {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "24px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_3COL

    projects.forEach((proj, i) => {
      const p = projIds[i]
      nodes[p.wrap] = mkNode(p.wrap, "flex", gridId, [p.img, p.textCol], {
        display: "flex", flexDirection: "column", gap: "16px",
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })

      nodes[p.img] = mkNode(p.img, "image", p.wrap, [], {
        width: "100%", aspectRatio: "4/3", borderRadius: "12px",
        backgroundColor: N.bg,
      }, { src: getPlaceholder("portfolio", i), alt: `${proj.title} project`, objectFit: "cover" })

      nodes[p.textCol] = mkNode(p.textCol, "flex", p.wrap, [p.title, p.cat], {
        display: "flex", flexDirection: "column", gap: "4px",
      })

      nodes[p.title] = mkNode(p.title, "heading", p.textCol, [], {
        fontSize: "16px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: proj.title, level: "h4" })

      nodes[p.cat] = mkNode(p.cat, "text", p.textCol, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
      }, { text: proj.category })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 9. Content Gallery — Image gallery grid with mixed sizes
// ============================================================

const contentGallery: ComponentDefinition = {
  id: "comp-content-gallery",
  name: "Content Gallery",
  category: "content",
  description: "Image gallery with a masonry-style grid layout",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), gridId = uid()

    const images = [
      { alt: "Office workspace", span: "span 2", ratio: "16/9" },
      { alt: "Team meeting", span: "span 1", ratio: "1/1" },
      { alt: "Product launch event", span: "span 1", ratio: "1/1" },
      { alt: "Team retreat outdoors", span: "span 2", ratio: "16/9" },
      { alt: "Design workshop", span: "span 1", ratio: "3/4" },
      { alt: "Conference talk", span: "span 1", ratio: "3/4" },
      { alt: "Hackathon session", span: "span 1", ratio: "3/4" },
    ]
    const imgIds = images.map(() => uid())

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Content Gallery"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Life at our company", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "520px",
      }, { text: "A glimpse into our culture, events, and day-to-day.", animation: "slide-up", animationDelay: "100ms" }),

      [gridId]: mkNode(gridId, "grid", cId, imgIds, {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "repeat(2, 1fr)" },
      mobile: { gridTemplateColumns: "1fr" },
    }

    images.forEach((img, i) => {
      nodes[imgIds[i]] = mkNode(imgIds[i], "image", gridId, [], {
        width: "100%", aspectRatio: img.ratio, borderRadius: "10px",
        gridColumn: img.span, backgroundColor: N.bgAlt,
      }, { src: getPlaceholder("gallery", i), alt: img.alt, objectFit: "cover", animation: "slide-up", animationDelay: `${(i + 1) * 80}ms` })
      if (img.span === "span 2") {
        nodes[imgIds[i]].responsiveStyles = {
          mobile: { gridColumn: "span 1" },
        }
      }
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 10. Content Counter — Animated-style counter section
// ============================================================

const contentCounter: ComponentDefinition = {
  id: "comp-content-counter",
  name: "Content Counter",
  category: "content",
  description: "Large counter numbers with labels and supporting text on a muted background",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), gridId = uid()

    const counters = [
      { value: "2M+", label: "Messages Sent", desc: "Every month across all workspaces" },
      { value: "350K", label: "Active Users", desc: "Growing 25% quarter over quarter" },
      { value: "99.9%", label: "Uptime", desc: "Over the last 12 months" },
      { value: "15s", label: "Avg. Response Time", desc: "For our support team worldwide" },
    ]
    const counterIds = counters.map(() => ({
      wrap: uid(), value: uid(), label: uid(), desc: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Content Counter"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Numbers that speak for themselves", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "Real metrics from our platform, updated in real time.", animation: "slide-up", animationDelay: "100ms" }),

      [gridId]: mkNode(gridId, "grid", cId, counterIds.map((c) => c.wrap), {
        display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "32px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "repeat(2, 1fr)" },
      mobile: { gridTemplateColumns: "1fr 1fr", gap: "24px" },
    }

    counters.forEach((counter, i) => {
      const c = counterIds[i]
      nodes[c.wrap] = mkNode(c.wrap, "flex", gridId, [c.value, c.label, c.desc], {
        display: "flex", flexDirection: "column", gap: "8px", alignItems: "center",
        paddingTop: "24px", paddingBottom: "24px",
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })

      nodes[c.value] = mkNode(c.value, "heading", c.wrap, [], {
        fontSize: "48px", fontWeight: "800", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1",
      }, { text: counter.value, level: "h3" })
      nodes[c.value].responsiveStyles = {
        tablet: { fontSize: "40px" },
        mobile: { fontSize: "32px" },
      }

      nodes[c.label] = mkNode(c.label, "heading", c.wrap, [], {
        fontSize: "16px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: counter.label, level: "h4" })

      nodes[c.desc] = mkNode(c.desc, "text", c.wrap, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center",
      }, { text: counter.desc })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Registry
// ============================================================

export const contentComponents: ComponentDefinition[] = [
  contentTextImageSplit,
  contentTimeline,
  contentAccordionFaq,
  contentStatsBar,
  contentLogoGrid,
  contentTeamGrid,
  contentBlogCards,
  contentPortfolioGrid,
  contentGallery,
  contentCounter,
]
