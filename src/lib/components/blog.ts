// ============================================================
// Blog — 6 components
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, SECTION_RESPONSIVE, HEADING_RESPONSIVE, GRID_RESPONSIVE_3COL, GRID_RESPONSIVE_2COL } from "./_helpers"
import { getPlaceholder } from "@/lib/placeholder-images"

// ============================================================
// 1. Blog Featured Post
// ============================================================

const blogFeaturedPost: ComponentDefinition = {
  id: "comp-blog-featured-post",
  name: "Blog Featured Post",
  category: "blog",
  description: "Large featured blog post card with image, category badge, title, excerpt, and author row",
  build: () => {
    const sId = uid(), cId = uid(), cardId = uid()
    const imgId = uid(), bodyId = uid()
    const badgeId = uid(), titleId = uid(), excerptId = uid()
    const authorRow = uid(), avatarId = uid(), authorCol = uid(), authorName = uid(), dateId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Blog Featured Post"),

      [cId]: mkNode(cId, "container", sId, [cardId], {
        display: "flex", flexDirection: "column", maxWidth: "900px", width: "100%",
        alignItems: "center",
      }),

      [cardId]: mkNode(cardId, "flex", cId, [imgId, bodyId], {
        display: "flex", flexDirection: "column", width: "100%",
        borderRadius: "16px", overflow: "hidden",
        borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        boxShadow: N.cardShadowLg,
      }, { animation: "slide-up" }),

      [imgId]: mkNode(imgId, "image", cardId, [], {
        width: "100%", height: "400px", borderRadius: "0px",
      }, { src: getPlaceholder("blog", 0), alt: "Featured blog post cover image", objectFit: "cover" }),

      [bodyId]: mkNode(bodyId, "flex", cardId, [badgeId, titleId, excerptId, authorRow], {
        display: "flex", flexDirection: "column", gap: "16px",
        paddingTop: "32px", paddingBottom: "32px", paddingLeft: "32px", paddingRight: "32px",
      }),

      [badgeId]: mkNode(badgeId, "text", bodyId, [], {
        fontSize: "12px", fontWeight: "600", fontFamily: FONT,
        color: N.primary, textTransform: "uppercase", letterSpacing: "0.08em",
        backgroundColor: N.bgAlt, paddingTop: "4px", paddingBottom: "4px",
        paddingLeft: "10px", paddingRight: "10px", borderRadius: "4px",
        width: "fit-content",
      }, { text: "Technology" }),

      [titleId]: mkNode(titleId, "heading", bodyId, [], {
        fontSize: "28px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, lineHeight: "1.3",
      }, { text: "The Future of Web Development: Trends to Watch in 2025", level: "h2", animation: "slide-up" }),

      [excerptId]: mkNode(excerptId, "text", bodyId, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, lineHeight: "1.6",
      }, { text: "An in-depth look at the emerging technologies and methodologies that are shaping the future of how we build for the web.", animation: "slide-up", animationDelay: "100ms" }),

      [authorRow]: mkNode(authorRow, "flex", bodyId, [avatarId, authorCol], {
        display: "flex", flexDirection: "row", gap: "12px", alignItems: "center",
        marginTop: "8px",
      }),

      [avatarId]: mkNode(avatarId, "image", authorRow, [], {
        width: "40px", height: "40px", borderRadius: "50%",
      }, { src: getPlaceholder("avatar", 0), alt: "Author avatar", objectFit: "cover" }),

      [authorCol]: mkNode(authorCol, "flex", authorRow, [authorName, dateId], {
        display: "flex", flexDirection: "column", gap: "2px",
      }),

      [authorName]: mkNode(authorName, "heading", authorCol, [], {
        fontSize: "14px", fontWeight: "600", fontFamily: FONT_HEADING,
        color: N.text,
      }, { text: "Alex Johnson", level: "h4" }),

      [dateId]: mkNode(dateId, "text", authorCol, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted,
      }, { text: "Jan 15, 2025" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[titleId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[imgId].responsiveStyles = {
      tablet: { height: "300px" },
      mobile: { height: "220px" },
    }
    nodes[bodyId].responsiveStyles = {
      mobile: { paddingTop: "24px", paddingBottom: "24px", paddingLeft: "20px", paddingRight: "20px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. Blog Post Grid
// ============================================================

const blogPostGrid: ComponentDefinition = {
  id: "comp-blog-post-grid",
  name: "Blog Post Grid",
  category: "blog",
  description: "3-column grid of blog post cards with image, category, title, excerpt, and date",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), gridId = uid()

    const posts = [
      { cat: "Design", title: "Mastering Visual Hierarchy", excerpt: "Learn how to guide the eye and communicate importance through layout and typography.", date: "Feb 10, 2025" },
      { cat: "Engineering", title: "Building Scalable APIs", excerpt: "Best practices for designing robust API architectures that grow with your product.", date: "Feb 5, 2025" },
      { cat: "Product", title: "User Research That Matters", excerpt: "How to conduct meaningful research that drives real product decisions and outcomes.", date: "Jan 28, 2025" },
    ]

    const cardIds = posts.map(() => ({
      wrap: uid(), img: uid(), body: uid(), cat: uid(), title: uid(), excerpt: uid(), date: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Blog Post Grid"),

      [cId]: mkNode(cId, "container", sId, [headId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, textAlign: "center",
      }, { text: "Latest Articles", level: "h2", animation: "slide-up" }),

      [gridId]: mkNode(gridId, "grid", cId, cardIds.map((c) => c.wrap), {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "24px", width: "100%",
      }),
    }

    posts.forEach((post, i) => {
      const { wrap, img, body, cat, title, excerpt, date } = cardIds[i]

      nodes[wrap] = mkNode(wrap, "flex", gridId, [img, body], {
        display: "flex", flexDirection: "column",
        borderRadius: "12px", overflow: "hidden",
        borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        boxShadow: N.cardShadow,
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })

      nodes[img] = mkNode(img, "image", wrap, [], {
        width: "100%", height: "200px", borderRadius: "0px",
      }, { src: getPlaceholder("blog", i + 1), alt: `Blog post image: ${post.title}`, objectFit: "cover" })

      nodes[body] = mkNode(body, "flex", wrap, [cat, title, excerpt, date], {
        display: "flex", flexDirection: "column", gap: "10px",
        paddingTop: "20px", paddingBottom: "20px", paddingLeft: "20px", paddingRight: "20px",
      })

      nodes[cat] = mkNode(cat, "text", body, [], {
        fontSize: "11px", fontWeight: "600", fontFamily: FONT,
        color: N.primary, textTransform: "uppercase", letterSpacing: "0.08em",
      }, { text: post.cat })

      nodes[title] = mkNode(title, "heading", body, [], {
        fontSize: "18px", fontWeight: "600", fontFamily: FONT_HEADING,
        color: N.text, lineHeight: "1.3",
      }, { text: post.title, level: "h3" })

      nodes[excerpt] = mkNode(excerpt, "text", body, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, lineHeight: "1.6",
      }, { text: post.excerpt })

      nodes[date] = mkNode(date, "text", body, [], {
        fontSize: "12px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, marginTop: "4px",
      }, { text: post.date })
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_3COL

    // Pre-wire query loop for dynamic mode
    nodes[gridId].props.dataSource = { type: "dynamic", model: "blog", limit: 3, sortBy: "newest" }
    nodes[cardIds[0].img].props.variableBinding = "featured_image"
    nodes[cardIds[0].cat].props.variableBinding = "category"
    nodes[cardIds[0].title].props.variableBinding = "title"
    nodes[cardIds[0].excerpt].props.variableBinding = "excerpt"
    nodes[cardIds[0].date].props = { ...nodes[cardIds[0].date].props, variableBinding: "date", variableFormat: "date" }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. Blog Post List
// ============================================================

const blogPostList: ComponentDefinition = {
  id: "comp-blog-post-list",
  name: "Blog Post List",
  category: "blog",
  description: "Vertical list of blog posts with small image left and content right",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), listId = uid()

    const posts = [
      { title: "Getting Started with TypeScript", excerpt: "A comprehensive guide to TypeScript for JavaScript developers looking to level up.", date: "Mar 1, 2025" },
      { title: "Design Systems at Scale", excerpt: "How to build and maintain a design system that works across multiple products and teams.", date: "Feb 22, 2025" },
      { title: "Performance Optimization Tips", excerpt: "Practical techniques to make your web applications faster and more responsive.", date: "Feb 15, 2025" },
      { title: "The Art of Code Reviews", excerpt: "Best practices for giving and receiving constructive feedback in code reviews.", date: "Feb 8, 2025" },
    ]

    const postIds = posts.map(() => ({
      row: uid(), img: uid(), content: uid(), title: uid(), excerpt: uid(), date: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Blog Post List"),

      [cId]: mkNode(cId, "container", sId, [headId, listId], {
        display: "flex", flexDirection: "column", maxWidth: "800px", width: "100%",
        gap: "40px", alignItems: "flex-start",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text,
      }, { text: "Recent Posts", level: "h2", animation: "slide-up" }),

      [listId]: mkNode(listId, "flex", cId, postIds.map((p) => p.row), {
        display: "flex", flexDirection: "column", gap: "24px", width: "100%",
      }),
    }

    posts.forEach((post, i) => {
      const { row, img, content, title, excerpt, date } = postIds[i]

      nodes[row] = mkNode(row, "flex", listId, [img, content], {
        display: "flex", flexDirection: "row", gap: "20px", alignItems: "flex-start",
        paddingBottom: "24px",
        borderBottomWidth: i < posts.length - 1 ? "1px" : "0",
        borderStyle: "solid", borderColor: N.borderLight,
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })

      nodes[img] = mkNode(img, "image", row, [], {
        width: "160px", height: "120px", borderRadius: "8px", flexShrink: 0,
      }, { src: getPlaceholder("blog", i), alt: `Blog post image: ${post.title}`, objectFit: "cover" })

      nodes[content] = mkNode(content, "flex", row, [title, excerpt, date], {
        display: "flex", flexDirection: "column", gap: "8px",
      })

      nodes[title] = mkNode(title, "heading", content, [], {
        fontSize: "18px", fontWeight: "600", fontFamily: FONT_HEADING,
        color: N.text, lineHeight: "1.3",
      }, { text: post.title, level: "h3" })

      nodes[excerpt] = mkNode(excerpt, "text", content, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, lineHeight: "1.6",
      }, { text: post.excerpt })

      nodes[date] = mkNode(date, "text", content, [], {
        fontSize: "12px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted,
      }, { text: post.date })
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    // Make post rows stack on mobile
    postIds.forEach((p) => {
      nodes[p.row].responsiveStyles = {
        mobile: { flexDirection: "column" },
      }
      nodes[p.img].responsiveStyles = {
        mobile: { width: "100%", height: "180px" },
      }
    })

    // Pre-wire query loop for dynamic mode
    nodes[listId].props.dataSource = { type: "dynamic", model: "blog", limit: 4, sortBy: "newest" }
    nodes[postIds[0].img].props.variableBinding = "featured_image"
    nodes[postIds[0].title].props.variableBinding = "title"
    nodes[postIds[0].excerpt].props.variableBinding = "excerpt"
    nodes[postIds[0].date].props = { ...nodes[postIds[0].date].props, variableBinding: "date", variableFormat: "date" }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 4. Blog Category Filter
// ============================================================

const blogCategoryFilter: ComponentDefinition = {
  id: "comp-blog-category-filter",
  name: "Blog Category Filter",
  category: "blog",
  description: "Category filter pills at top followed by a 3-column post grid",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), filtersId = uid(), gridId = uid()

    const categories = ["All", "Design", "Engineering", "Product", "Marketing"]
    const catIds = categories.map(() => uid())

    const posts = [
      { cat: "Design", title: "Color Theory Fundamentals", excerpt: "Understanding how color affects perception and user behavior.", date: "Mar 3, 2025" },
      { cat: "Engineering", title: "Microservices Architecture", excerpt: "When and how to break your monolith into services.", date: "Feb 28, 2025" },
      { cat: "Product", title: "Metrics That Matter", excerpt: "Choosing the right KPIs to track product success.", date: "Feb 20, 2025" },
    ]

    const cardIds = posts.map(() => ({
      wrap: uid(), img: uid(), body: uid(), cat: uid(), title: uid(), excerpt: uid(), date: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Blog Category Filter"),

      [cId]: mkNode(cId, "container", sId, [headId, filtersId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "36px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, textAlign: "center",
      }, { text: "Browse by Category", level: "h2", animation: "slide-up" }),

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
        backgroundColor: isActive ? N.text : N.bgAlt,
        paddingTop: "6px", paddingBottom: "6px",
        paddingLeft: "16px", paddingRight: "16px",
        borderRadius: "20px", cursor: "pointer",
        borderWidth: isActive ? "0" : "1px", borderStyle: "solid",
        borderColor: isActive ? "transparent" : N.border,
      }, { text: cat })
    })

    // Post cards
    posts.forEach((post, i) => {
      const { wrap, img, body, cat, title, excerpt, date } = cardIds[i]

      nodes[wrap] = mkNode(wrap, "flex", gridId, [img, body], {
        display: "flex", flexDirection: "column",
        borderRadius: "12px", overflow: "hidden",
        borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        boxShadow: N.cardShadow,
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100 + 100}ms` })

      nodes[img] = mkNode(img, "image", wrap, [], {
        width: "100%", height: "200px", borderRadius: "0px",
      }, { src: getPlaceholder("blog", i + 2), alt: `Blog post image: ${post.title}`, objectFit: "cover" })

      nodes[body] = mkNode(body, "flex", wrap, [cat, title, excerpt, date], {
        display: "flex", flexDirection: "column", gap: "10px",
        paddingTop: "20px", paddingBottom: "20px", paddingLeft: "20px", paddingRight: "20px",
      })

      nodes[cat] = mkNode(cat, "text", body, [], {
        fontSize: "11px", fontWeight: "600", fontFamily: FONT,
        color: N.primary, textTransform: "uppercase", letterSpacing: "0.08em",
      }, { text: post.cat })

      nodes[title] = mkNode(title, "heading", body, [], {
        fontSize: "18px", fontWeight: "600", fontFamily: FONT_HEADING,
        color: N.text, lineHeight: "1.3",
      }, { text: post.title, level: "h3" })

      nodes[excerpt] = mkNode(excerpt, "text", body, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, lineHeight: "1.6",
      }, { text: post.excerpt })

      nodes[date] = mkNode(date, "text", body, [], {
        fontSize: "12px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, marginTop: "4px",
      }, { text: post.date })
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_3COL
    nodes[filtersId].responsiveStyles = {
      mobile: { gap: "6px" },
    }

    // Pre-wire query loop for dynamic mode
    nodes[gridId].props.dataSource = { type: "dynamic", model: "blog", limit: 3, sortBy: "newest" }
    nodes[cardIds[0].img].props.variableBinding = "featured_image"
    nodes[cardIds[0].cat].props.variableBinding = "category"
    nodes[cardIds[0].title].props.variableBinding = "title"
    nodes[cardIds[0].excerpt].props.variableBinding = "excerpt"
    nodes[cardIds[0].date].props = { ...nodes[cardIds[0].date].props, variableBinding: "date", variableFormat: "date" }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 5. Blog Author Card
// ============================================================

const blogAuthorCard: ComponentDefinition = {
  id: "comp-blog-author-card",
  name: "Blog Author Card",
  category: "blog",
  description: "Author spotlight card with large avatar, name, bio, and social links",
  build: () => {
    const sId = uid(), cId = uid(), cardId = uid()
    const avatarId = uid(), nameId = uid(), roleId = uid(), bioId = uid()
    const socialsId = uid(), ic1 = uid(), ic2 = uid(), ic3 = uid(), ic4 = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Blog Author Card"),

      [cId]: mkNode(cId, "container", sId, [cardId], {
        display: "flex", flexDirection: "column", maxWidth: "560px", width: "100%",
        alignItems: "center",
      }),

      [cardId]: mkNode(cardId, "flex", cId, [avatarId, nameId, roleId, bioId, socialsId], {
        display: "flex", flexDirection: "column", gap: "16px", alignItems: "center",
        paddingTop: "40px", paddingBottom: "40px", paddingLeft: "40px", paddingRight: "40px",
        backgroundColor: N.bg, borderRadius: "16px",
        boxShadow: N.cardShadowLg, width: "100%",
        borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
      }, { animation: "slide-up" }),

      [avatarId]: mkNode(avatarId, "image", cardId, [], {
        width: "96px", height: "96px", borderRadius: "50%",
      }, { src: getPlaceholder("avatar", 1), alt: "Author avatar", objectFit: "cover" }),

      [nameId]: mkNode(nameId, "heading", cardId, [], {
        fontSize: "24px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, textAlign: "center",
      }, { text: "Sarah Mitchell", level: "h3", animation: "slide-up", animationDelay: "100ms" }),

      [roleId]: mkNode(roleId, "text", cardId, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        color: N.primary, textAlign: "center",
      }, { text: "Senior Staff Writer", animation: "slide-up", animationDelay: "150ms" }),

      [bioId]: mkNode(bioId, "text", cardId, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, textAlign: "center", lineHeight: "1.6",
      }, { text: "Sarah writes about technology, design, and the intersection of creativity and code. With over a decade of experience in the industry, she brings unique insights to every piece.", animation: "slide-up", animationDelay: "200ms" }),

      [socialsId]: mkNode(socialsId, "flex", cardId, [ic1, ic2, ic3, ic4], {
        display: "flex", flexDirection: "row", gap: "16px", alignItems: "center",
        marginTop: "8px",
      }),

      [ic1]: mkNode(ic1, "icon", socialsId, [], {
        color: N.textMuted, cursor: "pointer",
      }, { iconName: "twitter", iconSize: 20 }),

      [ic2]: mkNode(ic2, "icon", socialsId, [], {
        color: N.textMuted, cursor: "pointer",
      }, { iconName: "linkedin", iconSize: 20 }),

      [ic3]: mkNode(ic3, "icon", socialsId, [], {
        color: N.textMuted, cursor: "pointer",
      }, { iconName: "github", iconSize: 20 }),

      [ic4]: mkNode(ic4, "icon", socialsId, [], {
        color: N.textMuted, cursor: "pointer",
      }, { iconName: "globe", iconSize: 20 }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[cardId].responsiveStyles = {
      mobile: { paddingTop: "28px", paddingBottom: "28px", paddingLeft: "24px", paddingRight: "24px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 6. Blog Related Posts
// ============================================================

const blogRelatedPosts: ComponentDefinition = {
  id: "comp-blog-related-posts",
  name: "Blog Related Posts",
  category: "blog",
  description: "Related posts section with heading and 3 horizontal post cards",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), gridId = uid()

    const posts = [
      { title: "Introduction to CSS Grid", excerpt: "A beginner-friendly guide to modern layout techniques.", date: "Feb 14, 2025" },
      { title: "React Server Components", excerpt: "Understanding the new paradigm for building React apps.", date: "Feb 10, 2025" },
      { title: "Accessibility Best Practices", excerpt: "Making your web applications inclusive for everyone.", date: "Feb 6, 2025" },
    ]

    const cardIds = posts.map(() => ({
      wrap: uid(), img: uid(), content: uid(), title: uid(), excerpt: uid(), date: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Blog Related Posts"),

      [cId]: mkNode(cId, "container", sId, [headId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "36px", alignItems: "flex-start",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "28px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text,
      }, { text: "Related Posts", level: "h2", animation: "slide-up" }),

      [gridId]: mkNode(gridId, "grid", cId, cardIds.map((c) => c.wrap), {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "24px", width: "100%",
      }),
    }

    posts.forEach((post, i) => {
      const { wrap, img, content, title, excerpt, date } = cardIds[i]

      nodes[wrap] = mkNode(wrap, "flex", gridId, [img, content], {
        display: "flex", flexDirection: "row", gap: "16px", alignItems: "flex-start",
        backgroundColor: N.bg, borderRadius: "12px",
        paddingTop: "16px", paddingBottom: "16px", paddingLeft: "16px", paddingRight: "16px",
        borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        boxShadow: N.cardShadow,
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })

      nodes[img] = mkNode(img, "image", wrap, [], {
        width: "80px", height: "80px", borderRadius: "8px", flexShrink: 0,
      }, { src: getPlaceholder("blog", i), alt: `Related post: ${post.title}`, objectFit: "cover" })

      nodes[content] = mkNode(content, "flex", wrap, [title, excerpt, date], {
        display: "flex", flexDirection: "column", gap: "6px",
      })

      nodes[title] = mkNode(title, "heading", content, [], {
        fontSize: "15px", fontWeight: "600", fontFamily: FONT_HEADING,
        color: N.text, lineHeight: "1.3",
      }, { text: post.title, level: "h4" })

      nodes[excerpt] = mkNode(excerpt, "text", content, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, lineHeight: "1.5",
      }, { text: post.excerpt })

      nodes[date] = mkNode(date, "text", content, [], {
        fontSize: "11px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted,
      }, { text: post.date })
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_3COL

    // Stack cards horizontally on mobile
    cardIds.forEach((c) => {
      nodes[c.wrap].responsiveStyles = {
        mobile: { flexDirection: "column" },
      }
      nodes[c.img].responsiveStyles = {
        mobile: { width: "100%", height: "160px" },
      }
    })

    // Pre-wire query loop for dynamic mode
    nodes[gridId].props.dataSource = { type: "dynamic", model: "blog", limit: 3, sortBy: "newest" }
    nodes[cardIds[0].img].props.variableBinding = "featured_image"
    nodes[cardIds[0].title].props.variableBinding = "title"
    nodes[cardIds[0].excerpt].props.variableBinding = "excerpt"
    nodes[cardIds[0].date].props = { ...nodes[cardIds[0].date].props, variableBinding: "date", variableFormat: "date" }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 7. Blog Dynamic Grid — Section with heading + dynamic blog-list element
// ============================================================

const blogDynamicGrid: ComponentDefinition = {
  id: "comp-blog-dynamic-grid",
  name: "Blog Dynamic Grid",
  category: "blog",
  description: "Section with heading, subtitle, and a dynamic grid of blog posts fetched from admin",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), listId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Blog Dynamic Grid"),

      [cId]: mkNode(cId, "container", sId, [headId, descId, listId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, textAlign: "center",
      }, { text: "Latest Articles", level: "h2", animation: "slide-up" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT,
        color: N.textMuted, textAlign: "center", maxWidth: "600px",
      }, { text: "Stay up to date with our latest thoughts, insights, and stories.", animation: "slide-up", animationDelay: "100ms" }),

      [listId]: mkNode(listId, "blog-list", cId, [], {
        width: "100%",
      }, {
        blogLayout: "grid",
        blogLimit: 6,
        blogSort: "newest",
        blogShowImage: true,
        blogShowExcerpt: true,
        blogShowDate: true,
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 8. Blog Dynamic Featured — Full featured post from admin
// ============================================================

const blogDynamicFeatured: ComponentDefinition = {
  id: "comp-blog-dynamic-featured",
  name: "Blog Dynamic Featured",
  category: "blog",
  description: "Display a single featured blog post with full content, fetched dynamically from admin",
  build: () => {
    const sId = uid(), cId = uid(), listId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Blog Dynamic Featured"),

      [cId]: mkNode(cId, "container", sId, [listId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        alignItems: "center",
      }),

      [listId]: mkNode(listId, "blog-list", cId, [], {
        width: "100%",
      }, {
        blogLayout: "full",
        blogLimit: 1,
        blogSort: "newest",
        blogFeatured: true,
        blogShowImage: true,
        blogShowExcerpt: true,
        blogShowDate: true,
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Export
// ============================================================

export const blogComponents: ComponentDefinition[] = [
  blogFeaturedPost,
  blogPostGrid,
  blogPostList,
  blogCategoryFilter,
  blogAuthorCard,
  blogRelatedPosts,
  blogDynamicGrid,
  blogDynamicFeatured,
]
