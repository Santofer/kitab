// ============================================================
// Hero Components (10)
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, SECTION_RESPONSIVE, HEADING_RESPONSIVE } from "./_helpers"
import { getLogoPlaceholder } from "@/lib/placeholder-logos"
import { getPlaceholder } from "@/lib/placeholder-images"

// ============================================================
// 1. Hero Centered
// ============================================================

const heroCentered: ComponentDefinition = {
  id: "comp-hero-centered",
  name: "Hero Centered",
  category: "hero",
  description: "Clean centered hero with overline, headline, subtitle, and two CTAs",
  build: () => {
    const sId = uid(), cId = uid()
    const overlineId = uid(), h1Id = uid(), subId = uid(), ctaRowId = uid(), btn1Id = uid(), btn2Id = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "120px", paddingBottom: "100px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%",
        position: "relative", overflow: "hidden", minHeight: "90vh",
      }, {}, "Hero Centered"),

      [cId]: mkNode(cId, "container", sId, [overlineId, h1Id, subId, ctaRowId], {
        display: "flex", flexDirection: "column", maxWidth: "800px", width: "100%",
        gap: "24px", alignItems: "center",
      }),

      [overlineId]: mkNode(overlineId, "text", cId, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT,
        textTransform: "uppercase", letterSpacing: "1.5px",
        color: N.primary, textAlign: "center",
      }, { text: "Introducing the future" }),

      [h1Id]: mkNode(h1Id, "heading", cId, [], {
        fontSize: "56px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, textAlign: "center", lineHeight: "1.1",
        letterSpacing: "-0.02em",
      }, { text: "Build faster, ship smarter, grow bigger", level: "h1" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", lineHeight: "1.7", maxWidth: "560px",
      }, { text: "The all-in-one platform that helps teams design, develop, and deploy products at lightning speed." }),

      [ctaRowId]: mkNode(ctaRowId, "flex", cId, [btn1Id, btn2Id], {
        display: "flex", flexDirection: "row", gap: "12px", alignItems: "center",
        justifyContent: "center", marginTop: "8px",
      }),

      [btn1Id]: mkNode(btn1Id, "button", ctaRowId, [], {
        fontSize: "15px", fontWeight: "600", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "10px",
        paddingTop: "14px", paddingBottom: "14px", paddingLeft: "32px", paddingRight: "32px",
      }, { text: "Get Started Free", variant: "primary", size: "md" }),

      [btn2Id]: mkNode(btn2Id, "button", ctaRowId, [], {
        fontSize: "15px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: "transparent", color: N.text, borderRadius: "10px",
        borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        paddingTop: "14px", paddingBottom: "14px", paddingLeft: "32px", paddingRight: "32px",
      }, { text: "See How It Works", variant: "outline", size: "md" }),
    }

    nodes[sId].responsiveStyles = { tablet: { paddingTop: "80px", paddingBottom: "80px" }, mobile: { paddingTop: "64px", paddingBottom: "64px" } }
    nodes[h1Id].responsiveStyles = HEADING_RESPONSIVE.h1
    nodes[ctaRowId].responsiveStyles = { mobile: { flexDirection: "column", width: "100%" } }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. Hero Split Image
// ============================================================

