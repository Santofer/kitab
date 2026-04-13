// ============================================================
// Contact Components
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, SECTION_RESPONSIVE, HEADING_RESPONSIVE, GRID_RESPONSIVE_3COL } from "./_helpers"

// ============================================================
// 1. Contact Split — Left info, right form
// ============================================================

const contactSplit: ComponentDefinition = {
  id: "comp-contact-split",
  name: "Contact Split",
  category: "contact",
  description: "Two columns: left has heading, description, address, phone, and email; right has a contact form",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid()
    const splitRow = uid()
    const leftCol = uid(), leftTitle = uid(), leftDesc = uid()
    const addrRow = uid(), addrIcon = uid(), addrText = uid()
    const phoneRow = uid(), phoneIcon = uid(), phoneText = uid()
    const emailRow = uid(), emailIcon = uid(), emailText = uid()
    const rightCol = uid(), fId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Contact Split"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, splitRow], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Get in touch", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "We'd love to hear from you. Reach out and let's start a conversation.", animation: "slide-up", animationDelay: "100ms" }),

      [splitRow]: mkNode(splitRow, "flex", cId, [leftCol, rightCol], {
        display: "flex", flexDirection: "row", gap: "64px", width: "100%", alignItems: "flex-start",
      }, { animation: "slide-up", animationDelay: "200ms" }),

      // Left column — contact info
      [leftCol]: mkNode(leftCol, "flex", splitRow, [leftTitle, leftDesc, addrRow, phoneRow, emailRow], {
        display: "flex", flexDirection: "column", gap: "24px", flexBasis: "45%", flexShrink: 0,
      }),

      [leftTitle]: mkNode(leftTitle, "heading", leftCol, [], {
        fontSize: "24px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        lineHeight: "1.3",
      }, { text: "Contact information", level: "h3" }),

      [leftDesc]: mkNode(leftDesc, "text", leftCol, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.6",
      }, { text: "Fill out the form and our team will get back to you within 24 hours. You can also reach us directly using the information below." }),

      // Address
      [addrRow]: mkNode(addrRow, "flex", leftCol, [addrIcon, addrText], {
        display: "flex", flexDirection: "row", gap: "12px", alignItems: "flex-start",
      }),
      [addrIcon]: mkNode(addrIcon, "icon", addrRow, [], {
        color: N.primary, flexShrink: 0, marginTop: "2px",
      }, { iconName: "map-pin", iconSize: 20 }),
      [addrText]: mkNode(addrText, "text", addrRow, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textMuted, lineHeight: "1.5",
      }, { text: "123 Innovation Drive, San Francisco, CA 94107" }),

      // Phone
      [phoneRow]: mkNode(phoneRow, "flex", leftCol, [phoneIcon, phoneText], {
        display: "flex", flexDirection: "row", gap: "12px", alignItems: "flex-start",
      }),
      [phoneIcon]: mkNode(phoneIcon, "icon", phoneRow, [], {
        color: N.primary, flexShrink: 0, marginTop: "2px",
      }, { iconName: "phone", iconSize: 20 }),
      [phoneText]: mkNode(phoneText, "text", phoneRow, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textMuted, lineHeight: "1.5",
      }, { text: "+1 (555) 123-4567" }),

      // Email
      [emailRow]: mkNode(emailRow, "flex", leftCol, [emailIcon, emailText], {
        display: "flex", flexDirection: "row", gap: "12px", alignItems: "flex-start",
      }),
      [emailIcon]: mkNode(emailIcon, "icon", emailRow, [], {
        color: N.primary, flexShrink: 0, marginTop: "2px",
      }, { iconName: "mail", iconSize: 20 }),
      [emailText]: mkNode(emailText, "text", emailRow, [], {
        fontSize: "15px", fontWeight: "400", fontFamily: FONT, color: N.textMuted, lineHeight: "1.5",
      }, { text: "hello@example.com" }),

      // Right column — form
      [rightCol]: mkNode(rightCol, "flex", splitRow, [fId], {
        display: "flex", flexDirection: "column", flexBasis: "55%",
      }),

      [fId]: mkNode(fId, "form", rightCol, [], {
        width: "100%",
      }, {
        formLayout: "stacked",
        formFields: [
          { id: "name", type: "text", label: "Name", placeholder: "Your name", required: true },
          { id: "email", type: "email", label: "Email", placeholder: "your@email.com", required: true },
          { id: "subject", type: "text", label: "Subject", placeholder: "How can we help?", required: false },
          { id: "message", type: "textarea", label: "Message", placeholder: "Tell us more...", required: true },
        ],
        submitText: "Send Message",
        successMessage: "Thank you! We'll get back to you within 24 hours.",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[leftTitle].responsiveStyles = HEADING_RESPONSIVE.h3
    nodes[splitRow].responsiveStyles = {
      mobile: { flexDirection: "column", gap: "40px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. Contact Cards — 3 cards: email, phone, address
// ============================================================

const contactCards: ComponentDefinition = {
  id: "comp-contact-cards",
  name: "Contact Cards",
  category: "contact",
  description: "3 contact cards in a grid: email card, phone card, and address card, each with icon and text",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), gridId = uid()

    const cards = [
      { icon: "mail", title: "Email Us", detail: "hello@example.com", desc: "We respond within 24 hours on business days." },
      { icon: "phone", title: "Call Us", detail: "+1 (555) 123-4567", desc: "Monday to Friday, 9am to 6pm EST." },
      { icon: "map-pin", title: "Visit Us", detail: "123 Innovation Drive", desc: "San Francisco, CA 94107, United States." },
    ]
    const cardIds = cards.map(() => ({ wrap: uid(), iconWrap: uid(), icon: uid(), title: uid(), detail: uid(), desc: uid() }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Contact Cards"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "How to reach us", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "Choose the way that works best for you. We're here to help.", animation: "slide-up", animationDelay: "100ms" }),

      [gridId]: mkNode(gridId, "grid", cId, cardIds.map((c) => c.wrap), {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "24px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_3COL

    cards.forEach((card, i) => {
      const c = cardIds[i]
      nodes[c.wrap] = mkNode(c.wrap, "flex", gridId, [c.iconWrap, c.title, c.detail, c.desc], {
        display: "flex", flexDirection: "column", gap: "16px", alignItems: "center",
        paddingTop: "40px", paddingBottom: "40px", paddingLeft: "28px", paddingRight: "28px",
        borderRadius: "12px", borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        backgroundColor: N.bg, textAlign: "center",
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })

      nodes[c.iconWrap] = mkNode(c.iconWrap, "flex", c.wrap, [c.icon], {
        display: "flex", alignItems: "center", justifyContent: "center",
        width: "56px", height: "56px", borderRadius: "50%",
        backgroundColor: N.bgAlt,
      })

      nodes[c.icon] = mkNode(c.icon, "icon", c.iconWrap, [], {
        color: N.primary,
      }, { iconName: card.icon, iconSize: 24 })

      nodes[c.title] = mkNode(c.title, "heading", c.wrap, [], {
        fontSize: "18px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: card.title, level: "h3" })

      nodes[c.detail] = mkNode(c.detail, "text", c.wrap, [], {
        fontSize: "16px", fontWeight: "500", fontFamily: FONT, color: N.primary,
      }, { text: card.detail })

      nodes[c.desc] = mkNode(c.desc, "text", c.wrap, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.5",
      }, { text: card.desc })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. Contact Minimal — Centered heading, subtitle, simple form
// ============================================================

const contactMinimal: ComponentDefinition = {
  id: "comp-contact-minimal",
  name: "Contact Minimal",
  category: "contact",
  description: "Centered heading and subtitle with a simple contact form below",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), fId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Contact Minimal"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, fId], {
        display: "flex", flexDirection: "column", maxWidth: "640px", width: "100%",
        gap: "32px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Contact us", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "480px",
      }, { text: "Have a question or want to work together? Drop us a line and we'll respond as soon as we can.", animation: "slide-up", animationDelay: "100ms" }),

      [fId]: mkNode(fId, "form", cId, [], {
        width: "100%",
      }, {
        formLayout: "stacked",
        formFields: [
          { id: "name", type: "text", label: "Name", placeholder: "Your name", required: true },
          { id: "email", type: "email", label: "Email", placeholder: "your@email.com", required: true },
          { id: "message", type: "textarea", label: "Message", placeholder: "How can we help?", required: true },
        ],
        submitText: "Send Message",
        successMessage: "Thank you! We'll be in touch soon.",
        animation: "slide-up",
        animationDelay: "200ms",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 4. Contact Info Bar — Horizontal bar with icon+text
// ============================================================

const contactInfoBar: ComponentDefinition = {
  id: "comp-contact-info-bar",
  name: "Contact Info Bar",
  category: "contact",
  description: "Horizontal bar with icon and text for email, phone, and location",
  build: () => {
    const sId = uid(), cId = uid(), barRow = uid()

    const items = [
      { icon: "mail", text: "hello@example.com" },
      { icon: "phone", text: "+1 (555) 123-4567" },
      { icon: "map-pin", text: "San Francisco, CA" },
    ]
    const itemIds = items.map(() => ({ wrap: uid(), icon: uid(), text: uid() }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "32px", paddingBottom: "32px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Contact Info Bar"),

      [cId]: mkNode(cId, "container", sId, [barRow], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        alignItems: "center",
      }),

      [barRow]: mkNode(barRow, "flex", cId, itemIds.map((it) => it.wrap), {
        display: "flex", flexDirection: "row", gap: "48px", alignItems: "center",
        justifyContent: "center", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = {
      tablet: { paddingTop: "24px", paddingBottom: "24px" },
      mobile: { paddingTop: "20px", paddingBottom: "20px" },
    }
    nodes[barRow].responsiveStyles = {
      mobile: { flexDirection: "column", gap: "16px" },
    }

    items.forEach((item, i) => {
      const it = itemIds[i]
      nodes[it.wrap] = mkNode(it.wrap, "flex", barRow, [it.icon, it.text], {
        display: "flex", flexDirection: "row", gap: "10px", alignItems: "center",
      }, { animation: "slide-up", animationDelay: `${i * 100}ms` })

      nodes[it.icon] = mkNode(it.icon, "icon", it.wrap, [], {
        color: N.primary, flexShrink: 0,
      }, { iconName: item.icon, iconSize: 18 })

      nodes[it.text] = mkNode(it.text, "text", it.wrap, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT, color: N.text,
      }, { text: item.text })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Registry
// ============================================================

export const contactComponents: ComponentDefinition[] = [
  contactSplit,
  contactCards,
  contactMinimal,
  contactInfoBar,
]
