// ============================================================
// Portfolio — 4 components
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, SECTION_RESPONSIVE, HEADING_RESPONSIVE, GRID_RESPONSIVE_3COL, GRID_RESPONSIVE_2COL } from "./_helpers"
import { getPlaceholder } from "@/lib/placeholder-images"

// ============================================================
// 1. Portfolio Masonry Grid
// ============================================================

const portfolioMasonryGrid: ComponentDefinition = {
  id: "comp-portfolio-masonry-grid",
  name: "Portfolio Masonry Grid",
  category: "portfolio",
  description: "3-column masonry-style grid of portfolio items with varied aspect ratios",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), gridId = uid()

    // 3 columns for masonry; items distributed across columns
    const col1 = uid(), col2 = uid(), col3 = uid()

    const items = [
      { alt: "Brand identity design project", height: "320px" },
      { alt: "Mobile app interface design", height: "240px" },
      { alt: "E-commerce website redesign", height: "280px" },
      { alt: "Dashboard analytics platform", height: "240px" },
      { alt: "Marketing campaign visuals", height: "320px" },
      { alt: "Product packaging design", height: "280px" },
    ]

    // Distribute items across 3 columns: [0,3], [1,4], [2,5]
    const col1Items = [items[0], items[3]]
    const col2Items = [items[1], items[4]]
    const col3Items = [items[2], items[5]]

    const col1Ids = col1Items.map(() => uid())
    const col2Ids = col2Items.map(() => uid())
    const col3Ids = col3Items.map(() => uid())

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Portfolio Masonry Grid"),

      [cId]: mkNode(cId, "container", sId, [headId, descId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, textAlign: "center",
      }, { text: "Selected Work", level: "h2", animation: "slide-up" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, textAlign: "center", maxWidth: "560px",
      }, { text: "A curated collection of projects showcasing our design and development expertise.", animation: "slide-up", animationDelay: "100ms" }),

      [gridId]: mkNode(gridId, "grid", cId, [col1, col2, col3], {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", width: "100%",
      }),

      // Masonry columns
      [col1]: mkNode(col1, "flex", gridId, col1Ids, {
        display: "flex", flexDirection: "column", gap: "16px",
      }, { animation: "slide-up", animationDelay: "200ms" }),

      [col2]: mkNode(col2, "flex", gridId, col2Ids, {
        display: "flex", flexDirection: "column", gap: "16px",
      }, { animation: "slide-up", animationDelay: "300ms" }),

      [col3]: mkNode(col3, "flex", gridId, col3Ids, {
        display: "flex", flexDirection: "column", gap: "16px",
      }, { animation: "slide-up", animationDelay: "400ms" }),
    }

    // Populate column items
    col1Items.forEach((item, i) => {
      nodes[col1Ids[i]] = mkNode(col1Ids[i], "image", col1, [], {
        width: "100%", height: item.height, borderRadius: "12px",
      }, { src: getPlaceholder("portfolio", i), alt: item.alt, objectFit: "cover" })
    })

    col2Items.forEach((item, i) => {
      nodes[col2Ids[i]] = mkNode(col2Ids[i], "image", col2, [], {
        width: "100%", height: item.height, borderRadius: "12px",
      }, { src: getPlaceholder("portfolio", i), alt: item.alt, objectFit: "cover" })
    })

    col3Items.forEach((item, i) => {
      nodes[col3Ids[i]] = mkNode(col3Ids[i], "image", col3, [], {
        width: "100%", height: item.height, borderRadius: "12px",
      }, { src: getPlaceholder("portfolio", i), alt: item.alt, objectFit: "cover" })
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "1fr 1fr" },
      mobile: { gridTemplateColumns: "1fr" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. Portfolio Filter Gallery
// ============================================================

const portfolioFilterGallery: ComponentDefinition = {
  id: "comp-portfolio-filter-gallery",
  name: "Portfolio Filter Gallery",
  category: "portfolio",
  description: "Category filter pills at top with a 3-column grid of portfolio project cards",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), filtersId = uid(), gridId = uid()

    const categories = ["All", "Web Design", "Branding", "Mobile", "Illustration"]
    const catIds = categories.map(() => uid())

    const projects = [
      { cat: "Web Design", title: "Acme Redesign", img: "Acme corporate website redesign" },
      { cat: "Branding", title: "Bloom Identity", img: "Bloom brand identity system" },
      { cat: "Mobile", title: "FitTrack App", img: "FitTrack fitness mobile application" },
      { cat: "Web Design", title: "Pulse Dashboard", img: "Pulse analytics dashboard" },
      { cat: "Illustration", title: "Nature Series", img: "Nature illustration series" },
      { cat: "Branding", title: "Spark Logo", img: "Spark startup logo design" },
    ]

    const cardIds = projects.map(() => ({
      wrap: uid(), img: uid(), body: uid(), cat: uid(), title: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Portfolio Filter Gallery"),

      [cId]: mkNode(cId, "container", sId, [headId, filtersId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "36px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, textAlign: "center",
      }, { text: "Our Portfolio", level: "h2", animation: "slide-up" }),

      [filtersId]: mkNode(filtersId, "flex", cId, catIds, {
        display: "flex", flexDirection: "row", gap: "8px", alignItems: "center",
        flexWrap: "wrap", justifyContent: "center",
      }, { animation: "slide-up", animationDelay: "100ms" }),

      [gridId]: mkNode(gridId, "grid", cId, cardIds.map((c) => c.wrap), {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "24px", width: "100%",
      }),
    }

    // Category pills
    categories.forEach((cat, i) => {
      const isActive = i === 0
      nodes[catIds[i]] = mkNode(catIds[i], "text", filtersId, [], {
        fontSize: "13px", fontWeight: "500", fontFamily: FONT,
        color: isActive ? N.textLight : N.text,
        backgroundColor: isActive ? N.text : "transparent",
        paddingTop: "6px", paddingBottom: "6px",
        paddingLeft: "16px", paddingRight: "16px",
        borderRadius: "20px", cursor: "pointer",
        borderWidth: "1px", borderStyle: "solid",
        borderColor: isActive ? N.text : N.border,
      }, { text: cat })
    })

    // Project cards
    projects.forEach((proj, i) => {
      const { wrap, img, body, cat, title } = cardIds[i]

      nodes[wrap] = mkNode(wrap, "flex", gridId, [img, body], {
        display: "flex", flexDirection: "column",
        borderRadius: "12px", overflow: "hidden",
        borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        boxShadow: N.cardShadow,
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100 + 100}ms` })

      nodes[img] = mkNode(img, "image", wrap, [], {
        width: "100%", height: "220px", borderRadius: "0px",
      }, { src: getPlaceholder("portfolio", i), alt: proj.img, objectFit: "cover" })

      nodes[body] = mkNode(body, "flex", wrap, [title, cat], {
        display: "flex", flexDirection: "column", gap: "6px",
        paddingTop: "16px", paddingBottom: "16px", paddingLeft: "16px", paddingRight: "16px",
      })

      nodes[title] = mkNode(title, "heading", body, [], {
        fontSize: "16px", fontWeight: "600", fontFamily: FONT_HEADING,
        color: N.text, lineHeight: "1.3",
      }, { text: proj.title, level: "h3" })

      nodes[cat] = mkNode(cat, "text", body, [], {
        fontSize: "12px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted,
      }, { text: proj.cat })
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_3COL
    nodes[filtersId].responsiveStyles = {
      mobile: { gap: "6px" },
    }

    // Pre-wire query loop for dynamic mode
    nodes[gridId].props.dataSource = { type: "dynamic", model: "portfolio", limit: 6, sortBy: "newest" }
    nodes[cardIds[0].img].props.variableBinding = "featured_image"
    nodes[cardIds[0].title].props.variableBinding = "title"
    nodes[cardIds[0].cat].props.variableBinding = "category"

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. Portfolio Case Study
// ============================================================

const portfolioCaseStudy: ComponentDefinition = {
  id: "comp-portfolio-case-study",
  name: "Portfolio Case Study",
  category: "portfolio",
  description: "Single case study with hero image, then 2-column layout with description and metadata",
  build: () => {
    const sId = uid(), cId = uid(), imgId = uid(), columnsId = uid()
    // Left column: description
    const leftCol = uid(), tagId = uid(), titleId = uid(), descId = uid(), desc2Id = uid(), btnId = uid()
    // Right column: metadata
    const rightCol = uid()
    const metaItems = [
      { label: "Client", value: "Acme Corporation" },
      { label: "Timeline", value: "8 weeks" },
      { label: "Role", value: "Lead Designer" },
      { label: "Tools", value: "Figma, React, Tailwind" },
      { label: "Outcome", value: "40% increase in conversions" },
    ]
    const metaIds = metaItems.map(() => ({ wrap: uid(), label: uid(), value: uid() }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Portfolio Case Study"),

      [cId]: mkNode(cId, "container", sId, [imgId, columnsId], {
        display: "flex", flexDirection: "column", maxWidth: "1080px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [imgId]: mkNode(imgId, "image", cId, [], {
        width: "100%", height: "480px", borderRadius: "16px",
      }, { src: getPlaceholder("portfolio", 0), alt: "Case study hero image showing the final product", objectFit: "cover", animation: "slide-up" }),

      [columnsId]: mkNode(columnsId, "grid", cId, [leftCol, rightCol], {
        display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "48px", width: "100%",
      }),

      // Left: Description
      [leftCol]: mkNode(leftCol, "flex", columnsId, [tagId, titleId, descId, desc2Id, btnId], {
        display: "flex", flexDirection: "column", gap: "16px",
      }),

      [tagId]: mkNode(tagId, "text", leftCol, [], {
        fontSize: "12px", fontWeight: "600", fontFamily: FONT,
        color: N.primary, textTransform: "uppercase", letterSpacing: "0.08em",
      }, { text: "Case Study" }),

      [titleId]: mkNode(titleId, "heading", leftCol, [], {
        fontSize: "32px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, lineHeight: "1.2",
      }, { text: "Acme Corporation Website Redesign", level: "h2", animation: "slide-up", animationDelay: "100ms" }),

      [descId]: mkNode(descId, "text", leftCol, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, lineHeight: "1.7",
      }, { text: "Acme Corporation needed a complete overhaul of their digital presence to better reflect their innovative products and attract a modern audience.", animation: "slide-up", animationDelay: "200ms" }),

      [desc2Id]: mkNode(desc2Id, "text", leftCol, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, lineHeight: "1.7",
      }, { text: "We redesigned their entire platform from the ground up, focusing on user experience, performance, and a clean visual language that communicates trust and professionalism.", animation: "slide-up", animationDelay: "300ms" }),

      [btnId]: mkNode(btnId, "button", leftCol, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight,
        borderRadius: "8px", whiteSpace: "nowrap", marginTop: "8px",
        width: "fit-content",
      }, { text: "View Live Site", variant: "primary", size: "md", animation: "slide-up", animationDelay: "400ms" }),

      // Right: Metadata
      [rightCol]: mkNode(rightCol, "flex", columnsId, metaIds.map((m) => m.wrap), {
        display: "flex", flexDirection: "column", gap: "20px",
        paddingTop: "8px",
      }, { animation: "slide-up", animationDelay: "200ms" }),
    }

    // Metadata items
    metaItems.forEach((meta, i) => {
      const { wrap, label, value } = metaIds[i]

      nodes[wrap] = mkNode(wrap, "flex", rightCol, [label, value], {
        display: "flex", flexDirection: "column", gap: "4px",
        paddingBottom: "16px",
        borderBottomWidth: i < metaItems.length - 1 ? "1px" : "0",
        borderStyle: "solid", borderColor: N.borderLight,
      })

      nodes[label] = mkNode(label, "text", wrap, [], {
        fontSize: "12px", fontWeight: "600", fontFamily: FONT,
        color: N.textMuted, textTransform: "uppercase", letterSpacing: "0.06em",
      }, { text: meta.label })

      nodes[value] = mkNode(value, "text", wrap, [], {
        fontSize: "15px", fontWeight: "500", fontFamily: FONT,
        color: N.text,
      }, { text: meta.value })
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[titleId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[imgId].responsiveStyles = {
      tablet: { height: "360px" },
      mobile: { height: "240px" },
    }
    nodes[columnsId].responsiveStyles = GRID_RESPONSIVE_2COL

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 4. Portfolio Project Slider
// ============================================================

const portfolioProjectSlider: ComponentDefinition = {
  id: "comp-portfolio-project-slider",
  name: "Portfolio Project Slider",
  category: "portfolio",
  description: "Horizontal marquee of project cards with image and title overlay",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), marqueeId = uid()

    const projects = [
      { title: "E-Commerce Platform", alt: "E-commerce platform project showcase" },
      { title: "SaaS Dashboard", alt: "SaaS analytics dashboard project" },
      { title: "Mobile Banking App", alt: "Mobile banking application design" },
      { title: "Brand Identity", alt: "Brand identity design project" },
      { title: "Marketing Site", alt: "Marketing website redesign project" },
      { title: "Social Platform", alt: "Social media platform design" },
    ]

    const cardIds = projects.map(() => ({
      wrap: uid(), img: uid(), overlay: uid(), title: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "0px", paddingRight: "0px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Portfolio Project Slider"),

      [cId]: mkNode(cId, "container", sId, [headId, descId, marqueeId], {
        display: "flex", flexDirection: "column", maxWidth: "100%", width: "100%",
        gap: "40px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, textAlign: "center",
        paddingLeft: "24px", paddingRight: "24px",
      }, { text: "Featured Projects", level: "h2", animation: "slide-up" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, textAlign: "center", maxWidth: "560px",
        paddingLeft: "24px", paddingRight: "24px",
      }, { text: "Scroll through our latest work across web, mobile, and brand design.", animation: "slide-up", animationDelay: "100ms" }),

      [marqueeId]: mkNode(marqueeId, "marquee", cId, cardIds.map((c) => c.wrap), {
        width: "100%", overflow: "hidden", display: "flex", alignItems: "center",
      }, {
        marqueeSpeed: "35s", marqueeDirection: "left",
        marqueePauseOnHover: true, marqueeGap: "24px",
        marqueeFade: true, marqueeFadeWidth: "80px",
        animation: "slide-up", animationDelay: "200ms",
      }),
    }

    projects.forEach((proj, i) => {
      const { wrap, img, overlay, title } = cardIds[i]

      nodes[wrap] = mkNode(wrap, "flex", marqueeId, [img, overlay], {
        display: "flex", flexDirection: "column",
        width: "340px", height: "240px",
        borderRadius: "12px", overflow: "hidden",
        position: "relative", flexShrink: 0,
      })

      nodes[img] = mkNode(img, "image", wrap, [], {
        width: "100%", height: "100%", borderRadius: "0px",
        position: "absolute", top: "0", left: "0",
      }, { src: getPlaceholder("portfolio", i), alt: proj.alt, objectFit: "cover" })

      nodes[overlay] = mkNode(overlay, "flex", wrap, [title], {
        display: "flex", flexDirection: "column", justifyContent: "flex-end",
        position: "absolute", top: "0", left: "0", width: "100%", height: "100%",
        backgroundImage: "linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.75) 100%)",
        paddingTop: "16px", paddingBottom: "20px", paddingLeft: "20px", paddingRight: "20px",
      })

      nodes[title] = mkNode(title, "heading", overlay, [], {
        fontSize: "16px", fontWeight: "600", fontFamily: FONT_HEADING,
        color: "#ffffff",
      }, { text: proj.title, level: "h4" })
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    // Pre-wire query loop for dynamic mode
    nodes[marqueeId].props.dataSource = { type: "dynamic", model: "portfolio", limit: 6, sortBy: "newest" }
    nodes[cardIds[0].img].props.variableBinding = "featured_image"
    nodes[cardIds[0].title].props.variableBinding = "title"

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 5. Portfolio Dynamic Grid — Section with heading + dynamic portfolio-grid element
// ============================================================

const portfolioDynamicGrid: ComponentDefinition = {
  id: "comp-portfolio-dynamic-grid",
  name: "Portfolio Dynamic Grid",
  category: "portfolio",
  description: "Section with heading, subtitle, and a dynamic grid of portfolio projects fetched from admin",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), gridElId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Portfolio Dynamic Grid"),

      [cId]: mkNode(cId, "container", sId, [headId, descId, gridElId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, textAlign: "center",
      }, { text: "Our Work", level: "h2", animation: "slide-up" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, textAlign: "center", maxWidth: "600px",
      }, { text: "A selection of projects that showcase our expertise and creative approach.", animation: "slide-up", animationDelay: "100ms" }),

      [gridElId]: mkNode(gridElId, "portfolio-grid", cId, [], {
        width: "100%",
      }, {
        portfolioLayout: "grid",
        portfolioLimit: 6,
        portfolioSort: "manual",
        portfolioShowDescription: true,
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 6. Portfolio Dynamic Showcase — Dark section + featured projects
// ============================================================

const portfolioDynamicShowcase: ComponentDefinition = {
  id: "comp-portfolio-dynamic-showcase",
  name: "Portfolio Dynamic Showcase",
  category: "portfolio",
  description: "Dark section showcasing featured portfolio projects from admin",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), gridElId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Portfolio Showcase"),

      [cId]: mkNode(cId, "container", sId, [headId, descId, gridElId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.textLight, textAlign: "center",
      }, { text: "Featured Projects", level: "h2", animation: "slide-up" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)",
        textAlign: "center", maxWidth: "600px",
      }, { text: "Handpicked work that represents the best of what we do.", animation: "slide-up", animationDelay: "100ms" }),

      [gridElId]: mkNode(gridElId, "portfolio-grid", cId, [], {
        width: "100%",
      }, {
        portfolioLayout: "grid",
        portfolioLimit: 3,
        portfolioSort: "manual",
        portfolioFeatured: true,
        portfolioShowDescription: true,
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Export
// ============================================================

export const portfolioComponents: ComponentDefinition[] = [
  portfolioMasonryGrid,
  portfolioFilterGallery,
  portfolioCaseStudy,
  portfolioProjectSlider,
  portfolioDynamicGrid,
  portfolioDynamicShowcase,
]
