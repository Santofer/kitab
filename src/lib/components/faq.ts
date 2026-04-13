// ============================================================
// FAQ Components — Using native accordion element
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, SECTION_RESPONSIVE, HEADING_RESPONSIVE } from "./_helpers"

// ============================================================
// 1. FAQ Simple — Section heading + accordion
// ============================================================

const faqSimple: ComponentDefinition = {
  id: "comp-faq-simple",
  name: "FAQ Simple",
  category: "faq",
  description: "Section heading with a collapsible accordion of Q&A pairs",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), accordionId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "FAQ Simple"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, accordionId], {
        display: "flex", flexDirection: "column", maxWidth: "720px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Frequently Asked Questions", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "520px",
      }, { text: "Find answers to the most common questions about our platform.", animation: "slide-up", animationDelay: "100ms" }),

      [accordionId]: mkNode(accordionId, "accordion", cId, [], {
        width: "100%",
      }, {
        accordionStyle: "divider",
        accordionMultiple: true,
        accordionItems: [
          { id: uid(), title: "What is included in the free plan?", content: "The free plan includes up to 3 projects, 1 GB of storage, and access to all core features. No credit card required." },
          { id: uid(), title: "Can I upgrade or downgrade at any time?", content: "Yes, you can switch between plans at any time. When upgrading, you only pay the prorated difference. Downgrades take effect at your next billing cycle." },
          { id: uid(), title: "How does billing work?", content: "We offer monthly and annual billing. Annual plans come with a 20% discount. All payments are processed securely through Stripe." },
          { id: uid(), title: "Is there a setup fee?", content: "No, there are no setup fees for any plan. You can get started immediately after signing up." },
          { id: uid(), title: "Do you offer refunds?", content: "We offer a 30-day money-back guarantee on all paid plans. If you are not satisfied, contact support for a full refund." },
          { id: uid(), title: "What kind of support is available?", content: "Free plans include community support. Paid plans include email support with 24-hour response times. Enterprise plans include dedicated account managers and priority phone support." },
        ],
        animation: "slide-up",
        animationDelay: "0.15s",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. FAQ Two Column — Left heading, right accordion
// ============================================================

const faqTwoColumn: ComponentDefinition = {
  id: "comp-faq-two-column",
  name: "FAQ Two Column",
  category: "faq",
  description: "Left side with heading and CTA, right side with collapsible accordion",
  build: () => {
    const sId = uid(), cId = uid(), rowId = uid()
    const leftCol = uid(), headId = uid(), descId = uid(), ctaBtn = uid()
    const accordionId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "FAQ Two Column"),

      [cId]: mkNode(cId, "container", sId, [rowId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
      }),

      [rowId]: mkNode(rowId, "flex", cId, [leftCol, accordionId], {
        display: "flex", flexDirection: "row", gap: "64px", alignItems: "flex-start", width: "100%",
      }),

      // Left side: heading + description + CTA
      [leftCol]: mkNode(leftCol, "flex", rowId, [headId, descId, ctaBtn], {
        display: "flex", flexDirection: "column", gap: "20px",
        flexBasis: "40%", flexShrink: 0, position: "sticky", top: "100px",
      }),

      [headId]: mkNode(headId, "heading", leftCol, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        lineHeight: "1.2",
      }, { text: "Got questions?", level: "h2" }),

      [descId]: mkNode(descId, "text", leftCol, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.7",
      }, { text: "If you cannot find what you are looking for, reach out to our support team and we will get back to you within 24 hours." }),

      [ctaBtn]: mkNode(ctaBtn, "button", leftCol, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "8px",
        width: "fit-content",
      }, { text: "Contact Support", variant: "primary", size: "md" }),

      // Right side: Accordion
      [accordionId]: mkNode(accordionId, "accordion", rowId, [], {
        flexGrow: 1, width: "100%",
      }, {
        accordionStyle: "separated",
        accordionMultiple: false,
        accordionItems: [
          { id: uid(), title: "How long does onboarding take?", content: "Most teams are fully onboarded within a day. Our setup wizard guides you through configuration, and our support team is available to help at every step." },
          { id: uid(), title: "Can I import data from other tools?", content: "Yes, we support imports from all major platforms including Notion, Airtable, Trello, and Asana. CSV and JSON imports are also supported." },
          { id: uid(), title: "What happens when my trial ends?", content: "Your account will automatically switch to the free plan. No data is deleted, and you can upgrade to a paid plan at any time to unlock premium features." },
          { id: uid(), title: "Is my data backed up?", content: "All data is backed up continuously with point-in-time recovery. We maintain backups across multiple geographic regions for redundancy." },
          { id: uid(), title: "Do you offer custom integrations?", content: "Enterprise plans include access to our REST and GraphQL APIs for custom integrations. Our solutions team can also build bespoke integrations for your workflow." },
        ],
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[rowId].responsiveStyles = {
      mobile: { flexDirection: "column", gap: "40px" },
    }
    nodes[leftCol].responsiveStyles = {
      mobile: { position: "static", flexBasis: "auto" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. FAQ With Categories — Category pills + bordered accordion
// ============================================================

const faqWithCategories: ComponentDefinition = {
  id: "comp-faq-categories",
  name: "FAQ With Categories",
  category: "faq",
  description: "Category labels styled as pills at the top, then bordered accordion FAQ below",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid()
    const pillsRow = uid(), accordionId = uid()

    const categories = ["General", "Billing", "Technical", "Security"]
    const pillIds = categories.map(() => uid())

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "FAQ With Categories"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, pillsRow, accordionId], {
        display: "flex", flexDirection: "column", maxWidth: "720px", width: "100%",
        gap: "40px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Help Center", level: "h2" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "520px",
      }, { text: "Browse questions by category or search for specific topics." }),

      // Category pills row
      [pillsRow]: mkNode(pillsRow, "flex", cId, pillIds, {
        display: "flex", flexDirection: "row", gap: "8px", flexWrap: "wrap",
        justifyContent: "center",
      }),

      // Accordion FAQ
      [accordionId]: mkNode(accordionId, "accordion", cId, [], {
        width: "100%",
      }, {
        accordionStyle: "bordered",
        accordionMultiple: true,
        accordionItems: [
          { id: uid(), title: "What is this platform?", content: "A comprehensive project management and collaboration tool designed for modern teams of all sizes." },
          { id: uid(), title: "Who is this for?", content: "Teams of any size looking to streamline their workflow, from startups to enterprise organizations." },
          { id: uid(), title: "What payment methods do you accept?", content: "We accept all major credit cards, PayPal, and wire transfers for enterprise plans." },
          { id: uid(), title: "Can I get a receipt for my purchase?", content: "Yes, receipts are automatically emailed after each payment. You can also download them from your billing dashboard." },
          { id: uid(), title: "What browsers are supported?", content: "We support the latest versions of Chrome, Firefox, Safari, and Edge. Our mobile apps are available for iOS 15+ and Android 12+." },
          { id: uid(), title: "Is there an API available?", content: "Yes, we offer a comprehensive REST API and GraphQL endpoint. Full documentation is available in our developer portal." },
          { id: uid(), title: "How is my data protected?", content: "All data is encrypted at rest using AES-256 and in transit using TLS 1.3. We are SOC 2 Type II certified." },
          { id: uid(), title: "Do you support SSO?", content: "Yes, we support SAML 2.0 and OAuth-based SSO with all major identity providers including Okta, Azure AD, and Google Workspace." },
        ],
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    // Render category pills
    categories.forEach((cat, i) => {
      const isFirst = i === 0
      nodes[pillIds[i]] = mkNode(pillIds[i], "text", pillsRow, [], {
        fontSize: "13px", fontWeight: "500", fontFamily: FONT,
        color: isFirst ? N.textLight : N.text,
        backgroundColor: isFirst ? N.primary : N.bg,
        paddingTop: "8px", paddingBottom: "8px", paddingLeft: "16px", paddingRight: "16px",
        borderRadius: "999px",
        borderWidth: isFirst ? "0" : "1px", borderStyle: isFirst ? "none" : "solid",
        borderColor: isFirst ? undefined : N.border,
        cursor: "pointer",
      }, { text: cat })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Registry
// ============================================================

export const faqComponents: ComponentDefinition[] = [
  faqSimple,
  faqTwoColumn,
  faqWithCategories,
]
