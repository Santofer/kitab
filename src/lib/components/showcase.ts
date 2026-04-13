// ============================================================
// Showcase — Showcase landing page component
// A full-page template showcasing all builder features
// ============================================================

import type { EditorNode, NodeStyles, NodeProps } from "@/types/editor-nodes"
import { uid, FONT, FONT_HEADING } from "./_helpers"
import type { ComponentDefinition, NodeMap } from "./_helpers"
import { getPlaceholder } from "@/lib/placeholder-images"

// ---- Dark palette for showcase ----
const D = {
  bg: "#09090b",
  bgCard: "#18181b",
  bgCardHover: "#1f1f23",
  text: "#fafafa",
  textMuted: "#a1a1aa",
  textDim: "#71717a",
  accent: "#6366f1",     // Indigo accent
  accentLight: "#818cf8",
  accentBg: "rgba(99, 102, 241, 0.12)",
  border: "#27272a",
  borderLight: "#1f1f23",
  gradient: "linear-gradient(135deg, #6366f1, #a855f7, #ec4899)",
  gradientText: "linear-gradient(135deg, #818cf8, #c084fc, #f472b6)",
}

function node(
  id: string,
  type: EditorNode["type"],
  parentId: string | null,
  children: string[],
  styles: NodeStyles,
  props: NodeProps = {},
  label?: string
): EditorNode {
  return { id, type, parentId, children, styles, props, label }
}

// ============================================================
// Full Showcase Landing Page
// ============================================================

