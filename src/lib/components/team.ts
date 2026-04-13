// ============================================================
// Team Components
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, SECTION_RESPONSIVE, HEADING_RESPONSIVE, GRID_RESPONSIVE_3COL } from "./_helpers"
import { getPlaceholder } from "@/lib/placeholder-images"

// ============================================================
// 1. Team Grid — 3-column grid of team members
// ============================================================

const teamGrid: ComponentDefinition = {
  id: "comp-team-grid",
  name: "Team Grid",
  category: "team",
  description: "3-column grid of team members with photo, name, role, and short bio",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), gridId = uid()

    const members = [
      { name: "Sarah Chen", role: "CEO & Co-Founder", bio: "Former VP of Product at a Fortune 500 company with 15 years of experience building scalable platforms." },
      { name: "Marcus Rivera", role: "CTO", bio: "Full-stack engineer and open-source contributor. Led engineering at two successful startups before joining." },
      { name: "Emily Nakamura", role: "Head of Design", bio: "Award-winning designer passionate about creating intuitive, accessible experiences for every user." },
      { name: "James Okonkwo", role: "VP of Engineering", bio: "Distributed systems expert who has scaled infrastructure to serve millions of users globally." },
      { name: "Priya Sharma", role: "Head of Marketing", bio: "Growth strategist with a track record of building brands from zero to industry leaders." },
      { name: "Alex Thompson", role: "Lead Developer", bio: "Passionate about clean code and developer experience. Core contributor to several popular frameworks." },
    ]
    const cardIds = members.map(() => ({ wrap: uid(), img: uid(), name: uid(), role: uid(), bio: uid() }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Team Grid"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Meet our team", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "The talented people behind our product who make it all possible.", animation: "slide-up", animationDelay: "100ms" }),

      [gridId]: mkNode(gridId, "grid", cId, cardIds.map((c) => c.wrap), {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "32px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_3COL

    members.forEach((m, i) => {
      const c = cardIds[i]
      nodes[c.wrap] = mkNode(c.wrap, "flex", gridId, [c.img, c.name, c.role, c.bio], {
        display: "flex", flexDirection: "column", gap: "12px", alignItems: "center",
        paddingTop: "28px", paddingBottom: "28px", paddingLeft: "24px", paddingRight: "24px",
        borderRadius: "12px", borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        backgroundColor: N.bg, textAlign: "center",
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })

      nodes[c.img] = mkNode(c.img, "image", c.wrap, [], {
        width: "100px", height: "100px", borderRadius: "50%",
        backgroundColor: N.bgAlt, flexShrink: 0,
      }, { src: getPlaceholder("team", i), alt: `Photo of ${m.name}`, objectFit: "cover" })

      nodes[c.name] = mkNode(c.name, "heading", c.wrap, [], {
        fontSize: "18px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: m.name, level: "h3" })

      nodes[c.role] = mkNode(c.role, "text", c.wrap, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT, color: N.primary,
      }, { text: m.role })

      nodes[c.bio] = mkNode(c.bio, "text", c.wrap, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.6",
      }, { text: m.bio })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. Team Cards With Social — Cards with social icon row
// ============================================================

const teamCards: ComponentDefinition = {
  id: "comp-team-cards",
  name: "Team Cards With Social",
  category: "team",
  description: "Team cards with photo, name, role, and social icon row for twitter, linkedin, and github",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), gridId = uid()

    const members = [
      { name: "Sarah Chen", role: "CEO & Co-Founder" },
      { name: "Marcus Rivera", role: "CTO" },
      { name: "Emily Nakamura", role: "Head of Design" },
      { name: "James Okonkwo", role: "VP of Engineering" },
      { name: "Priya Sharma", role: "Head of Marketing" },
      { name: "Alex Thompson", role: "Lead Developer" },
    ]
    const cardIds = members.map(() => ({
      wrap: uid(), img: uid(), name: uid(), role: uid(),
      socialRow: uid(), twitter: uid(), linkedin: uid(), github: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Team Cards With Social"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "The people behind the product", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "A diverse group of makers, thinkers, and builders passionate about great software.", animation: "slide-up", animationDelay: "100ms" }),

      [gridId]: mkNode(gridId, "grid", cId, cardIds.map((c) => c.wrap), {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "32px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_3COL

    members.forEach((m, i) => {
      const c = cardIds[i]
      nodes[c.wrap] = mkNode(c.wrap, "flex", gridId, [c.img, c.name, c.role, c.socialRow], {
        display: "flex", flexDirection: "column", gap: "12px", alignItems: "center",
        paddingTop: "32px", paddingBottom: "28px", paddingLeft: "24px", paddingRight: "24px",
        borderRadius: "12px", backgroundColor: N.bgAlt, textAlign: "center",
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })

      nodes[c.img] = mkNode(c.img, "image", c.wrap, [], {
        width: "100px", height: "100px", borderRadius: "50%",
        backgroundColor: N.bg, flexShrink: 0,
      }, { src: getPlaceholder("team", i), alt: `Photo of ${m.name}`, objectFit: "cover" })

      nodes[c.name] = mkNode(c.name, "heading", c.wrap, [], {
        fontSize: "18px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: m.name, level: "h3" })

      nodes[c.role] = mkNode(c.role, "text", c.wrap, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT, color: N.textMuted,
      }, { text: m.role })

      nodes[c.socialRow] = mkNode(c.socialRow, "flex", c.wrap, [c.twitter, c.linkedin, c.github], {
        display: "flex", flexDirection: "row", gap: "16px", alignItems: "center",
        marginTop: "4px",
      })

      nodes[c.twitter] = mkNode(c.twitter, "icon", c.socialRow, [], {
        color: N.textMuted,
      }, { iconName: "twitter", iconSize: 18 })

      nodes[c.linkedin] = mkNode(c.linkedin, "icon", c.socialRow, [], {
        color: N.textMuted,
      }, { iconName: "linkedin", iconSize: 18 })

      nodes[c.github] = mkNode(c.github, "icon", c.socialRow, [], {
        color: N.textMuted,
      }, { iconName: "github", iconSize: 18 })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. Team Minimal — Simple list with small circular photos
// ============================================================

const teamMinimal: ComponentDefinition = {
  id: "comp-team-minimal",
  name: "Team Minimal",
  category: "team",
  description: "Simple list of team members with small circular photos, name, and role inline",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), listId = uid()

    const members = [
      { name: "Sarah Chen", role: "CEO & Co-Founder" },
      { name: "Marcus Rivera", role: "CTO" },
      { name: "Emily Nakamura", role: "Head of Design" },
      { name: "James Okonkwo", role: "VP of Engineering" },
      { name: "Priya Sharma", role: "Head of Marketing" },
      { name: "Alex Thompson", role: "Lead Developer" },
    ]
    const rowIds = members.map(() => ({ row: uid(), img: uid(), textCol: uid(), name: uid(), role: uid() }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Team Minimal"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, listId], {
        display: "flex", flexDirection: "column", maxWidth: "720px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Our team", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "480px",
      }, { text: "A small but mighty team dedicated to building something great.", animation: "slide-up", animationDelay: "100ms" }),

      [listId]: mkNode(listId, "flex", cId, rowIds.map((r) => r.row), {
        display: "flex", flexDirection: "column", gap: "16px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    members.forEach((m, i) => {
      const r = rowIds[i]
      nodes[r.row] = mkNode(r.row, "flex", listId, [r.img, r.textCol], {
        display: "flex", flexDirection: "row", gap: "16px", alignItems: "center",
        paddingTop: "12px", paddingBottom: "12px", paddingLeft: "16px", paddingRight: "16px",
        borderRadius: "10px", borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 80}ms` })

      nodes[r.img] = mkNode(r.img, "image", r.row, [], {
        width: "48px", height: "48px", borderRadius: "50%",
        backgroundColor: N.bgAlt, flexShrink: 0,
      }, { src: getPlaceholder("team", i), alt: `Photo of ${m.name}`, objectFit: "cover" })

      nodes[r.textCol] = mkNode(r.textCol, "flex", r.row, [r.name, r.role], {
        display: "flex", flexDirection: "row", gap: "8px", alignItems: "baseline",
      })
      nodes[r.textCol].responsiveStyles = {
        mobile: { flexDirection: "column", gap: "2px" },
      }

      nodes[r.name] = mkNode(r.name, "heading", r.textCol, [], {
        fontSize: "16px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: m.name, level: "h3" })

      nodes[r.role] = mkNode(r.role, "text", r.textCol, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
      }, { text: m.role })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 4. Team Spotlight — Single featured team member
// ============================================================

const teamSpotlight: ComponentDefinition = {
  id: "comp-team-spotlight",
  name: "Team Spotlight",
  category: "team",
  description: "Single featured team member with large photo, name, role, bio text, and social links",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid()
    const contentRow = uid(), imgId = uid(), infoCol = uid()
    const nameId = uid(), roleId = uid(), bioId = uid()
    const socialRow = uid(), twitterId = uid(), linkedinId = uid(), githubId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Team Spotlight"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, contentRow], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Team spotlight", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "Get to know the people shaping the future of our company.", animation: "slide-up", animationDelay: "100ms" }),

      [contentRow]: mkNode(contentRow, "flex", cId, [imgId, infoCol], {
        display: "flex", flexDirection: "row", gap: "48px", alignItems: "center", width: "100%",
      }, { animation: "slide-up", animationDelay: "200ms" }),

      [imgId]: mkNode(imgId, "image", contentRow, [], {
        width: "100%", flexBasis: "40%", aspectRatio: "3/4", borderRadius: "16px",
        backgroundColor: N.bgAlt, flexShrink: 0,
      }, { src: getPlaceholder("team", 0), alt: "Featured team member photo", objectFit: "cover" }),

      [infoCol]: mkNode(infoCol, "flex", contentRow, [nameId, roleId, bioId, socialRow], {
        display: "flex", flexDirection: "column", gap: "16px", flexBasis: "60%",
      }),

      [nameId]: mkNode(nameId, "heading", infoCol, [], {
        fontSize: "28px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        lineHeight: "1.3",
      }, { text: "Sarah Chen", level: "h3" }),

      [roleId]: mkNode(roleId, "text", infoCol, [], {
        fontSize: "16px", fontWeight: "500", fontFamily: FONT, color: N.primary,
      }, { text: "CEO & Co-Founder" }),

      [bioId]: mkNode(bioId, "text", infoCol, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.7",
      }, { text: "Sarah brings over 15 years of product leadership experience to the team. Before founding our company, she served as VP of Product at a Fortune 500 technology firm where she led a team of 200+ and launched products used by millions. She is passionate about building tools that empower teams to do their best work and believes great software starts with understanding people." }),

      [socialRow]: mkNode(socialRow, "flex", infoCol, [twitterId, linkedinId, githubId], {
        display: "flex", flexDirection: "row", gap: "16px", alignItems: "center",
        marginTop: "8px",
      }),

      [twitterId]: mkNode(twitterId, "icon", socialRow, [], {
        color: N.textMuted,
      }, { iconName: "twitter", iconSize: 20 }),

      [linkedinId]: mkNode(linkedinId, "icon", socialRow, [], {
        color: N.textMuted,
      }, { iconName: "linkedin", iconSize: 20 }),

      [githubId]: mkNode(githubId, "icon", socialRow, [], {
        color: N.textMuted,
      }, { iconName: "github", iconSize: 20 }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[nameId].responsiveStyles = HEADING_RESPONSIVE.h3
    nodes[contentRow].responsiveStyles = {
      mobile: { flexDirection: "column", gap: "32px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Registry
// ============================================================

export const teamComponents: ComponentDefinition[] = [
  teamGrid,
  teamCards,
  teamMinimal,
  teamSpotlight,
]
