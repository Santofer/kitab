// ============================================================
// Tabs Section Components
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, collect, SECTION_RESPONSIVE, HEADING_RESPONSIVE, GRID_RESPONSIVE_3COL, GRID_RESPONSIVE_2COL } from "./_helpers"

// ============================================================
// 1. Horizontal Tabs — Section with heading and horizontal tabs
// ============================================================

const tabsHorizontal: ComponentDefinition = {
  id: "comp-tabs-horizontal",
  name: "Horizontal Tabs",
  category: "tabs",
  description: "Section with heading, subtitle, and a tabs element with 3 horizontal tabs containing content",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), tabsId = uid()

    const tab1Id = uid(), tab2Id = uid(), tab3Id = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Horizontal Tabs"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, tabsId], {
        display: "flex", flexDirection: "column", maxWidth: "800px", width: "100%",
        gap: "40px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "How It Works", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "Get started in minutes. Follow these simple steps to set up your workspace.", animation: "slide-up", animationDelay: "100ms" }),

      [tabsId]: mkNode(tabsId, "tabs", cId, [], {
        width: "100%",
      }, {
        tabItems: [
          { id: tab1Id, label: "Step 1: Sign Up", content: "Create your free account in seconds. No credit card required. Just enter your email and choose a password to get started with your new workspace." },
          { id: tab2Id, label: "Step 2: Configure", content: "Set up your workspace by inviting team members, creating your first project, and configuring integrations with the tools you already use." },
          { id: tab3Id, label: "Step 3: Launch", content: "Start collaborating with your team immediately. Use templates to get up and running fast, or build your workflow from scratch." },
        ],
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[tabsId].props.animation = "slide-up"
    nodes[tabsId].props.animationDelay = "0.1s"

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. Pill Tabs — Tabs styled as pills/chips
// ============================================================

const tabsPill: ComponentDefinition = {
  id: "comp-tabs-pill",
  name: "Pill Tabs",
  category: "tabs",
  description: "Section with tabs styled as rounded pills or chips with background highlights",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), tabsId = uid()

    const tab1Id = uid(), tab2Id = uid(), tab3Id = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Pill Tabs"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, tabsId], {
        display: "flex", flexDirection: "column", maxWidth: "800px", width: "100%",
        gap: "40px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Explore Features", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "Switch between categories to discover what our platform can do for you.", animation: "slide-up", animationDelay: "100ms" }),

      [tabsId]: mkNode(tabsId, "tabs", cId, [], {
        width: "100%",
        borderRadius: "12px",
        backgroundColor: N.bg,
        paddingTop: "24px", paddingBottom: "24px", paddingLeft: "24px", paddingRight: "24px",
      }, {
        tabItems: [
          { id: tab1Id, label: "For Teams", content: "Built for collaboration. Share projects, assign tasks, and keep everyone aligned with real-time updates and threaded discussions." },
          { id: tab2Id, label: "For Developers", content: "Powerful API, webhooks, and CLI tools. Integrate with your existing development workflow and automate repetitive tasks." },
          { id: tab3Id, label: "For Managers", content: "Track progress, manage resources, and generate reports. Get the visibility you need to make informed decisions." },
        ],
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[tabsId].props.animation = "slide-up"
    nodes[tabsId].props.animationDelay = "0.1s"

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. Icon Tabs — Each tab has an icon and label
// ============================================================

const tabsWithIcons: ComponentDefinition = {
  id: "comp-tabs-icon",
  name: "Icon Tabs",
  category: "tabs",
  description: "Tabbed section where each tab has an icon and a label",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), tabsId = uid()

    const tab1Id = uid(), tab2Id = uid(), tab3Id = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Icon Tabs"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, tabsId], {
        display: "flex", flexDirection: "column", maxWidth: "800px", width: "100%",
        gap: "40px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Our Services", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "Choose a service to learn more about what we offer.", animation: "slide-up", animationDelay: "100ms" }),

      [tabsId]: mkNode(tabsId, "tabs", cId, [], {
        width: "100%",
      }, {
        tabItems: [
          { id: tab1Id, label: "Design", iconName: "palette", content: "Our design team creates beautiful, intuitive interfaces that delight users. From wireframes to high-fidelity prototypes, we cover the full design lifecycle." },
          { id: tab2Id, label: "Development", iconName: "code", content: "Full-stack development using modern technologies. We build scalable, performant applications with clean architecture and comprehensive test coverage." },
          { id: tab3Id, label: "Strategy", iconName: "target", content: "Data-driven strategy consulting to help you define your product roadmap, identify market opportunities, and prioritize features for maximum impact." },
        ],
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[tabsId].props.animation = "slide-up"
    nodes[tabsId].props.animationDelay = "0.1s"

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Registry
// ============================================================

export const tabsSectionComponents: ComponentDefinition[] = [
  tabsHorizontal,
  tabsPill,
  tabsWithIcons,
]