export const showcaseLanding: ComponentDefinition = {
  id: "comp-showcase-landing",
  name: "Pages — Showcase",
  category: "layouts",
  description: "Full landing page showcasing Pages features with dark theme, animations & GSAP effects",
  build: () => {
    const allNodes: NodeMap = {}
    const rootIds: string[] = []

    // ── 1. Navbar ──
    const navId = uid()
    allNodes[navId] = {
      id: navId, type: "navbar", parentId: null, children: [],
      styles: { backgroundColor: D.bg, color: D.text, fontFamily: FONT },
      props: {
        logoText: "Pages", navVariant: "centered",
        navSticky: true, navMobileStyle: "fullscreen",
        navShowButton: true, navButtonText: "Get Started",
        navButtonHref: "#cta", navButtonStyle: "primary",
        navButtonBg: D.accent, navButtonColor: "#ffffff",
        menuItems: [
          { id: uid(), label: "Features", href: "#features" },
          { id: uid(), label: "Components", href: "#components" },
          { id: uid(), label: "Gallery", href: "#gallery" },
          { id: uid(), label: "Contact", href: "#contact" },
        ],
      },
      label: "Navbar",
    }
    rootIds.push(navId)

    // ── 2. Hero Section ──
    {
      const sId = uid(), cId = uid(), tagId = uid(), h1Id = uid(), descId = uid()
      const btnRowId = uid(), btn1Id = uid(), btn2Id = uid()
      const glowId = uid()

      allNodes[sId] = node(sId, "section", null, [glowId, cId], {
        backgroundColor: D.bg,
        paddingTop: "140px", paddingBottom: "120px",
        paddingLeft: "24px", paddingRight: "24px",
        position: "relative", overflow: "hidden",
      }, {}, "Hero")

      // Background glow effect
      allNodes[glowId] = node(glowId, "container", sId, [], {
        position: "absolute", top: "-200px", left: "50%",
        width: "600px", height: "600px",
        borderRadius: "50%",
        backgroundImage: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)",
        filter: "blur(60px)",
        transform: "translateX(-50%)",
        zIndex: 0,
      })

      allNodes[cId] = node(cId, "container", sId, [tagId, h1Id, descId, btnRowId], {
        display: "flex", flexDirection: "column", alignItems: "center",
        maxWidth: "800px", marginLeft: "auto", marginRight: "auto",
        gap: "24px", position: "relative", zIndex: 1,
      })

      allNodes[tagId] = node(tagId, "text", cId, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT,
        color: D.accentLight, letterSpacing: "0.08em", textTransform: "uppercase",
        backgroundColor: D.accentBg,
        paddingTop: "6px", paddingBottom: "6px", paddingLeft: "16px", paddingRight: "16px",
        borderRadius: "100px", borderWidth: "1px", borderStyle: "solid",
        borderColor: "rgba(99, 102, 241, 0.2)",
      }, { text: "New — Built-in GSAP Animations", animation: "fade-in", animationDuration: "0.8s" })

      allNodes[h1Id] = node(h1Id, "heading", cId, [], {
        fontSize: "72px", fontWeight: "700", fontFamily: FONT_HEADING,
        lineHeight: "1.05", letterSpacing: "-0.04em", textAlign: "center",
        color: D.text,
      }, { text: "Build stunning\nweb pages", level: "h1", animation: "slide-up", animationDuration: "0.8s", animationDelay: "0.1s" })

      allNodes[descId] = node(descId, "text", cId, [], {
        fontSize: "19px", fontFamily: FONT, lineHeight: "1.7",
        textAlign: "center", color: D.textMuted, maxWidth: "560px",
      }, { text: "A powerful visual editor with 17 element types, 60+ components, advanced animations, and HTML export. Built for agencies and demanding creators.", animation: "fade-in", animationDuration: "0.8s", animationDelay: "0.3s" })

      allNodes[btnRowId] = node(btnRowId, "flex", cId, [btn1Id, btn2Id], {
        display: "flex", flexDirection: "row", gap: "12px",
        alignItems: "center", justifyContent: "center", marginTop: "8px",
      }, { animation: "fade-in", animationDuration: "0.8s", animationDelay: "0.5s" })

      allNodes[btn1Id] = node(btn1Id, "button", btnRowId, [], {
        backgroundImage: D.gradient,
        color: "#ffffff", paddingTop: "14px", paddingBottom: "14px",
        paddingLeft: "32px", paddingRight: "32px",
        borderRadius: "12px", fontSize: "15px", fontWeight: "600", fontFamily: FONT,
      }, { text: "Try for free", variant: "primary", hoverScale: 1.03, hoverY: -2 })

      allNodes[btn2Id] = node(btn2Id, "button", btnRowId, [], {
        backgroundColor: "transparent", color: D.textMuted,
        paddingTop: "14px", paddingBottom: "14px",
        paddingLeft: "32px", paddingRight: "32px",
        borderRadius: "12px", fontSize: "15px", fontWeight: "500", fontFamily: FONT,
        borderWidth: "1px", borderStyle: "solid", borderColor: D.border,
      }, { text: "View demo →", variant: "outline", hoverScale: 1.02 })

      // Responsive
      allNodes[sId].responsiveStyles = { tablet: { paddingTop: "100px", paddingBottom: "80px" }, mobile: { paddingTop: "80px", paddingBottom: "60px" } }
      allNodes[h1Id].responsiveStyles = { tablet: { fontSize: "52px" }, mobile: { fontSize: "38px" } }
      allNodes[descId].responsiveStyles = { mobile: { fontSize: "16px" } }
      allNodes[btnRowId].responsiveStyles = { mobile: { flexDirection: "column", width: "100%" } }

      rootIds.push(sId)
    }

    // ── 3. Logo Ticker / Marquee ──
    {
      const sId = uid(), cId = uid(), labelId = uid(), mId = uid()
      const logoNames = ["Visual Editor", "17 Elements", "60+ Components", "CSS Animations", "Built-in GSAP", "HTML Export", "Responsive", "Templates", "Multi-language"]
      const logoIds = logoNames.map(() => uid())

      allNodes[sId] = node(sId, "section", null, [cId], {
        backgroundColor: D.bg, paddingTop: "40px", paddingBottom: "40px",
        paddingLeft: "24px", paddingRight: "24px",
        borderTopWidth: "1px", borderBottomWidth: "1px",
        borderStyle: "solid", borderColor: D.borderLight,
        overflow: "hidden",
      }, {}, "Features Ticker")

      allNodes[cId] = node(cId, "container", sId, [labelId, mId], {
        display: "flex", flexDirection: "column",
        maxWidth: "1280px", width: "100%", gap: "20px", alignItems: "center",
        marginLeft: "auto", marginRight: "auto",
      })

      allNodes[labelId] = node(labelId, "text", cId, [], {
        fontSize: "12px", fontWeight: "500", fontFamily: FONT,
        color: D.textDim, letterSpacing: "0.1em", textTransform: "uppercase",
        textAlign: "center",
      }, { text: "Everything you need" })

      allNodes[mId] = node(mId, "marquee", cId, logoIds, {
        width: "100%", overflow: "hidden", display: "flex", alignItems: "center",
      }, { marqueeSpeed: "30s", marqueeDirection: "left", marqueePauseOnHover: true, marqueeGap: "32px", marqueeFade: true, marqueeFadeWidth: "80px" })

      logoNames.forEach((name, i) => {
        allNodes[logoIds[i]] = node(logoIds[i], "text", mId, [], {
          fontSize: "14px", fontWeight: "500", fontFamily: FONT,
          color: D.textMuted, whiteSpace: "nowrap",
          paddingTop: "8px", paddingBottom: "8px", paddingLeft: "20px", paddingRight: "20px",
          borderRadius: "100px", borderWidth: "1px", borderStyle: "solid",
          borderColor: D.border, backgroundColor: D.bgCard,
        }, { text: name })
      })

      rootIds.push(sId)
    }

    // ── 4. Features Grid (6 cards) ──
    {
      const sId = uid(), cId = uid(), headId = uid(), descId = uid(), gridId = uid()
      const features = [
        { icon: "mouse-pointer-2", title: "Drag & Drop Editor", desc: "Drag and drop elements onto the canvas. Resize, reorder, and style everything visually." },
        { icon: "layers", title: "17 Element Types", desc: "Section, container, flex, grid, heading, text, image, button, icon, video, form, marquee, and more." },
        { icon: "wand-2", title: "60+ Components", desc: "Navbars, heroes, features, testimonials, pricing, FAQ, galleries, timelines — ready to use." },
        { icon: "sparkles", title: "Advanced Animations", desc: "CSS animations + GSAP: text reveal, counters, parallax, scroll pin, stagger grid." },
        { icon: "smartphone", title: "100% Responsive", desc: "Edit each breakpoint independently. Your site adapts perfectly to any screen." },
        { icon: "download", title: "Full HTML Export", desc: "Export your page as standalone HTML with styles, fonts, animations — ready to deploy." },
      ]
      const cardIds = features.map(() => ({ wrap: uid(), icon: uid(), title: uid(), desc: uid() }))

      allNodes[sId] = node(sId, "section", null, [cId], {
        backgroundColor: D.bg, paddingTop: "100px", paddingBottom: "100px",
        paddingLeft: "24px", paddingRight: "24px",
      }, {}, "Features")

      allNodes[cId] = node(cId, "container", sId, [headId, descId, gridId], {
        display: "flex", flexDirection: "column",
        maxWidth: "1280px", width: "100%", gap: "56px", alignItems: "center",
        marginLeft: "auto", marginRight: "auto",
      })

      allNodes[headId] = node(headId, "heading", cId, [], {
        fontSize: "44px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: D.text, textAlign: "center", lineHeight: "1.15", letterSpacing: "-0.03em",
      }, { text: "Everything to create without limits", level: "h2", animation: "slide-up", animationDuration: "0.7s" })

      allNodes[descId] = node(descId, "text", cId, [], {
        fontSize: "18px", fontFamily: FONT, color: D.textMuted,
        textAlign: "center", maxWidth: "540px", lineHeight: "1.6",
      }, { text: "A complete editor that combines power and simplicity. Every feature is designed to accelerate your workflow." })

      allNodes[gridId] = node(gridId, "grid", cId, cardIds.map(c => c.wrap), {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "20px", width: "100%",
      }, { animation: "gsap-stagger-grid", animationDuration: "0.8s", gsapStaggerPattern: "center" })

      features.forEach((feat, i) => {
        const { wrap, icon, title, desc } = cardIds[i]
        allNodes[wrap] = node(wrap, "flex", gridId, [icon, title, desc], {
          display: "flex", flexDirection: "column", gap: "16px",
          paddingTop: "28px", paddingBottom: "28px", paddingLeft: "28px", paddingRight: "28px",
          borderRadius: "16px", backgroundColor: D.bgCard,
          borderWidth: "1px", borderStyle: "solid", borderColor: D.border,
        }, { hoverY: -4, hoverShadow: "0 8px 32px rgba(99,102,241,0.08)" })

        allNodes[icon] = node(icon, "icon", wrap, [], {
          color: D.accentLight,
        }, { iconName: feat.icon, iconSize: 28 })

        allNodes[title] = node(title, "heading", wrap, [], {
          fontSize: "18px", fontWeight: "600", fontFamily: FONT_HEADING, color: D.text,
        }, { text: feat.title, level: "h3" })

        allNodes[desc] = node(desc, "text", wrap, [], {
          fontSize: "14px", fontFamily: FONT, color: D.textMuted, lineHeight: "1.65",
        }, { text: feat.desc })
      })

      // Responsive
      allNodes[sId].responsiveStyles = { tablet: { paddingTop: "80px", paddingBottom: "80px" }, mobile: { paddingTop: "60px", paddingBottom: "60px" } }
      allNodes[headId].responsiveStyles = { tablet: { fontSize: "36px" }, mobile: { fontSize: "30px" } }
      allNodes[gridId].responsiveStyles = { tablet: { gridTemplateColumns: "1fr 1fr" }, mobile: { gridTemplateColumns: "1fr" } }

      rootIds.push(sId)
    }

    // ── 5. Image + Text Split Section ──
    {
      const sId = uid(), cId = uid(), colsId = uid()
      const leftId = uid(), tagId = uid(), h2Id = uid(), txtId = uid(), btnId = uid()
      const rightId = uid(), imgId = uid()

      allNodes[sId] = node(sId, "section", null, [cId], {
        backgroundColor: D.bgCard, paddingTop: "100px", paddingBottom: "100px",
        paddingLeft: "24px", paddingRight: "24px",
      }, {}, "Visual Editor")

      allNodes[cId] = node(cId, "container", sId, [colsId], {
        display: "flex", flexDirection: "column",
        maxWidth: "1280px", width: "100%",
        marginLeft: "auto", marginRight: "auto",
      })

      allNodes[colsId] = node(colsId, "columns", cId, [leftId, rightId], {
        display: "grid", gridTemplateColumns: "1fr 1fr", gap: "64px",
        width: "100%", alignItems: "center",
      }, { columnsLayout: "1fr 1fr" })

      allNodes[leftId] = node(leftId, "flex", colsId, [tagId, h2Id, txtId, btnId], {
        display: "flex", flexDirection: "column", gap: "20px",
      })

      allNodes[tagId] = node(tagId, "text", leftId, [], {
        fontSize: "12px", fontWeight: "600", fontFamily: FONT,
        color: D.accent, letterSpacing: "0.08em", textTransform: "uppercase",
      }, { text: "Visual editor" })

      allNodes[h2Id] = node(h2Id, "heading", leftId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: D.text, lineHeight: "1.2", letterSpacing: "-0.02em",
      }, { text: "Pixel-perfect design,\nno code needed", level: "h2", animation: "slide-up", animationDuration: "0.7s" })

      allNodes[txtId] = node(txtId, "text", leftId, [], {
        fontSize: "16px", fontFamily: FONT, color: D.textMuted, lineHeight: "1.7",
      }, { text: "Select, style, and animate every element directly on the canvas. A complete style panel with layout controls, typography, colors, borders, effects, and animations — all in real time." })

      allNodes[btnId] = node(btnId, "button", leftId, [], {
        backgroundColor: D.accent, color: "#ffffff",
        paddingTop: "12px", paddingBottom: "12px", paddingLeft: "24px", paddingRight: "24px",
        borderRadius: "10px", fontSize: "14px", fontWeight: "500", fontFamily: FONT,
      }, { text: "Explore the editor →", variant: "primary" })

      allNodes[rightId] = node(rightId, "flex", colsId, [imgId], {
        display: "flex", alignItems: "center", justifyContent: "center",
      })

      allNodes[imgId] = node(imgId, "image", rightId, [], {
        width: "100%", aspectRatio: "4/3", borderRadius: "16px",
        backgroundColor: D.bg, borderWidth: "1px", borderStyle: "solid", borderColor: D.border,
      }, { src: getPlaceholder("product", 0), alt: "Pages editor screenshot", objectFit: "cover", animation: "slide-left", animationDuration: "0.8s", animationDelay: "0.2s" })

      // Responsive
      allNodes[sId].responsiveStyles = { tablet: { paddingTop: "80px", paddingBottom: "80px" }, mobile: { paddingTop: "60px", paddingBottom: "60px" } }
      allNodes[h2Id].responsiveStyles = { tablet: { fontSize: "30px" }, mobile: { fontSize: "26px" } }
      allNodes[colsId].responsiveStyles = { tablet: { gap: "40px" }, mobile: { gridTemplateColumns: "1fr", gap: "32px" } }

      rootIds.push(sId)
    }

    // ── 6. Stats Bar with GSAP Counter ──
    {
      const sId = uid(), cId = uid(), rowId = uid()
      const stats = [
        { num: "17", suffix: "+", label: "Element Types", from: 0, to: 17 },
        { num: "60", suffix: "+", label: "Components", from: 0, to: 60 },
        { num: "8", suffix: "", label: "Templates", from: 0, to: 8 },
        { num: "1", suffix: "-click", label: "HTML Export", from: 0, to: 1 },
      ]
      const statIds = stats.map(() => ({ col: uid(), num: uid(), label: uid() }))

      allNodes[sId] = node(sId, "section", null, [cId], {
        backgroundImage: D.gradient,
        paddingTop: "56px", paddingBottom: "56px",
        paddingLeft: "24px", paddingRight: "24px",
      }, {}, "Stats")

      allNodes[cId] = node(cId, "container", sId, [rowId], {
        display: "flex", flexDirection: "column",
        maxWidth: "1280px", width: "100%",
        marginLeft: "auto", marginRight: "auto",
      })

      allNodes[rowId] = node(rowId, "flex", cId, statIds.map(s => s.col), {
        display: "flex", flexDirection: "row",
        justifyContent: "space-around", alignItems: "center", width: "100%",
      })

      stats.forEach((stat, i) => {
        const { col, num, label } = statIds[i]
        allNodes[col] = node(col, "flex", rowId, [num, label], {
          display: "flex", flexDirection: "column", alignItems: "center", gap: "4px",
        })
        allNodes[num] = node(num, "heading", col, [], {
          fontSize: "48px", fontWeight: "800", fontFamily: FONT_HEADING,
          color: "#ffffff",
        }, { text: `${stat.num}${stat.suffix}`, level: "h3", animation: "gsap-counter", animationDuration: "1.2s", gsapCounterFrom: stat.from, gsapCounterTo: stat.to, gsapCounterSuffix: stat.suffix })
        allNodes[num].responsiveStyles = { tablet: { fontSize: "36px" }, mobile: { fontSize: "32px" } }

        allNodes[label] = node(label, "text", col, [], {
          fontSize: "14px", fontWeight: "400", fontFamily: FONT,
          color: "rgba(255,255,255,0.75)",
        }, { text: stat.label })
      })

      allNodes[rowId].responsiveStyles = { mobile: { flexDirection: "column", gap: "32px" } }

      rootIds.push(sId)
    }

    // ── 7. Components Showcase (Bento Grid) ──
    {
      const sId = uid(), cId = uid(), headId = uid(), descId = uid(), gridId = uid()
      const components = [
        { icon: "navigation", title: "Navbar", desc: "Logo, dynamic menu, mega menu, CTA, mobile responsive" },
        { icon: "type", title: "Hero", desc: "Centered, split, video, app landing — with animations" },
        { icon: "grid-3x3", title: "Features", desc: "3-column grids, bento, icon list, cards" },
        { icon: "message-square", title: "Testimonials", desc: "Quotes, cards, carousel with avatars" },
        { icon: "credit-card", title: "Pricing", desc: "2 or 3 plans, highlighted, annual toggle" },
        { icon: "help-circle", title: "FAQ", desc: "Accordion, stacked, with categories" },
        { icon: "image", title: "Gallery", desc: "Masonry grid, lightbox, filters" },
        { icon: "mail", title: "Forms", desc: "Contact, newsletter, multi-step" },
        { icon: "footer", title: "Footers", desc: "4 columns, minimal, with newsletter" },
      ]
      const cardIds = components.map(() => ({ wrap: uid(), icon: uid(), title: uid(), desc: uid() }))

      allNodes[sId] = node(sId, "section", null, [cId], {
        backgroundColor: D.bg, paddingTop: "100px", paddingBottom: "100px",
        paddingLeft: "24px", paddingRight: "24px",
      }, {}, "Components")

      allNodes[cId] = node(cId, "container", sId, [headId, descId, gridId], {
        display: "flex", flexDirection: "column",
        maxWidth: "1280px", width: "100%", gap: "56px", alignItems: "center",
        marginLeft: "auto", marginRight: "auto",
      })

      allNodes[headId] = node(headId, "heading", cId, [], {
        fontSize: "44px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: D.text, textAlign: "center", lineHeight: "1.15", letterSpacing: "-0.03em",
      }, { text: "60+ ready-to-use components", level: "h2", animation: "slide-up", animationDuration: "0.7s" })

      allNodes[descId] = node(descId, "text", cId, [], {
        fontSize: "18px", fontFamily: FONT, color: D.textMuted,
        textAlign: "center", maxWidth: "520px",
      }, { text: "Professional pre-built sections. Drag, customize, publish." })

      allNodes[gridId] = node(gridId, "grid", cId, cardIds.map(c => c.wrap), {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", width: "100%",
      }, { animation: "gsap-stagger-grid", animationDuration: "0.6s", gsapStaggerPattern: "linear" })

      components.forEach((comp, i) => {
        const { wrap, icon, title, desc } = cardIds[i]
        allNodes[wrap] = node(wrap, "flex", gridId, [icon, title, desc], {
          display: "flex", flexDirection: "column", gap: "12px",
          paddingTop: "24px", paddingBottom: "24px", paddingLeft: "24px", paddingRight: "24px",
          borderRadius: "14px", backgroundColor: D.bgCard,
          borderWidth: "1px", borderStyle: "solid", borderColor: D.border,
        }, { hoverY: -2, hoverBorderColor: D.accent })

        allNodes[icon] = node(icon, "icon", wrap, [], {
          color: D.accentLight,
        }, { iconName: comp.icon, iconSize: 22 })

        allNodes[title] = node(title, "heading", wrap, [], {
          fontSize: "16px", fontWeight: "600", fontFamily: FONT_HEADING, color: D.text,
        }, { text: comp.title, level: "h4" })

        allNodes[desc] = node(desc, "text", wrap, [], {
          fontSize: "13px", fontFamily: FONT, color: D.textMuted, lineHeight: "1.5",
        }, { text: comp.desc })
      })

      allNodes[sId].responsiveStyles = { tablet: { paddingTop: "80px", paddingBottom: "80px" }, mobile: { paddingTop: "60px", paddingBottom: "60px" } }
      allNodes[headId].responsiveStyles = { tablet: { fontSize: "36px" }, mobile: { fontSize: "30px" } }
      allNodes[gridId].responsiveStyles = { tablet: { gridTemplateColumns: "1fr 1fr" }, mobile: { gridTemplateColumns: "1fr" } }

      rootIds.push(sId)
    }

    // ── 8. Gallery Grid ──
    {
      const sId = uid(), cId = uid(), headId = uid(), gridId = uid()
      const imgs = Array.from({ length: 6 }, () => uid())

      allNodes[sId] = node(sId, "section", null, [cId], {
        backgroundColor: D.bgCard, paddingTop: "100px", paddingBottom: "100px",
        paddingLeft: "24px", paddingRight: "24px",
      }, {}, "Gallery")

      allNodes[cId] = node(cId, "container", sId, [headId, gridId], {
        display: "flex", flexDirection: "column",
        maxWidth: "1280px", width: "100%", gap: "40px", alignItems: "center",
        marginLeft: "auto", marginRight: "auto",
      })

      allNodes[headId] = node(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: D.text, textAlign: "center",
      }, { text: "Editor preview", level: "h2", animation: "fade-in", animationDuration: "0.7s" })

      allNodes[gridId] = node(gridId, "grid", cId, imgs, {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", width: "100%",
      })

      imgs.forEach((id, i) => {
        allNodes[id] = node(id, "image", gridId, [], {
          width: "100%", height: "260px", borderRadius: "12px",
          backgroundColor: D.bg, borderWidth: "1px", borderStyle: "solid", borderColor: D.border,
        }, { src: getPlaceholder("portfolio", i), alt: "Screenshot Pages", objectFit: "cover", hoverScale: 1.02 })
      })

      allNodes[sId].responsiveStyles = { tablet: { paddingTop: "80px", paddingBottom: "80px" }, mobile: { paddingTop: "60px", paddingBottom: "60px" } }
      allNodes[headId].responsiveStyles = { tablet: { fontSize: "30px" }, mobile: { fontSize: "26px" } }
      allNodes[gridId].responsiveStyles = { tablet: { gridTemplateColumns: "1fr 1fr" }, mobile: { gridTemplateColumns: "1fr" } }

      rootIds.push(sId)
    }

    // ── 9. Testimonial ──
    {
      const sId = uid(), cId = uid(), quoteIconId = uid(), quoteId = uid()
      const authorRowId = uid(), avatarId = uid(), authorColId = uid(), nameId = uid(), roleId = uid()

      allNodes[sId] = node(sId, "section", null, [cId], {
        backgroundColor: D.bg, paddingTop: "100px", paddingBottom: "100px",
        paddingLeft: "24px", paddingRight: "24px",
      }, {}, "Testimonial")

      allNodes[cId] = node(cId, "container", sId, [quoteIconId, quoteId, authorRowId], {
        display: "flex", flexDirection: "column",
        maxWidth: "640px", width: "100%", gap: "28px", alignItems: "center",
        marginLeft: "auto", marginRight: "auto",
      })

      allNodes[quoteIconId] = node(quoteIconId, "icon", cId, [], {
        color: D.accent, opacity: 0.5,
      }, { iconName: "quote", iconSize: 40 })

      allNodes[quoteId] = node(quoteId, "text", cId, [], {
        fontSize: "22px", fontWeight: "400", fontFamily: FONT,
        color: D.text, textAlign: "center", lineHeight: "1.7", fontStyle: "italic",
      }, { text: "Pages has transformed the way we build websites. The editor is incredibly intuitive and the pre-built components save us hours of development.", animation: "fade-in", animationDuration: "0.8s" })

      allNodes[authorRowId] = node(authorRowId, "flex", cId, [avatarId, authorColId], {
        display: "flex", flexDirection: "row", gap: "12px", alignItems: "center",
      })

      allNodes[avatarId] = node(avatarId, "image", authorRowId, [], {
        width: "44px", height: "44px", borderRadius: "50%",
        backgroundColor: D.accent,
      }, { src: getPlaceholder("avatar", 0), alt: "Avatar", objectFit: "cover" })

      allNodes[authorColId] = node(authorColId, "flex", authorRowId, [nameId, roleId], {
        display: "flex", flexDirection: "column", gap: "2px",
      })

      allNodes[nameId] = node(nameId, "heading", authorColId, [], {
        fontSize: "15px", fontWeight: "600", fontFamily: FONT_HEADING, color: D.text,
      }, { text: "Amine El Ouahabi", level: "h4" })

      allNodes[roleId] = node(roleId, "text", authorColId, [], {
        fontSize: "13px", fontFamily: FONT, color: D.textMuted,
      }, { text: "Founder, Kitab" })

      allNodes[sId].responsiveStyles = { tablet: { paddingTop: "80px", paddingBottom: "80px" }, mobile: { paddingTop: "60px", paddingBottom: "60px" } }
      allNodes[quoteId].responsiveStyles = { mobile: { fontSize: "18px" } }

      rootIds.push(sId)
    }

    // ── 10. CTA Section ──
    {
      const sId = uid(), cId = uid(), h2Id = uid(), descId = uid()
      const btnRowId = uid(), btn1Id = uid(), btn2Id = uid()

      allNodes[sId] = node(sId, "section", null, [cId], {
        backgroundColor: D.bgCard, paddingTop: "100px", paddingBottom: "100px",
        paddingLeft: "24px", paddingRight: "24px",
        borderTopWidth: "1px", borderStyle: "solid", borderColor: D.border,
      }, {}, "CTA")

      allNodes[cId] = node(cId, "container", sId, [h2Id, descId, btnRowId], {
        display: "flex", flexDirection: "column",
        maxWidth: "640px", width: "100%", gap: "24px", alignItems: "center",
        marginLeft: "auto", marginRight: "auto",
      })

      allNodes[h2Id] = node(h2Id, "heading", cId, [], {
        fontSize: "44px", fontWeight: "700", fontFamily: FONT_HEADING,
        color: D.text, textAlign: "center", lineHeight: "1.15", letterSpacing: "-0.03em",
      }, { text: "Ready to create?", level: "h2", animation: "slide-up", animationDuration: "0.7s" })

      allNodes[descId] = node(descId, "text", cId, [], {
        fontSize: "18px", fontFamily: FONT, color: D.textMuted,
        textAlign: "center", lineHeight: "1.6",
      }, { text: "Get started for free. Create your first page in minutes. No credit card required." })

      allNodes[btnRowId] = node(btnRowId, "flex", cId, [btn1Id, btn2Id], {
        display: "flex", flexDirection: "row", gap: "12px",
        alignItems: "center", justifyContent: "center", marginTop: "8px",
      })

      allNodes[btn1Id] = node(btn1Id, "button", btnRowId, [], {
        backgroundImage: D.gradient,
        color: "#ffffff", paddingTop: "14px", paddingBottom: "14px",
        paddingLeft: "36px", paddingRight: "36px",
        borderRadius: "12px", fontSize: "16px", fontWeight: "600", fontFamily: FONT,
      }, { text: "Create my page", variant: "primary", hoverScale: 1.03, hoverY: -2 })

      allNodes[btn2Id] = node(btn2Id, "button", btnRowId, [], {
        backgroundColor: "transparent", color: D.textMuted,
        paddingTop: "14px", paddingBottom: "14px",
        paddingLeft: "24px", paddingRight: "24px",
        fontSize: "15px", fontWeight: "500", fontFamily: FONT,
      }, { text: "View templates →", variant: "ghost" })

      allNodes[sId].responsiveStyles = { tablet: { paddingTop: "80px", paddingBottom: "80px" }, mobile: { paddingTop: "60px", paddingBottom: "60px" } }
      allNodes[h2Id].responsiveStyles = { tablet: { fontSize: "36px" }, mobile: { fontSize: "30px" } }
      allNodes[btnRowId].responsiveStyles = { mobile: { flexDirection: "column", width: "100%" } }

      rootIds.push(sId)
    }

    // ── 11. Footer ──
    {
      const sId = uid(), cId = uid()
      const topRowId = uid(), brandColId = uid(), logoId = uid(), brandDescId = uid()
      const col1Id = uid(), col1HeadId = uid()
      const col2Id = uid(), col2HeadId = uid()
      const col3Id = uid(), col3HeadId = uid()
      const bottomId = uid(), copyId = uid()

      const col1Links = [
        { text: "Editor", id: uid() },
        { text: "Components", id: uid() },
        { text: "Templates", id: uid() },
        { text: "Export", id: uid() },
      ]
      const col2Links = [
        { text: "Documentation", id: uid() },
        { text: "Tutorials", id: uid() },
        { text: "Blog", id: uid() },
        { text: "Changelog", id: uid() },
      ]
      const col3Links = [
        { text: "About", id: uid() },
        { text: "Contact", id: uid() },
        { text: "Privacy", id: uid() },
        { text: "Terms", id: uid() },
      ]

      allNodes[sId] = node(sId, "section", null, [cId], {
        backgroundColor: D.bg, paddingTop: "64px", paddingBottom: "32px",
        paddingLeft: "24px", paddingRight: "24px",
        borderTopWidth: "1px", borderStyle: "solid", borderColor: D.border,
      }, {}, "Footer")

      allNodes[cId] = node(cId, "container", sId, [topRowId, bottomId], {
        display: "flex", flexDirection: "column",
        maxWidth: "1280px", width: "100%", gap: "40px",
        marginLeft: "auto", marginRight: "auto",
      })

      allNodes[topRowId] = node(topRowId, "flex", cId, [brandColId, col1Id, col2Id, col3Id], {
        display: "flex", flexDirection: "row", gap: "48px", width: "100%",
        justifyContent: "space-between",
      })

      // Brand column
      allNodes[brandColId] = node(brandColId, "flex", topRowId, [logoId, brandDescId], {
        display: "flex", flexDirection: "column", gap: "12px", maxWidth: "240px",
      })
      allNodes[logoId] = node(logoId, "heading", brandColId, [], {
        fontSize: "18px", fontWeight: "700", fontFamily: FONT_HEADING, color: D.text,
      }, { text: "Pages", level: "h4" })
      allNodes[brandDescId] = node(brandDescId, "text", brandColId, [], {
        fontSize: "13px", fontFamily: FONT, color: D.textMuted, lineHeight: "1.6",
      }, { text: "Visual page builder by Kitab. Create, animate, export." })

      // Link columns
      const buildLinkCol = (colId: string, headId: string, title: string, links: { text: string; id: string }[]) => {
        allNodes[colId] = node(colId, "flex", topRowId, [headId, ...links.map(l => l.id)], {
          display: "flex", flexDirection: "column", gap: "10px",
        })
        allNodes[headId] = node(headId, "text", colId, [], {
          fontSize: "12px", fontWeight: "600", fontFamily: FONT,
          color: D.textDim, letterSpacing: "0.06em", textTransform: "uppercase",
        }, { text: title })
        links.forEach(link => {
          allNodes[link.id] = node(link.id, "text", colId, [], {
            fontSize: "14px", fontFamily: FONT, color: D.textMuted,
          }, { text: link.text })
        })
      }

      buildLinkCol(col1Id, col1HeadId, "Product", col1Links)
      buildLinkCol(col2Id, col2HeadId, "Resources", col2Links)
      buildLinkCol(col3Id, col3HeadId, "Company", col3Links)

      // Bottom
      allNodes[bottomId] = node(bottomId, "flex", cId, [copyId], {
        display: "flex", flexDirection: "row", justifyContent: "center",
        paddingTop: "24px", borderTopWidth: "1px", borderStyle: "solid", borderColor: D.border,
      })
      allNodes[copyId] = node(copyId, "text", bottomId, [], {
        fontSize: "13px", fontFamily: FONT, color: D.textDim, textAlign: "center",
      }, { text: "© 2026 Kitab. All rights reserved." })

      allNodes[topRowId].responsiveStyles = { mobile: { flexDirection: "column", gap: "32px" } }

      rootIds.push(sId)
    }

    return { nodes: allNodes, rootNodeIds: rootIds }
  },
}

export const showcaseComponents: ComponentDefinition[] = [
  showcaseLanding,
]
