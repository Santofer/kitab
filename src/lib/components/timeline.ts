// ============================================================
// Timeline Components
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, collect, SECTION_RESPONSIVE, HEADING_RESPONSIVE, GRID_RESPONSIVE_3COL, GRID_RESPONSIVE_2COL } from "./_helpers"

// ============================================================
// 1. Vertical Timeline — Alternating left/right cards
// ============================================================

const timelineVertical: ComponentDefinition = {
  id: "comp-timeline-vertical",
  name: "Vertical Timeline",
  category: "timeline",
  description: "Vertical line with alternating left/right cards showing year, title, and description",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), timeCol = uid()

    const items = [
      { year: "2019", title: "The Beginning", desc: "Founded with a vision to transform how teams collaborate and build products together." },
      { year: "2020", title: "First Major Release", desc: "Launched our flagship product to early adopters, reaching 1,000 users in the first month." },
      { year: "2021", title: "Series A Funding", desc: "Raised $12M to scale the platform and expand into new markets across North America." },
      { year: "2022", title: "Global Expansion", desc: "Opened offices in London and Singapore, growing the team to over 100 people." },
      { year: "2023", title: "Enterprise Launch", desc: "Introduced enterprise-grade features including SSO, audit logs, and advanced permissions." },
      { year: "2024", title: "100K Users Milestone", desc: "Crossed 100,000 active users with a 97% customer satisfaction score." },
    ]
    const itemIds = items.map(() => ({
      row: uid(), leftCol: uid(), centerCol: uid(), rightCol: uid(),
      dot: uid(), line: uid(), yearId: uid(), titleId: uid(), descId: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Vertical Timeline"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, timeCol], {
        display: "flex", flexDirection: "column", maxWidth: "900px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Our Journey", level: "h2" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "520px",
      }, { text: "Key milestones that have shaped our story over the years." }),

      [timeCol]: mkNode(timeCol, "flex", cId, itemIds.map((m) => m.row), {
        display: "flex", flexDirection: "column", gap: "0px", width: "100%",
        position: "relative",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    items.forEach((item, i) => {
      const m = itemIds[i]
      const isLeft = i % 2 === 0
      const isLast = i === items.length - 1

      // Row: three columns [left | center-dot | right]
      nodes[m.row] = mkNode(m.row, "flex", timeCol, [m.leftCol, m.centerCol, m.rightCol], {
        display: "flex", flexDirection: "row", alignItems: "stretch", width: "100%",
        minHeight: "120px",
      })
      nodes[m.row].props = { animation: "slide-up", animationDelay: `${i * 0.1}s` }

      // Left column — content or empty depending on alternation
      nodes[m.leftCol] = mkNode(m.leftCol, "flex", m.row, isLeft ? [m.yearId, m.titleId, m.descId] : [], {
        display: "flex", flexDirection: "column", gap: "8px", flexBasis: "45%",
        paddingRight: "32px", paddingBottom: isLast ? "0px" : "40px",
        textAlign: "right", justifyContent: "flex-start", alignItems: isLeft ? "flex-end" : "flex-end",
      })

      // Center column — dot + line
      nodes[m.centerCol] = mkNode(m.centerCol, "flex", m.row, [m.dot, ...(isLast ? [] : [m.line])], {
        display: "flex", flexDirection: "column", alignItems: "center", width: "24px",
        flexShrink: 0, paddingTop: "4px",
      })

      nodes[m.dot] = mkNode(m.dot, "flex", m.centerCol, [], {
        display: "flex", width: "14px", height: "14px", borderRadius: "50%",
        backgroundColor: N.primary, flexShrink: 0,
      })

      if (!isLast) {
        nodes[m.line] = mkNode(m.line, "flex", m.centerCol, [], {
          display: "flex", width: "2px", flexGrow: 1,
          backgroundColor: N.borderLight, marginTop: "8px",
        })
      }

      // Right column — content or empty
      nodes[m.rightCol] = mkNode(m.rightCol, "flex", m.row, isLeft ? [] : [m.yearId, m.titleId, m.descId], {
        display: "flex", flexDirection: "column", gap: "8px", flexBasis: "45%",
        paddingLeft: "32px", paddingBottom: isLast ? "0px" : "40px",
        textAlign: "left", justifyContent: "flex-start", alignItems: isLeft ? "flex-start" : "flex-start",
      })

      // Year label
      nodes[m.yearId] = mkNode(m.yearId, "text", isLeft ? m.leftCol : m.rightCol, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT, color: N.primary,
        textTransform: "uppercase", letterSpacing: "0.05em",
      }, { text: item.year })

      // Title
      nodes[m.titleId] = mkNode(m.titleId, "heading", isLeft ? m.leftCol : m.rightCol, [], {
        fontSize: "18px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
        lineHeight: "1.3",
      }, { text: item.title, level: "h3" })

      // Description
      nodes[m.descId] = mkNode(m.descId, "text", isLeft ? m.leftCol : m.rightCol, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.6",
      }, { text: item.desc })
    })

    // Responsive: on mobile stack into single column (left-aligned)
    nodes[timeCol].responsiveStyles = {
      mobile: { gap: "0px" },
    }
    itemIds.forEach((m) => {
      nodes[m.row].responsiveStyles = {
        mobile: { flexDirection: "row" },
      }
      nodes[m.leftCol].responsiveStyles = {
        mobile: { display: "none" },
      }
      nodes[m.rightCol].responsiveStyles = {
        mobile: { display: "flex", flexBasis: "auto", paddingLeft: "20px", textAlign: "left", alignItems: "flex-start" },
      }
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. Milestone Timeline — Horizontal with milestone dots
// ============================================================

const timelineMilestone: ComponentDefinition = {
  id: "comp-timeline-milestone",
  name: "Milestone Timeline",
  category: "timeline",
  description: "Horizontal timeline with milestone dots and text below each milestone",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid()
    const trackRow = uid(), lineId = uid(), dotsRow = uid(), textsRow = uid()

    const milestones = [
      { year: "2020", title: "Founded", desc: "Started with a team of three" },
      { year: "2021", title: "Seed Round", desc: "Raised $3M in seed funding" },
      { year: "2022", title: "Product Launch", desc: "Released v1.0 to the public" },
      { year: "2023", title: "Series A", desc: "Secured $18M Series A" },
      { year: "2024", title: "Scale Up", desc: "Reached 50,000 active users" },
    ]
    const mileIds = milestones.map(() => ({
      dotWrap: uid(), dot: uid(), textWrap: uid(), year: uid(), title: uid(), desc: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Milestone Timeline"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, trackRow], {
        display: "flex", flexDirection: "column", maxWidth: "1080px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Milestones", level: "h2" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "520px",
      }, { text: "A look at the key moments that define our progress." }),

      // Track container: dots row with a line behind
      [trackRow]: mkNode(trackRow, "flex", cId, [lineId, dotsRow], {
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", paddingTop: "24px",
      }),

      // Horizontal line
      [lineId]: mkNode(lineId, "flex", trackRow, [], {
        display: "flex", width: "100%", height: "2px",
        backgroundColor: N.border, position: "absolute",
        top: "30px", left: "0",
      }),

      // Dots row
      [dotsRow]: mkNode(dotsRow, "flex", trackRow, mileIds.map((m) => m.dotWrap), {
        display: "flex", flexDirection: "row", justifyContent: "space-between",
        width: "100%", position: "relative", zIndex: 1,
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[dotsRow].responsiveStyles = {
      mobile: { flexDirection: "column", gap: "32px", alignItems: "flex-start" },
    }
    nodes[lineId].responsiveStyles = {
      mobile: { width: "2px", height: "100%", top: "0", left: "6px" },
    }

    milestones.forEach((mile, i) => {
      const m = mileIds[i]

      nodes[m.dotWrap] = mkNode(m.dotWrap, "flex", dotsRow, [m.dot, m.textWrap], {
        display: "flex", flexDirection: "column", alignItems: "center", gap: "16px",
      })
      nodes[m.dotWrap].props = { animation: "slide-up", animationDelay: `${i * 0.1}s` }
      nodes[m.dotWrap].responsiveStyles = {
        mobile: { flexDirection: "row", gap: "16px", alignItems: "flex-start" },
      }

      nodes[m.dot] = mkNode(m.dot, "flex", m.dotWrap, [], {
        display: "flex", width: "14px", height: "14px", borderRadius: "50%",
        backgroundColor: N.primary, flexShrink: 0,
        borderWidth: "3px", borderStyle: "solid", borderColor: N.bg,
        boxShadow: N.cardShadow,
      })

      nodes[m.textWrap] = mkNode(m.textWrap, "flex", m.dotWrap, [m.year, m.title, m.desc], {
        display: "flex", flexDirection: "column", gap: "4px", alignItems: "center",
        maxWidth: "160px",
      })
      nodes[m.textWrap].responsiveStyles = {
        mobile: { alignItems: "flex-start", maxWidth: "none" },
      }

      nodes[m.year] = mkNode(m.year, "text", m.textWrap, [], {
        fontSize: "12px", fontWeight: "600", fontFamily: FONT, color: N.primary,
        textTransform: "uppercase", letterSpacing: "0.05em", textAlign: "center",
      }, { text: mile.year })

      nodes[m.title] = mkNode(m.title, "heading", m.textWrap, [], {
        fontSize: "15px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: mile.title, level: "h4" })

      nodes[m.desc] = mkNode(m.desc, "text", m.textWrap, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", lineHeight: "1.5",
      }, { text: mile.desc })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. Simple Timeline — Left-aligned list with dotted line
// ============================================================

const timelineSimple: ComponentDefinition = {
  id: "comp-timeline-simple",
  name: "Simple Timeline",
  category: "timeline",
  description: "Left-aligned list with dotted line, year labels, and descriptions",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), listCol = uid()

    const events = [
      { year: "Q1 2024", title: "Platform Redesign", desc: "Completely rebuilt the user interface with a modern design system and improved accessibility." },
      { year: "Q2 2024", title: "API v2 Launch", desc: "Released a fully revamped REST API with GraphQL support and improved documentation." },
      { year: "Q3 2024", title: "Mobile App Beta", desc: "Launched the mobile companion app for iOS and Android in closed beta to 500 testers." },
      { year: "Q4 2024", title: "Enterprise Tier", desc: "Introduced enterprise pricing with dedicated support, SLA guarantees, and custom integrations." },
      { year: "Q1 2025", title: "AI Features", desc: "Rolled out AI-powered suggestions, smart search, and automated workflow recommendations." },
    ]
    const eventIds = events.map(() => ({
      row: uid(), dotCol: uid(), dot: uid(), line: uid(),
      textCol: uid(), year: uid(), title: uid(), desc: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Simple Timeline"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, listCol], {
        display: "flex", flexDirection: "column", maxWidth: "720px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Recent Updates", level: "h2" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "520px",
      }, { text: "What we have been working on recently." }),

      [listCol]: mkNode(listCol, "flex", cId, eventIds.map((e) => e.row), {
        display: "flex", flexDirection: "column", gap: "0px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    events.forEach((event, i) => {
      const e = eventIds[i]
      const isLast = i === events.length - 1

      nodes[e.row] = mkNode(e.row, "flex", listCol, [e.dotCol, e.textCol], {
        display: "flex", flexDirection: "row", gap: "24px", alignItems: "stretch",
      })
      nodes[e.row].props = { animation: "slide-up", animationDelay: `${i * 0.1}s` }

      nodes[e.dotCol] = mkNode(e.dotCol, "flex", e.row, [e.dot, ...(isLast ? [] : [e.line])], {
        display: "flex", flexDirection: "column", alignItems: "center", width: "24px",
        flexShrink: 0, paddingTop: "6px",
      })

      nodes[e.dot] = mkNode(e.dot, "flex", e.dotCol, [], {
        display: "flex", width: "10px", height: "10px", borderRadius: "50%",
        backgroundColor: N.primary, flexShrink: 0,
      })

      if (!isLast) {
        nodes[e.line] = mkNode(e.line, "flex", e.dotCol, [], {
          display: "flex", width: "1px", flexGrow: 1,
          backgroundColor: N.border, marginTop: "8px",
          borderStyle: "dotted",
        })
      }

      nodes[e.textCol] = mkNode(e.textCol, "flex", e.row, [e.year, e.title, e.desc], {
        display: "flex", flexDirection: "column", gap: "8px",
        paddingBottom: isLast ? "0px" : "36px",
      })

      nodes[e.year] = mkNode(e.year, "text", e.textCol, [], {
        fontSize: "12px", fontWeight: "600", fontFamily: FONT, color: N.primary,
        textTransform: "uppercase", letterSpacing: "0.05em",
      }, { text: event.year })

      nodes[e.title] = mkNode(e.title, "heading", e.textCol, [], {
        fontSize: "17px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
        lineHeight: "1.3",
      }, { text: event.title, level: "h4" })

      nodes[e.desc] = mkNode(e.desc, "text", e.textCol, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.6",
      }, { text: event.desc })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Registry
// ============================================================

export const timelineComponents: ComponentDefinition[] = [
  timelineVertical,
  timelineMilestone,
  timelineSimple,
]
