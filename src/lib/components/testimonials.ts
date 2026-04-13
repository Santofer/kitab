// ============================================================
// Testimonial Components
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, collect, SECTION_RESPONSIVE, HEADING_RESPONSIVE, GRID_RESPONSIVE_3COL, GRID_RESPONSIVE_2COL } from "./_helpers"
import { getPlaceholder } from "@/lib/placeholder-images"
import { getLogoPlaceholder } from "@/lib/placeholder-logos"

// ============================================================
// 1. Single Testimonial — Large centered quote with avatar
// ============================================================

const testimonialSingle: ComponentDefinition = {
  id: "comp-testimonial-single",
  name: "Single Testimonial",
  category: "testimonials",
  description: "Large single testimonial with centered quote, avatar, and attribution",
  build: () => {
    const sId = uid(), cId = uid()
    const quoteIconId = uid(), quoteId = uid(), avatarId = uid(), authorCol = uid(), nameId = uid(), roleId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Single Testimonial"),

      [cId]: mkNode(cId, "container", sId, [quoteIconId, quoteId, avatarId, authorCol], {
        display: "flex", flexDirection: "column", maxWidth: "720px", width: "100%",
        gap: "32px", alignItems: "center",
      }),

      [quoteIconId]: mkNode(quoteIconId, "icon", cId, [], {
        color: N.textMuted, opacity: 0.3,
      }, { iconName: "quote", iconSize: 48, animation: "slide-up" }),

      [quoteId]: mkNode(quoteId, "text", cId, [], {
        fontSize: "24px", fontWeight: "400", fontFamily: FONT, color: N.text,
        textAlign: "center", lineHeight: "1.6", fontStyle: "italic",
      }, { text: '"This product completely transformed how our team collaborates. The speed, reliability, and intuitive design are truly in a league of their own."', animation: "slide-up", animationDelay: "100ms" }),

      [avatarId]: mkNode(avatarId, "image", cId, [], {
        width: "64px", height: "64px", borderRadius: "50%",
      }, { src: getPlaceholder("avatar", 0), alt: "Testimonial author avatar", objectFit: "cover", animation: "slide-up", animationDelay: "200ms" }),

      [authorCol]: mkNode(authorCol, "flex", cId, [nameId, roleId], {
        display: "flex", flexDirection: "column", gap: "4px", alignItems: "center",
      }, { animation: "slide-up", animationDelay: "300ms" }),

      [nameId]: mkNode(nameId, "heading", authorCol, [], {
        fontSize: "16px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: "Sarah Chen", level: "h4" }),

      [roleId]: mkNode(roleId, "text", authorCol, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center",
      }, { text: "CEO, TechCorp" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[quoteId].responsiveStyles = {
      tablet: { fontSize: "20px" },
      mobile: { fontSize: "18px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. Testimonial Grid — 3-column grid with star ratings
// ============================================================

const testimonialGrid: ComponentDefinition = {
  id: "comp-testimonial-grid",
  name: "Testimonial Grid",
  category: "testimonials",
  description: "3-column grid of testimonial cards with star ratings",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), gridId = uid()

    const testimonials = [
      { quote: "An incredible tool that has saved our team hours every week. The interface is intuitive and the results speak for themselves.", name: "Alex Rivera", role: "Product Manager, Acme Inc." },
      { quote: "We switched six months ago and haven't looked back. Customer support is fantastic and the product keeps getting better.", name: "Priya Sharma", role: "CTO, CloudScale" },
      { quote: "The best investment we've made this year. It integrates seamlessly with our existing workflow and the ROI is undeniable.", name: "Marcus Lee", role: "Director of Ops, Vertex" },
    ]
    const cardIds = testimonials.map(() => ({
      wrap: uid(), starsRow: uid(), quote: uid(), authorRow: uid(), avatar: uid(), authorCol: uid(), name: uid(), role: uid(),
      s1: uid(), s2: uid(), s3: uid(), s4: uid(), s5: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Testimonial Grid"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: "Loved by teams everywhere", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "See what our customers have to say about their experience.", animation: "slide-up", animationDelay: "100ms" }),

      [gridId]: mkNode(gridId, "grid", cId, cardIds.map((c) => c.wrap), {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "24px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_3COL

    testimonials.forEach((t, i) => {
      const c = cardIds[i]
      nodes[c.wrap] = mkNode(c.wrap, "flex", gridId, [c.starsRow, c.quote, c.authorRow], {
        display: "flex", flexDirection: "column", gap: "20px",
        paddingTop: "28px", paddingBottom: "28px", paddingLeft: "28px", paddingRight: "28px",
        borderRadius: "12px", borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        backgroundColor: N.bg,
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })

      // Star rating row
      const starIds = [c.s1, c.s2, c.s3, c.s4, c.s5]
      nodes[c.starsRow] = mkNode(c.starsRow, "flex", c.wrap, starIds, {
        display: "flex", flexDirection: "row", gap: "2px", alignItems: "center",
      })
      starIds.forEach((starId) => {
        nodes[starId] = mkNode(starId, "icon", c.starsRow, [], {
          color: "#F59E0B",
        }, { iconName: "star", iconSize: 16 })
      })

      nodes[c.quote] = mkNode(c.quote, "text", c.wrap, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.text,
        lineHeight: "1.7",
      }, { text: `"${t.quote}"` })

      nodes[c.authorRow] = mkNode(c.authorRow, "flex", c.wrap, [c.avatar, c.authorCol], {
        display: "flex", flexDirection: "row", gap: "12px", alignItems: "center",
        marginTop: "auto",
      })

      nodes[c.avatar] = mkNode(c.avatar, "image", c.authorRow, [], {
        width: "40px", height: "40px", borderRadius: "50%",
      }, { src: getPlaceholder("avatar", i), alt: `${t.name} avatar`, objectFit: "cover" })

      nodes[c.authorCol] = mkNode(c.authorCol, "flex", c.authorRow, [c.name, c.role], {
        display: "flex", flexDirection: "column", gap: "2px",
      })

      nodes[c.name] = mkNode(c.name, "heading", c.authorCol, [], {
        fontSize: "14px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: t.name, level: "h4" })

      nodes[c.role] = mkNode(c.role, "text", c.authorCol, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
      }, { text: t.role })
    })

    // Pre-wire query loop for dynamic mode
    nodes[gridId].props.dataSource = { type: "dynamic", model: "testimonials", limit: 3, sortBy: "newest" }
    const c0 = cardIds[0]
    nodes[c0.quote].props.variableBinding = "excerpt"
    nodes[c0.avatar].props.variableBinding = "featured_image"
    nodes[c0.name].props.variableBinding = "title"
    nodes[c0.role].props.variableBinding = "person_role"

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. Testimonial Carousel — Marquee scrolling cards
// ============================================================

const testimonialCarousel: ComponentDefinition = {
  id: "comp-testimonial-carousel",
  name: "Testimonial Carousel",
  category: "testimonials",
  description: "Horizontally scrolling marquee of testimonial cards",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), marqueeId = uid()

    const testimonials = [
      { quote: "A game-changer for our workflow. Highly recommend to any growing team.", name: "Jordan Kim", role: "Engineering Lead" },
      { quote: "The support team is outstanding and the product just works. Five stars.", name: "Emily Chen", role: "VP of Marketing" },
      { quote: "We saw a 40% improvement in productivity within the first month of use.", name: "David Okafor", role: "Operations Director" },
      { quote: "Beautifully designed and incredibly powerful under the hood.", name: "Lisa Andersen", role: "Design Director" },
      { quote: "Finally a tool that our entire team actually enjoys using every day.", name: "Raj Patel", role: "Founder, StartupXYZ" },
      { quote: "Setup took minutes, not days. The onboarding experience is world-class.", name: "Sophie Martin", role: "Product Lead" },
    ]
    const cardIds = testimonials.map(() => ({
      wrap: uid(), quote: uid(), authorRow: uid(), avatar: uid(), authorCol: uid(), name: uid(), role: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Testimonial Carousel"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, marqueeId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: "What our customers say", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "Don\u2019t just take our word for it \u2014 hear from the teams using it daily.", animation: "slide-up", animationDelay: "100ms" }),

      [marqueeId]: mkNode(marqueeId, "marquee", cId, cardIds.map((c) => c.wrap), {
        width: "100%", overflow: "hidden", display: "flex", alignItems: "center",
      }, { marqueeSpeed: "35s", marqueeDirection: "left", marqueePauseOnHover: true, marqueeGap: "24px", marqueeFade: true, marqueeFadeWidth: "60px", animation: "slide-up", animationDelay: "200ms" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    testimonials.forEach((t, i) => {
      const c = cardIds[i]
      nodes[c.wrap] = mkNode(c.wrap, "flex", marqueeId, [c.quote, c.authorRow], {
        display: "flex", flexDirection: "column", gap: "20px",
        paddingTop: "24px", paddingBottom: "24px", paddingLeft: "24px", paddingRight: "24px",
        borderRadius: "12px", borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        backgroundColor: N.bg, minWidth: "320px", maxWidth: "360px",
      })

      nodes[c.quote] = mkNode(c.quote, "text", c.wrap, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.text,
        lineHeight: "1.7",
      }, { text: `"${t.quote}"` })

      nodes[c.authorRow] = mkNode(c.authorRow, "flex", c.wrap, [c.avatar, c.authorCol], {
        display: "flex", flexDirection: "row", gap: "12px", alignItems: "center",
        marginTop: "auto",
      })

      nodes[c.avatar] = mkNode(c.avatar, "image", c.authorRow, [], {
        width: "36px", height: "36px", borderRadius: "50%",
      }, { src: getPlaceholder("avatar", i), alt: `${t.name} avatar`, objectFit: "cover" })

      nodes[c.authorCol] = mkNode(c.authorCol, "flex", c.authorRow, [c.name, c.role], {
        display: "flex", flexDirection: "column", gap: "2px",
      })

      nodes[c.name] = mkNode(c.name, "heading", c.authorCol, [], {
        fontSize: "14px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: t.name, level: "h4" })

      nodes[c.role] = mkNode(c.role, "text", c.authorCol, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
      }, { text: t.role })
    })

    // Pre-wire query loop for dynamic mode
    nodes[marqueeId].props.dataSource = { type: "dynamic", model: "testimonials", limit: 6, sortBy: "newest" }
    const tc0 = cardIds[0]
    nodes[tc0.quote].props.variableBinding = "excerpt"
    nodes[tc0.avatar].props.variableBinding = "featured_image"
    nodes[tc0.name].props.variableBinding = "title"
    nodes[tc0.role].props.variableBinding = "person_role"

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 4. Testimonial Rating — Rating number, stars, count, quote
// ============================================================

const testimonialRating: ComponentDefinition = {
  id: "comp-testimonial-rating",
  name: "Testimonial Rating",
  category: "testimonials",
  description: "Large rating number with stars, review count, and a featured quote",
  build: () => {
    const sId = uid(), cId = uid()
    const ratingNum = uid(), starsRow = uid(), reviewCount = uid()
    const divId = uid(), quoteId = uid(), authorRow = uid(), avatarId = uid(), authorCol = uid(), nameId = uid(), roleId = uid()
    const s1 = uid(), s2 = uid(), s3 = uid(), s4 = uid(), s5 = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Testimonial Rating"),

      [cId]: mkNode(cId, "container", sId, [ratingNum, starsRow, reviewCount, divId, quoteId, authorRow], {
        display: "flex", flexDirection: "column", maxWidth: "640px", width: "100%",
        gap: "16px", alignItems: "center",
      }),

      [ratingNum]: mkNode(ratingNum, "heading", cId, [], {
        fontSize: "64px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1",
      }, { text: "4.9", level: "h2", animation: "slide-up" }),

      [starsRow]: mkNode(starsRow, "flex", cId, [s1, s2, s3, s4, s5], {
        display: "flex", flexDirection: "row", gap: "4px", alignItems: "center",
      }, { animation: "slide-up", animationDelay: "100ms" }),

      [s1]: mkNode(s1, "icon", starsRow, [], { color: "#F59E0B" }, { iconName: "star", iconSize: 24 }),
      [s2]: mkNode(s2, "icon", starsRow, [], { color: "#F59E0B" }, { iconName: "star", iconSize: 24 }),
      [s3]: mkNode(s3, "icon", starsRow, [], { color: "#F59E0B" }, { iconName: "star", iconSize: 24 }),
      [s4]: mkNode(s4, "icon", starsRow, [], { color: "#F59E0B" }, { iconName: "star", iconSize: 24 }),
      [s5]: mkNode(s5, "icon", starsRow, [], { color: "#F59E0B" }, { iconName: "star", iconSize: 24 }),

      [reviewCount]: mkNode(reviewCount, "text", cId, [], {
        fontSize: "16px", fontWeight: "500", fontFamily: FONT, color: N.textMuted,
        textAlign: "center",
      }, { text: "Based on 2,847 reviews", animation: "slide-up", animationDelay: "200ms" }),

      [divId]: mkNode(divId, "divider", cId, [], {
        width: "60px", marginTop: "16px", marginBottom: "16px",
      }, { dividerStyle: "solid" }),

      [quoteId]: mkNode(quoteId, "text", cId, [], {
        fontSize: "20px", fontWeight: "400", fontFamily: FONT, color: N.text,
        textAlign: "center", lineHeight: "1.6", fontStyle: "italic",
      }, { text: '"Hands down the best tool we\u2019ve adopted this year. The entire team noticed the difference from day one."', animation: "slide-up", animationDelay: "300ms" }),

      [authorRow]: mkNode(authorRow, "flex", cId, [avatarId, authorCol], {
        display: "flex", flexDirection: "row", gap: "12px", alignItems: "center",
        marginTop: "8px",
      }, { animation: "slide-up", animationDelay: "400ms" }),

      [avatarId]: mkNode(avatarId, "image", authorRow, [], {
        width: "40px", height: "40px", borderRadius: "50%",
      }, { src: getPlaceholder("avatar", 1), alt: "Featured reviewer avatar", objectFit: "cover" }),

      [authorCol]: mkNode(authorCol, "flex", authorRow, [nameId, roleId], {
        display: "flex", flexDirection: "column", gap: "2px",
      }),

      [nameId]: mkNode(nameId, "heading", authorCol, [], {
        fontSize: "14px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: "Michael Torres", level: "h4" }),

      [roleId]: mkNode(roleId, "text", authorCol, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
      }, { text: "Head of Product, Streamline" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[ratingNum].responsiveStyles = {
      tablet: { fontSize: "52px" },
      mobile: { fontSize: "44px" },
    }
    nodes[quoteId].responsiveStyles = {
      mobile: { fontSize: "17px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 5. Testimonial Logo Quote — Company logo, quote, author
// ============================================================

const testimonialLogoQuote: ComponentDefinition = {
  id: "comp-testimonial-logo-quote",
  name: "Testimonial Logo Quote",
  category: "testimonials",
  description: "Company logo with large italic quote and author attribution",
  build: () => {
    const sId = uid(), cId = uid()
    const logoId = uid(), quoteId = uid(), divId = uid(), nameId = uid(), roleId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Testimonial Logo Quote"),

      [cId]: mkNode(cId, "container", sId, [logoId, quoteId, divId, nameId, roleId], {
        display: "flex", flexDirection: "column", maxWidth: "720px", width: "100%",
        gap: "24px", alignItems: "center",
      }),

      [logoId]: mkNode(logoId, "image", cId, [], {
        width: "auto", height: "36px", opacity: 0.6,
      }, { src: getLogoPlaceholder(0), alt: "Company logo", objectFit: "contain", animation: "slide-up" }),

      [quoteId]: mkNode(quoteId, "text", cId, [], {
        fontSize: "28px", fontWeight: "400", fontFamily: FONT, color: N.text,
        textAlign: "center", lineHeight: "1.5", fontStyle: "italic",
      }, { text: '"Switching to this platform was the single best decision we made all year. Our team is faster, happier, and more aligned than ever before."', animation: "slide-up", animationDelay: "100ms" }),

      [divId]: mkNode(divId, "divider", cId, [], {
        width: "40px",
      }, { dividerStyle: "solid" }),

      [nameId]: mkNode(nameId, "heading", cId, [], {
        fontSize: "16px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: "Anna Kowalski", level: "h4", animation: "slide-up", animationDelay: "200ms" }),

      [roleId]: mkNode(roleId, "text", cId, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center",
      }, { text: "VP of Engineering, Nexus Labs", animation: "slide-up", animationDelay: "300ms" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[quoteId].responsiveStyles = {
      tablet: { fontSize: "24px" },
      mobile: { fontSize: "20px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 6. Testimonial Video — Video left, text testimonials right
// ============================================================

const testimonialVideo: ComponentDefinition = {
  id: "comp-testimonial-video",
  name: "Testimonial Video",
  category: "testimonials",
  description: "Large video testimonial on the left with text testimonials stacked on the right",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), gridId = uid()
    const videoCol = uid(), videoId = uid(), videoCaption = uid(), videoName = uid(), videoRole = uid()

    const textCards = [
      { quote: "The onboarding was seamless. We were up and running in under an hour.", name: "Tom Barrett", role: "CTO, Launchpad" },
      { quote: "Reliable, fast, and beautifully designed. Everything we needed.", name: "Nina Alvarez", role: "Head of Design, Prism" },
    ]
    const textCardIds = textCards.map(() => ({
      wrap: uid(), quote: uid(), authorRow: uid(), avatar: uid(), authorCol: uid(), name: uid(), role: uid(),
    }))
    const rightCol = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Testimonial Video"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: "Hear from our customers", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "Real stories from real teams using our platform every day.", animation: "slide-up", animationDelay: "100ms" }),

      [gridId]: mkNode(gridId, "grid", cId, [videoCol, rightCol], {
        display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", width: "100%", alignItems: "stretch",
      }),

      // Left: Video + caption
      [videoCol]: mkNode(videoCol, "flex", gridId, [videoId, videoCaption], {
        display: "flex", flexDirection: "column", gap: "16px",
      }, { animation: "slide-up", animationDelay: "200ms" }),

      [videoId]: mkNode(videoId, "video", videoCol, [], {
        width: "100%", aspectRatio: "16/9", borderRadius: "12px", overflow: "hidden",
      }, { videoUrl: "", videoType: "youtube" }),

      [videoCaption]: mkNode(videoCaption, "flex", videoCol, [videoName, videoRole], {
        display: "flex", flexDirection: "column", gap: "2px",
      }),

      [videoName]: mkNode(videoName, "heading", videoCaption, [], {
        fontSize: "15px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: "James Cooper", level: "h4" }),

      [videoRole]: mkNode(videoRole, "text", videoCaption, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
      }, { text: "Founder, BuildRight" }),

      // Right column
      [rightCol]: mkNode(rightCol, "flex", gridId, textCardIds.map((c) => c.wrap), {
        display: "flex", flexDirection: "column", gap: "24px",
      }, { animation: "slide-up", animationDelay: "300ms" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_2COL

    textCards.forEach((t, i) => {
      const c = textCardIds[i]
      nodes[c.wrap] = mkNode(c.wrap, "flex", rightCol, [c.quote, c.authorRow], {
        display: "flex", flexDirection: "column", gap: "16px",
        paddingTop: "24px", paddingBottom: "24px", paddingLeft: "24px", paddingRight: "24px",
        borderRadius: "12px", borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        backgroundColor: N.bg, flexGrow: 1,
      })

      nodes[c.quote] = mkNode(c.quote, "text", c.wrap, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.text,
        lineHeight: "1.7",
      }, { text: `"${t.quote}"` })

      nodes[c.authorRow] = mkNode(c.authorRow, "flex", c.wrap, [c.avatar, c.authorCol], {
        display: "flex", flexDirection: "row", gap: "12px", alignItems: "center",
        marginTop: "auto",
      })

      nodes[c.avatar] = mkNode(c.avatar, "image", c.authorRow, [], {
        width: "36px", height: "36px", borderRadius: "50%",
      }, { src: getPlaceholder("avatar", i), alt: `${t.name} avatar`, objectFit: "cover" })

      nodes[c.authorCol] = mkNode(c.authorCol, "flex", c.authorRow, [c.name, c.role], {
        display: "flex", flexDirection: "column", gap: "2px",
      })

      nodes[c.name] = mkNode(c.name, "heading", c.authorCol, [], {
        fontSize: "14px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: t.name, level: "h4" })

      nodes[c.role] = mkNode(c.role, "text", c.authorCol, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
      }, { text: t.role })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Registry
// ============================================================

export const testimonialsComponents: ComponentDefinition[] = [
  testimonialSingle,
  testimonialGrid,
  testimonialCarousel,
  testimonialRating,
  testimonialLogoQuote,
  testimonialVideo,
]
