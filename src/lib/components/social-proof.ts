// ============================================================
// Social Proof Components — Client logos, trust badges, awards, press, social feed, counters
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, SECTION_RESPONSIVE, HEADING_RESPONSIVE, GRID_RESPONSIVE_3COL, GRID_RESPONSIVE_2COL } from "./_helpers"
import { getLogoPlaceholder } from "@/lib/placeholder-logos"

// ============================================================
// 1. Client Logos
// ============================================================

const socialClientLogos: ComponentDefinition = {
  id: "comp-social-client-logos",
  name: "Client Logos",
  category: "social-proof",
  description: "Trusted by section with grid of client logo images",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), gridId = uid()
    const logos = Array.from({ length: 8 }, () => uid())

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Client Logos"),

      [cId]: mkNode(cId, "container", sId, [headId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "text", cId, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", letterSpacing: "0.05em", textTransform: "uppercase",
      }, { text: "Trusted by innovative companies worldwide", animation: "slide-up" }),

      [gridId]: mkNode(gridId, "grid", cId, logos, {
        display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "32px", width: "100%",
        alignItems: "center", justifyItems: "center",
      }, { animation: "slide-up", animationDelay: "100ms" }),
    }

    logos.forEach((id, i) => {
      nodes[id] = mkNode(id, "image", gridId, [], {
        width: "120px", height: "48px", opacity: 0.4,
        borderRadius: "4px",
      }, { src: getLogoPlaceholder(i), alt: "Client logo", objectFit: "contain" })
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "repeat(4, 1fr)", gap: "24px" },
      mobile: { gridTemplateColumns: "repeat(2, 1fr)", gap: "24px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. Trust Badges
// ============================================================

const socialTrustBadges: ComponentDefinition = {
  id: "comp-social-trust-badges",
  name: "Trust Badges",
  category: "social-proof",
  description: "Row of trust badges with icons and labels",
  build: () => {
    const sId = uid(), cId = uid(), rowId = uid()
    const badges = [
      { icon: "truck", label: "Free Shipping" },
      { icon: "shield-check", label: "Money Back Guarantee" },
      { icon: "clock", label: "24/7 Support" },
      { icon: "lock", label: "Secure Payment" },
    ]
    const badgeIds = badges.map(() => ({ wrap: uid(), iconId: uid(), text: uid() }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "48px", paddingBottom: "48px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Trust Badges"),

      [cId]: mkNode(cId, "container", sId, [rowId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
      }),

      [rowId]: mkNode(rowId, "flex", cId, badgeIds.map((b) => b.wrap), {
        display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "center",
        width: "100%", gap: "24px",
      }),
    }

    badges.forEach((badge, i) => {
      const { wrap, iconId, text } = badgeIds[i]
      nodes[wrap] = mkNode(wrap, "flex", rowId, [iconId, text], {
        display: "flex", flexDirection: "column", alignItems: "center", gap: "12px",
        flex: "1",
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })
      nodes[iconId] = mkNode(iconId, "icon", wrap, [], {
        color: N.text,
      }, { iconName: badge.icon, iconSize: 28 })
      nodes[text] = mkNode(text, "text", wrap, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT, color: N.text,
        textAlign: "center",
      }, { text: badge.label })
    })

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "36px", paddingBottom: "36px" },
      mobile: { paddingTop: "32px", paddingBottom: "32px" },
    }
    nodes[rowId].responsiveStyles = {
      tablet: { flexWrap: "wrap", gap: "24px" },
      mobile: { flexDirection: "column", gap: "24px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. Awards Showcase
// ============================================================

const socialAwards: ComponentDefinition = {
  id: "comp-social-awards",
  name: "Awards Showcase",
  category: "social-proof",
  description: "Awards section with heading and 4-column award grid",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), gridId = uid()
    const awards = [
      { name: "Best Design", year: "2024" },
      { name: "Innovation Award", year: "2024" },
      { name: "Top Startup", year: "2023" },
      { name: "Excellence in UX", year: "2023" },
    ]
    const awardIds = awards.map(() => ({ wrap: uid(), iconId: uid(), name: uid(), year: uid() }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Awards"),

      [cId]: mkNode(cId, "container", sId, [headId, descId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: "Award-Winning Work", level: "h2", animation: "slide-up" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "Recognized by industry leaders for design, innovation, and user experience.", animation: "slide-up", animationDelay: "100ms" }),

      [gridId]: mkNode(gridId, "grid", cId, awardIds.map((a) => a.wrap), {
        display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "24px", width: "100%",
      }),
    }

    awards.forEach((award, i) => {
      const { wrap, iconId, name, year } = awardIds[i]
      nodes[wrap] = mkNode(wrap, "flex", gridId, [iconId, name, year], {
        display: "flex", flexDirection: "column", alignItems: "center", gap: "12px",
        paddingTop: "32px", paddingBottom: "32px", paddingLeft: "16px", paddingRight: "16px",
        borderRadius: "12px", borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })
      nodes[iconId] = mkNode(iconId, "icon", wrap, [], {
        color: N.primary,
      }, { iconName: "award", iconSize: 36 })
      nodes[name] = mkNode(name, "heading", wrap, [], {
        fontSize: "16px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: award.name, level: "h4" })
      nodes[year] = mkNode(year, "text", wrap, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
      }, { text: award.year })
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "1fr 1fr" },
      mobile: { gridTemplateColumns: "1fr 1fr" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 4. Press Mentions
// ============================================================

const socialPressMentions: ComponentDefinition = {
  id: "comp-social-press-mentions",
  name: "Press Mentions",
  category: "social-proof",
  description: "As Seen In section with press logos and a pull-quote",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), logosRow = uid()
    const logos = Array.from({ length: 5 }, () => uid())
    const quoteId = uid(), quoteText = uid(), quoteSource = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Press Mentions"),

      [cId]: mkNode(cId, "container", sId, [headId, logosRow, quoteId], {
        display: "flex", flexDirection: "column", maxWidth: "960px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "text", cId, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", letterSpacing: "0.05em", textTransform: "uppercase",
      }, { text: "As Seen In", animation: "slide-up" }),

      [logosRow]: mkNode(logosRow, "flex", cId, logos, {
        display: "flex", flexDirection: "row", gap: "48px", alignItems: "center",
        justifyContent: "center", flexWrap: "wrap",
      }, { animation: "slide-up", animationDelay: "100ms" }),

      [quoteId]: mkNode(quoteId, "flex", cId, [quoteText, quoteSource], {
        display: "flex", flexDirection: "column", gap: "16px", alignItems: "center",
        paddingTop: "32px", borderTopWidth: "1px", borderTopStyle: "solid", borderTopColor: N.borderLight,
        width: "100%",
      }, { animation: "slide-up", animationDelay: "200ms" }),

      [quoteText]: mkNode(quoteText, "text", quoteId, [], {
        fontSize: "20px", fontWeight: "400", fontFamily: FONT, color: N.text,
        textAlign: "center", lineHeight: "1.6", fontStyle: "italic", maxWidth: "640px",
      }, { text: '"One of the most innovative platforms we have seen this year. A game-changer for modern teams."' }),

      [quoteSource]: mkNode(quoteSource, "text", quoteId, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT, color: N.textMuted,
        textAlign: "center",
      }, { text: "— TechReview Magazine" }),
    }

    logos.forEach((id, i) => {
      nodes[id] = mkNode(id, "image", logosRow, [], {
        width: "100px", height: "32px", opacity: 0.4,
        borderRadius: "4px",
      }, { src: getLogoPlaceholder(i + 4), alt: "Press logo", objectFit: "contain" })
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[logosRow].responsiveStyles = {
      mobile: { gap: "24px" },
    }
    nodes[quoteText].responsiveStyles = {
      mobile: { fontSize: "17px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 5. Social Feed
// ============================================================

const socialSocialFeed: ComponentDefinition = {
  id: "comp-social-feed",
  name: "Social Feed",
  category: "social-proof",
  description: "3-column grid of social-style quote cards with usernames",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), gridId = uid()
    const posts = [
      { quote: "Just switched to this platform and I am blown away. The speed is incredible.", user: "@sarah_dev" },
      { quote: "Our team productivity went up 40% in the first month. Not exaggerating.", user: "@mike_ops" },
      { quote: "Finally a tool that gets out of the way and lets you build. Highly recommend.", user: "@design_jess" },
    ]
    const postIds = posts.map(() => ({ card: uid(), quoteIcon: uid(), text: uid(), user: uid() }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Social Feed"),

      [cId]: mkNode(cId, "container", sId, [headId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: "What People Are Saying", level: "h2", animation: "slide-up" }),

      [gridId]: mkNode(gridId, "grid", cId, postIds.map((p) => p.card), {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "24px", width: "100%",
      }),
    }

    posts.forEach((post, i) => {
      const { card, quoteIcon, text, user } = postIds[i]
      nodes[card] = mkNode(card, "flex", gridId, [quoteIcon, text, user], {
        display: "flex", flexDirection: "column", gap: "16px",
        paddingTop: "24px", paddingBottom: "24px", paddingLeft: "24px", paddingRight: "24px",
        borderRadius: "12px", borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        backgroundColor: N.bg,
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })
      nodes[quoteIcon] = mkNode(quoteIcon, "icon", card, [], {
        color: N.borderLight,
      }, { iconName: "message-circle", iconSize: 24 })
      nodes[text] = mkNode(text, "text", card, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.text,
        lineHeight: "1.6", flex: "1",
      }, { text: post.quote })
      nodes[user] = mkNode(user, "text", card, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT, color: N.textMuted,
      }, { text: post.user })
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_3COL

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 6. Counter Row
// ============================================================

const socialCounterRow: ComponentDefinition = {
  id: "comp-social-counter-row",
  name: "Counter Row",
  category: "social-proof",
  description: "Row of 4 animated counters with labels",
  build: () => {
    const sId = uid(), cId = uid(), gridId = uid()
    const stats = [
      { target: 10000, suffix: "+", label: "Customers Served" },
      { target: 500, suffix: "+", label: "Projects Completed" },
      { target: 12, suffix: "+", label: "Years Experience" },
      { target: 50, suffix: "+", label: "Team Members" },
    ]
    const statIds = stats.map(() => ({ wrap: uid(), counter: uid(), label: uid() }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgDark, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Counter Row"),

      [cId]: mkNode(cId, "container", sId, [gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
      }),

      [gridId]: mkNode(gridId, "grid", cId, statIds.map((s) => s.wrap), {
        display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "24px", width: "100%",
      }),
    }

    stats.forEach((stat, i) => {
      const { wrap, counter, label } = statIds[i]
      nodes[wrap] = mkNode(wrap, "flex", gridId, [counter, label], {
        display: "flex", flexDirection: "column", alignItems: "center", gap: "8px",
        paddingTop: "24px", paddingBottom: "24px",
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })
      nodes[counter] = mkNode(counter, "counter", wrap, [], {
        fontSize: "48px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.textLight, textAlign: "center",
      }, { counterTarget: stat.target, counterSuffix: stat.suffix, counterDuration: 2000, counterPrefix: "" })
      nodes[counter].responsiveStyles = {
        tablet: { fontSize: "40px" },
        mobile: { fontSize: "36px" },
      }
      nodes[label] = mkNode(label, "text", wrap, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        color: "color-mix(in srgb, var(--background, #fafafa) 65%, transparent)",
        textAlign: "center", textTransform: "uppercase", letterSpacing: "0.05em",
      }, { text: stat.label })
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[gridId].responsiveStyles = {
      tablet: { gridTemplateColumns: "1fr 1fr" },
      mobile: { gridTemplateColumns: "1fr 1fr" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Registry
// ============================================================

export const socialProofComponents: ComponentDefinition[] = [
  socialClientLogos,
  socialTrustBadges,
  socialAwards,
  socialPressMentions,
  socialSocialFeed,
  socialCounterRow,
]