const heroSplitImage: ComponentDefinition = {
  id: "comp-hero-split-image",
  name: "Hero Split Image",
  category: "hero",
  description: "Left text with headline and CTA, right full-height image",
  build: () => {
    const sId = uid(), cId = uid(), rowId = uid()
    const leftId = uid(), overId = uid(), h1Id = uid(), descId = uid(), btnId = uid()
    const rightId = uid(), imgId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "100px", paddingBottom: "100px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%",
        position: "relative", overflow: "hidden", minHeight: "90vh",
      }, {}, "Hero Split Image"),

      [cId]: mkNode(cId, "container", sId, [rowId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
      }),

      [rowId]: mkNode(rowId, "flex", cId, [leftId, rightId], {
        display: "flex", flexDirection: "row", gap: "48px", alignItems: "center", width: "100%",
      }),

      [leftId]: mkNode(leftId, "flex", rowId, [overId, h1Id, descId, btnId], {
        display: "flex", flexDirection: "column", gap: "20px",
        flex: "1", minWidth: "0",
      }),

      [overId]: mkNode(overId, "text", leftId, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT,
        textTransform: "uppercase", letterSpacing: "1.5px", color: N.primary,
      }, { text: "For growing teams" }),

      [h1Id]: mkNode(h1Id, "heading", leftId, [], {
        fontSize: "52px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, lineHeight: "1.1", letterSpacing: "-0.02em",
      }, { text: "Scale your business with confidence", level: "h1" }),

      [descId]: mkNode(descId, "text", leftId, [], {
        fontSize: "17px", fontFamily: FONT, color: N.textMuted, lineHeight: "1.7", maxWidth: "480px",
      }, { text: "From startup to enterprise, our platform grows with you. Automate repetitive tasks, gain real-time insights, and focus on what matters most." }),

      [btnId]: mkNode(btnId, "button", leftId, [], {
        fontSize: "15px", fontWeight: "600", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "10px",
        paddingTop: "12px", paddingBottom: "12px", paddingLeft: "28px", paddingRight: "28px",
        alignSelf: "flex-start",
      }, { text: "Start Free Trial", variant: "primary", size: "md" }),

      [rightId]: mkNode(rightId, "flex", rowId, [imgId], {
        display: "flex", flex: "1", minWidth: "0", alignItems: "stretch",
      }),

      [imgId]: mkNode(imgId, "image", rightId, [], {
        width: "100%", minHeight: "480px", borderRadius: "16px", backgroundColor: N.bgAlt,
      }, { src: getPlaceholder("product", 0), alt: "Product dashboard showing analytics", objectFit: "cover" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[h1Id].responsiveStyles = HEADING_RESPONSIVE.h1
    nodes[rowId].responsiveStyles = { mobile: { flexDirection: "column" } }
    nodes[imgId].responsiveStyles = { mobile: { minHeight: "300px" } }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. Hero Video Background
// ============================================================

const heroVideoBackground: ComponentDefinition = {
  id: "comp-hero-video-bg",
  name: "Hero Video Background",
  category: "hero",
  description: "Full-width hero with background video, dark overlay, centered white text",
  build: () => {
    const sId = uid(), cId = uid()
    const vidId = uid(), overlayId = uid(), h1Id = uid(), subId = uid(), btnId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [vidId, overlayId, cId], {
        backgroundColor: N.bgDark, paddingTop: "160px", paddingBottom: "160px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%",
        position: "relative", overflow: "hidden", minHeight: "100vh",
      }, {}, "Hero Video Background"),

      [vidId]: mkNode(vidId, "video", sId, [], {
        position: "absolute", top: "0", left: "0", right: "0", bottom: "0",
        width: "100%", height: "100%", zIndex: 0, overflow: "hidden",
      }, { videoUrl: "", videoType: "gumlet", autoplay: true, muted: true, loop: true }),

      [overlayId]: mkNode(overlayId, "container", sId, [], {
        position: "absolute", top: "0", left: "0",
        width: "100%", height: "100%",
        backgroundColor: "rgba(0,0,0,0.55)", zIndex: 1,
      }),

      [cId]: mkNode(cId, "container", sId, [h1Id, subId, btnId], {
        display: "flex", flexDirection: "column", maxWidth: "800px", width: "100%",
        gap: "20px", alignItems: "center", position: "relative", zIndex: 2,
      }),

      [h1Id]: mkNode(h1Id, "heading", cId, [], {
        fontSize: "60px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.textLight, textAlign: "center", lineHeight: "1.08",
        letterSpacing: "-0.02em",
      }, { text: "Tell your story through motion", level: "h1" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontFamily: FONT, color: "rgba(255,255,255,0.8)",
        textAlign: "center", lineHeight: "1.7", maxWidth: "560px",
      }, { text: "Create immersive experiences that captivate your audience. Our video-first platform makes it effortless." }),

      [btnId]: mkNode(btnId, "button", cId, [], {
        fontSize: "15px", fontWeight: "600", fontFamily: FONT,
        backgroundColor: "#ffffff", color: N.bgDark, borderRadius: "10px",
        paddingTop: "14px", paddingBottom: "14px", paddingLeft: "32px", paddingRight: "32px",
      }, { text: "Watch the Reel", variant: "primary", size: "md" }),
    }

    nodes[sId].responsiveStyles = { tablet: { paddingTop: "100px", paddingBottom: "100px" }, mobile: { paddingTop: "80px", paddingBottom: "80px", minHeight: "480px" } }
    nodes[h1Id].responsiveStyles = HEADING_RESPONSIVE.h1

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 4. Hero Gradient
// ============================================================

const heroGradient: ComponentDefinition = {
  id: "comp-hero-gradient",
  name: "Hero Gradient",
  category: "hero",
  description: "Gradient background with badge pill, centered headline, and CTA",
  build: () => {
    const sId = uid(), cId = uid()
    const badgeId = uid(), h1Id = uid(), subId = uid(), btnId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: "#0f172a", backgroundGradient: "linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)",
        paddingTop: "140px", paddingBottom: "120px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%",
        position: "relative", overflow: "hidden", minHeight: "90vh",
      }, {}, "Hero Gradient"),

      [cId]: mkNode(cId, "container", sId, [badgeId, h1Id, subId, btnId], {
        display: "flex", flexDirection: "column", maxWidth: "780px", width: "100%",
        gap: "24px", alignItems: "center",
      }),

      [badgeId]: mkNode(badgeId, "text", cId, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT, color: N.textLight,
        backgroundColor: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)",
        paddingTop: "6px", paddingBottom: "6px", paddingLeft: "16px", paddingRight: "16px",
        borderRadius: "999px", borderWidth: "1px", borderStyle: "solid", borderColor: "rgba(255,255,255,0.2)",
        textAlign: "center",
      }, { text: "New Release \u2014 Version 3.0" }),

      [h1Id]: mkNode(h1Id, "heading", cId, [], {
        fontSize: "60px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.textLight, textAlign: "center", lineHeight: "1.08",
        letterSpacing: "-0.025em",
      }, { text: "The future of design, delivered today", level: "h1" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontFamily: FONT, color: "rgba(255,255,255,0.7)",
        textAlign: "center", lineHeight: "1.7", maxWidth: "580px",
      }, { text: "A next-generation creative suite that combines AI-powered tools with pixel-perfect precision." }),

      [btnId]: mkNode(btnId, "button", cId, [], {
        fontSize: "15px", fontWeight: "600", fontFamily: FONT,
        backgroundColor: "#ffffff", color: "#0a0a0a", borderRadius: "10px",
        paddingTop: "14px", paddingBottom: "14px", paddingLeft: "32px", paddingRight: "32px",
      }, { text: "Explore the Platform", variant: "primary", size: "md" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[h1Id].responsiveStyles = HEADING_RESPONSIVE.h1

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 5. Hero Minimal
// ============================================================

const heroMinimal: ComponentDefinition = {
  id: "comp-hero-minimal",
  name: "Hero Minimal",
  category: "hero",
  description: "Simple centered headline with subtle subtitle, no buttons",
  build: () => {
    const sId = uid(), cId = uid(), h1Id = uid(), subId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "160px", paddingBottom: "140px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%",
        position: "relative", overflow: "hidden", minHeight: "90vh",
      }, {}, "Hero Minimal"),

      [cId]: mkNode(cId, "container", sId, [h1Id, subId], {
        display: "flex", flexDirection: "column", maxWidth: "900px", width: "100%",
        gap: "24px", alignItems: "center",
      }),

      [h1Id]: mkNode(h1Id, "heading", cId, [], {
        fontSize: "64px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, textAlign: "center", lineHeight: "1.06",
        letterSpacing: "-0.03em",
      }, { text: "We craft digital experiences that matter", level: "h1" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "19px", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", lineHeight: "1.7", maxWidth: "600px",
      }, { text: "Design studio focused on brand identity, digital products, and creative direction for ambitious companies worldwide." }),
    }

    nodes[sId].responsiveStyles = { tablet: { paddingTop: "100px", paddingBottom: "80px" }, mobile: { paddingTop: "80px", paddingBottom: "60px" } }
    nodes[h1Id].responsiveStyles = { tablet: { fontSize: "44px" }, mobile: { fontSize: "34px" } }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 6. Hero App Screenshot
// ============================================================

const heroAppScreenshot: ComponentDefinition = {
  id: "comp-hero-app-screenshot",
  name: "Hero App Screenshot",
  category: "hero",
  description: "Centered text with a large app screenshot mockup below",
  build: () => {
    const sId = uid(), cId = uid()
    const overId = uid(), h1Id = uid(), subId = uid(), btnId = uid(), imgId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "120px", paddingBottom: "100px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Hero App Screenshot"),

      [cId]: mkNode(cId, "container", sId, [overId, h1Id, subId, btnId, imgId], {
        display: "flex", flexDirection: "column", maxWidth: "1100px", width: "100%",
        gap: "20px", alignItems: "center",
      }),

      [overId]: mkNode(overId, "text", cId, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT,
        textTransform: "uppercase", letterSpacing: "1.5px",
        color: N.textMuted, textAlign: "center",
      }, { text: "Trusted by 10,000+ teams" }),

      [h1Id]: mkNode(h1Id, "heading", cId, [], {
        fontSize: "56px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, textAlign: "center", lineHeight: "1.1",
        letterSpacing: "-0.02em",
      }, { text: "Your workspace, reimagined", level: "h1" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", lineHeight: "1.7", maxWidth: "560px",
      }, { text: "Manage projects, track progress, and collaborate with your team in one unified dashboard." }),

      [btnId]: mkNode(btnId, "button", cId, [], {
        fontSize: "15px", fontWeight: "600", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "10px",
        paddingTop: "12px", paddingBottom: "12px", paddingLeft: "28px", paddingRight: "28px",
        marginBottom: "36px",
      }, { text: "Try It Free", variant: "primary", size: "md" }),

      [imgId]: mkNode(imgId, "image", cId, [], {
        width: "100%", minHeight: "400px", borderRadius: "16px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.12), 0 8px 20px rgba(0,0,0,0.08)",
        borderWidth: "1px", borderStyle: "solid", borderColor: N.borderLight,
        backgroundColor: N.bgAlt,
      }, { src: getPlaceholder("product", 1), alt: "Application dashboard with project management interface", objectFit: "cover" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[h1Id].responsiveStyles = HEADING_RESPONSIVE.h1
    nodes[imgId].responsiveStyles = { mobile: { minHeight: "200px" } }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 7. Hero SaaS
// ============================================================

const heroSaas: ComponentDefinition = {
  id: "comp-hero-saas",
  name: "Hero SaaS",
  category: "hero",
  description: "SaaS-style hero with badge, headline, email capture, and trust logos",
  build: () => {
    const sId = uid(), cId = uid()
    const badgeId = uid(), h1Id = uid(), descId = uid(), formId = uid()
    const trustLabelId = uid(), logosRowId = uid()
    const logos = Array.from({ length: 5 }, () => uid())

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "120px", paddingBottom: "100px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%",
        position: "relative", overflow: "hidden", minHeight: "90vh",
      }, {}, "Hero SaaS"),

      [cId]: mkNode(cId, "container", sId, [badgeId, h1Id, descId, formId, trustLabelId, logosRowId], {
        display: "flex", flexDirection: "column", maxWidth: "760px", width: "100%",
        gap: "24px", alignItems: "center",
      }),

      [badgeId]: mkNode(badgeId, "text", cId, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT, color: N.primary,
        backgroundColor: N.accent, borderRadius: "999px",
        paddingTop: "5px", paddingBottom: "5px", paddingLeft: "14px", paddingRight: "14px",
        borderWidth: "1px", borderStyle: "solid", borderColor: N.borderLight,
      }, { text: "Now in public beta" }),

      [h1Id]: mkNode(h1Id, "heading", cId, [], {
        fontSize: "56px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, textAlign: "center", lineHeight: "1.1",
        letterSpacing: "-0.02em",
      }, { text: "The analytics platform that grows with you", level: "h1" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "18px", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", lineHeight: "1.7", maxWidth: "560px",
      }, { text: "Get real-time insights into your product metrics, user behavior, and revenue. Set up in minutes, not weeks." }),

      [formId]: mkNode(formId, "form", cId, [], {
        display: "flex", flexDirection: "row", gap: "8px",
        width: "100%", maxWidth: "440px", marginBottom: "24px",
      }, {
        formFields: [{ id: uid(), type: "email" as const, label: "Email", placeholder: "Enter your work email", required: true }],
        submitText: "Get Early Access",
        formLayout: "inline" as const,
      }),

      [trustLabelId]: mkNode(trustLabelId, "text", cId, [], {
        fontSize: "12px", fontWeight: "500", fontFamily: FONT,
        textTransform: "uppercase", letterSpacing: "1px",
        color: N.textMuted, textAlign: "center",
      }, { text: "Trusted by teams at" }),

      [logosRowId]: mkNode(logosRowId, "flex", cId, logos, {
        display: "flex", flexDirection: "row", gap: "32px",
        alignItems: "center", justifyContent: "center", flexWrap: "wrap",
        opacity: 0.5,
      }),
    }

    logos.forEach((id, i) => {
      nodes[id] = mkNode(id, "image", logosRowId, [], {
        width: "80px", height: "28px",
      }, { src: getLogoPlaceholder(i), alt: "Partner logo", objectFit: "contain" })
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[h1Id].responsiveStyles = HEADING_RESPONSIVE.h1
    nodes[formId].responsiveStyles = { mobile: { flexDirection: "column" } }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 8. Hero Portfolio
// ============================================================

const heroPortfolio: ComponentDefinition = {
  id: "comp-hero-portfolio",
  name: "Hero Portfolio",
  category: "hero",
  description: "Large name display, creative tagline, scroll hint",
  build: () => {
    const sId = uid(), cId = uid()
    const h1Id = uid(), tagId = uid(), tag2Id = uid()
    const hintId = uid(), lineId = uid(), hintTextId = uid(), arrowId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "180px", paddingBottom: "120px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "center", width: "100%",
        position: "relative", overflow: "hidden", minHeight: "90vh",
      }, {}, "Hero Portfolio"),

      [cId]: mkNode(cId, "container", sId, [h1Id, tagId, tag2Id, hintId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "16px", alignItems: "flex-start",
      }),

      [h1Id]: mkNode(h1Id, "heading", cId, [], {
        fontSize: "96px", fontWeight: "800", fontFamily: FONT_HEADING,
        color: N.text, lineHeight: "1.0", letterSpacing: "-0.04em",
      }, { text: "Alex Rivera", level: "h1" }),

      [tagId]: mkNode(tagId, "text", cId, [], {
        fontSize: "20px", fontFamily: FONT, color: N.textMuted, lineHeight: "1.5",
      }, { text: "Creative Director & Visual Designer" }),

      [tag2Id]: mkNode(tag2Id, "text", cId, [], {
        fontSize: "16px", fontFamily: FONT, color: N.textMuted, lineHeight: "1.6",
        maxWidth: "500px", marginBottom: "48px",
      }, { text: "Based in New York. Currently available for select projects and collaborations." }),

      [hintId]: mkNode(hintId, "flex", cId, [lineId, hintTextId, arrowId], {
        display: "flex", flexDirection: "row", alignItems: "center", gap: "12px",
      }),

      [lineId]: mkNode(lineId, "divider", hintId, [], { width: "48px" }, { dividerStyle: "solid" }),

      [hintTextId]: mkNode(hintTextId, "text", hintId, [], {
        fontSize: "12px", fontWeight: "500", fontFamily: FONT,
        textTransform: "uppercase", letterSpacing: "2px", color: N.textMuted,
      }, { text: "Scroll to explore" }),

      [arrowId]: mkNode(arrowId, "icon", hintId, [], { color: N.textMuted }, { iconName: "arrow-right", iconSize: 16 }),
    }

    nodes[sId].responsiveStyles = { tablet: { paddingTop: "120px", paddingBottom: "80px" }, mobile: { paddingTop: "100px", paddingBottom: "60px" } }
    nodes[h1Id].responsiveStyles = { tablet: { fontSize: "64px" }, mobile: { fontSize: "44px" } }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 9. Hero Animated
// ============================================================

const heroAnimated: ComponentDefinition = {
  id: "comp-hero-animated",
  name: "Hero Animated",
  category: "hero",
  description: "Hero with staggered fade-in animations on each element",
  build: () => {
    const sId = uid(), cId = uid()
    const overId = uid(), h1Id = uid(), subId = uid(), ctaRowId = uid(), btn1Id = uid(), btn2Id = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "140px", paddingBottom: "120px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%",
        position: "relative", overflow: "hidden", minHeight: "90vh",
      }, {}, "Hero Animated"),

      [cId]: mkNode(cId, "container", sId, [overId, h1Id, subId, ctaRowId], {
        display: "flex", flexDirection: "column", maxWidth: "800px", width: "100%",
        gap: "24px", alignItems: "center",
      }),

      [overId]: mkNode(overId, "text", cId, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT,
        textTransform: "uppercase", letterSpacing: "1.5px",
        color: N.primary, textAlign: "center",
      }, { text: "Launching worldwide", animation: "fade-in", animationDuration: "0.6s", animationDelay: "0s", animationEasing: "ease-out" }),

      [h1Id]: mkNode(h1Id, "heading", cId, [], {
        fontSize: "60px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, textAlign: "center", lineHeight: "1.08",
        letterSpacing: "-0.025em",
      }, { text: "Build something extraordinary", level: "h1", animation: "slide-up", animationDuration: "0.7s", animationDelay: "0.15s", animationEasing: "ease-out" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", lineHeight: "1.7", maxWidth: "600px",
      }, { text: "From concept to launch in record time. Our platform combines powerful tools with an intuitive interface.", animation: "fade-in", animationDuration: "0.7s", animationDelay: "0.3s", animationEasing: "ease-out" }),

      [ctaRowId]: mkNode(ctaRowId, "flex", cId, [btn1Id, btn2Id], {
        display: "flex", flexDirection: "row", gap: "12px", alignItems: "center",
        justifyContent: "center",
      }, { animation: "slide-up", animationDuration: "0.6s", animationDelay: "0.45s", animationEasing: "ease-out" }),

      [btn1Id]: mkNode(btn1Id, "button", ctaRowId, [], {
        fontSize: "15px", fontWeight: "600", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "10px",
        paddingTop: "14px", paddingBottom: "14px", paddingLeft: "32px", paddingRight: "32px",
      }, { text: "Start Building", variant: "primary", size: "md", hoverScale: 1.03, hoverTransition: "0.2s" }),

      [btn2Id]: mkNode(btn2Id, "button", ctaRowId, [], {
        fontSize: "15px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: "transparent", color: N.text, borderRadius: "10px",
        borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        paddingTop: "14px", paddingBottom: "14px", paddingLeft: "32px", paddingRight: "32px",
      }, { text: "View Examples", variant: "outline", size: "md", hoverScale: 1.03, hoverTransition: "0.2s" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[h1Id].responsiveStyles = HEADING_RESPONSIVE.h1
    nodes[ctaRowId].responsiveStyles = { mobile: { flexDirection: "column", width: "100%" } }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 10. Hero Carousel
// ============================================================

const heroCarousel: ComponentDefinition = {
  id: "comp-hero-carousel",
  name: "Hero Carousel",
  category: "hero",
  description: "Auto-scrolling marquee of images with centered text below",
  build: () => {
    const sId = uid(), cId = uid()
    const marqueeId = uid(), h1Id = uid(), subId = uid(), ctaRowId = uid(), btn1Id = uid(), btn2Id = uid()
    const imgs = Array.from({ length: 6 }, () => uid())

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "100px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Hero Carousel"),

      [cId]: mkNode(cId, "container", sId, [marqueeId, h1Id, subId, ctaRowId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [marqueeId]: mkNode(marqueeId, "marquee", cId, imgs, {
        width: "100%", overflow: "hidden",
      }, { marqueeSpeed: "25s", marqueeDirection: "left", marqueePauseOnHover: true, marqueeGap: "16px", marqueeFade: true, marqueeFadeWidth: "80px" }),

      [h1Id]: mkNode(h1Id, "heading", cId, [], {
        fontSize: "56px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: N.text, textAlign: "center", lineHeight: "1.1",
        letterSpacing: "-0.02em",
      }, { text: "Work we are proud of", level: "h1" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", lineHeight: "1.7", maxWidth: "560px",
      }, { text: "A curated collection of our recent projects spanning brand identity, digital products, and creative campaigns." }),

      [ctaRowId]: mkNode(ctaRowId, "flex", cId, [btn1Id, btn2Id], {
        display: "flex", flexDirection: "row", gap: "12px", alignItems: "center",
        justifyContent: "center",
      }),

      [btn1Id]: mkNode(btn1Id, "button", ctaRowId, [], {
        fontSize: "15px", fontWeight: "600", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "10px",
        paddingTop: "12px", paddingBottom: "12px", paddingLeft: "28px", paddingRight: "28px",
      }, { text: "View All Projects", variant: "primary", size: "md" }),

      [btn2Id]: mkNode(btn2Id, "button", ctaRowId, [], {
        fontSize: "15px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: "transparent", color: N.textMuted,
      }, { text: "Get in Touch", variant: "ghost", size: "md" }),
    }

    imgs.forEach((id, i) => {
      nodes[id] = mkNode(id, "image", marqueeId, [], {
        width: "340px", height: "220px", borderRadius: "12px", flexShrink: 0,
        backgroundColor: N.bgAlt, borderWidth: "1px", borderStyle: "solid", borderColor: N.borderLight,
      }, { src: getPlaceholder("portfolio", i), alt: "Project showcase", objectFit: "cover" })
      nodes[id].responsiveStyles = { mobile: { width: "260px", height: "170px" } }
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[h1Id].responsiveStyles = HEADING_RESPONSIVE.h1
    nodes[ctaRowId].responsiveStyles = { mobile: { flexDirection: "column" } }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Export
// ============================================================

export const heroComponents: ComponentDefinition[] = [
  heroCentered,
  heroSplitImage,
  heroVideoBackground,
  heroGradient,
  heroMinimal,
  heroAppScreenshot,
  heroSaas,
  heroPortfolio,
  heroAnimated,
  heroCarousel,
]
