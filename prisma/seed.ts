import "dotenv/config"
import { PrismaClient } from "../src/generated/prisma/client.js"
import { PrismaLibSql } from "@prisma/adapter-libsql"
import bcrypt from "bcryptjs"

const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL || "file:./dev.db",
})
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log("Seeding clean database...")

  // ──────────────────────────────────────────────
  // Tenant
  // ──────────────────────────────────────────────
  const tenant = await prisma.tenant.upsert({
    where: { slug: "default" },
    update: {},
    create: {
      name: "Default",
      slug: "default",
      subdomain: "default",
      plan: "pro",
      brandColors: JSON.stringify({
        primary: "#000000",
        secondary: "#666666",
        accent: "#000000",
      }),
    },
  })

  console.log(`  Tenant: ${tenant.name} (${tenant.id})`)

  // ──────────────────────────────────────────────
  // Admin User
  // ──────────────────────────────────────────────
  const adminEmail = process.env.ADMIN_EMAIL || "admin@kitab.dev"
  const adminPassword = process.env.ADMIN_PASSWORD || "changeme"

  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    console.warn("  ⚠ ADMIN_EMAIL/ADMIN_PASSWORD not set — using defaults. Change these for production!")
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 12)

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      hashedPassword: hashedPassword,
      name: "Admin",
      role: "super_admin",
      tenantId: tenant.id,
    },
  })

  console.log(`  Admin: ${admin.email}`)

  // ──────────────────────────────────────────────
  // Site
  // ──────────────────────────────────────────────
  const globalStyles = JSON.stringify({
    fonts: { heading: "Inter", body: "Inter" },
    colors: {
      primary: "#000000",
      secondary: "#666666",
      accent: "#000000",
      background: "#ffffff",
      foreground: "#111111",
      muted: "#f5f5f5",
    },
    spacing: { sectionPadding: "80px", maxWidth: "1280px" },
  })

  const site = await prisma.site.upsert({
    where: { tenantId_slug: { tenantId: tenant.id, slug: "my-site" } },
    update: {},
    create: {
      name: "My Site",
      slug: "my-site",
      status: "published",
      tenantId: tenant.id,
      defaultLanguage: "en",
      availableLanguages: "en",
      globalStyles,
      seoTitle: "My Site",
      seoDescription: "A website built with Pages",
      seoTitlePattern: "{page_title} | {site_title}",
    },
  })

  console.log(`  Site: ${site.name} (${site.id})`)

  // ──────────────────────────────────────────────
  // Home Page (blank v2)
  // ──────────────────────────────────────────────
  const v2Document = {
    version: 2,
    rootNodeIds: [],
    nodes: {},
  }

  const homePage = await prisma.page.upsert({
    where: {
      siteId_slug_languageCode: {
        siteId: site.id,
        slug: "index",
        languageCode: "en",
      },
    },
    update: {},
    create: {
      title: "Home",
      slug: "index",
      pageType: "home",
      isPublished: true,
      siteId: site.id,
      languageCode: "en",
      sortOrder: 0,
      sections: {
        create: [
          {
            blockType: "__v2_document__",
            sortOrder: 0,
            variant: "default",
            content: JSON.stringify(v2Document),
            styles: "{}",
          },
        ],
      },
    },
  })

  console.log(`  Home page: ${homePage.title} (${homePage.id})`)

  // ──────────────────────────────────────────────
  // Showcase Landing Page — Showcase Landing Page
  // Pre-built page demonstrating all features
  // ──────────────────────────────────────────────
  const showcaseDocument = buildShowcasePageDocument()

  const showcasePage = await prisma.page.upsert({
    where: {
      siteId_slug_languageCode: {
        siteId: site.id,
        slug: "showcase",
        languageCode: "en",
      },
    },
    update: {},
    create: {
      title: "Pages — Showcase",
      slug: "showcase",
      pageType: "page",
      isPublished: true,
      siteId: site.id,
      languageCode: "en",
      sortOrder: 1,
      sections: {
        create: [
          {
            blockType: "__v2_document__",
            sortOrder: 0,
            variant: "v2",
            content: JSON.stringify(showcaseDocument),
            styles: "{}",
          },
        ],
      },
    },
  })

  console.log(`  Showcase page: ${showcasePage.title} (${showcasePage.id})`)

  console.log("\nSeed complete!")
  console.log(`  Login: ${adminEmail} / ${adminPassword}`)
}

// ──────────────────────────────────────────────
// Showcase Page Document Builder
// ──────────────────────────────────────────────

function sid(): string {
  return crypto.randomUUID().slice(0, 12)
}

interface SeedNode {
  id: string
  type: string
  parentId: string | null
  children: string[]
  styles: Record<string, unknown>
  props: Record<string, unknown>
  label?: string
  responsiveStyles?: Record<string, Record<string, unknown>>
}

function sn(
  id: string, type: string, parentId: string | null, children: string[],
  styles: Record<string, unknown>, props: Record<string, unknown> = {}, label?: string
): SeedNode {
  return { id, type, parentId, children, styles, props, label }
}

function buildShowcasePageDocument() {
  const nodes: Record<string, SeedNode> = {}
  const rootIds: string[] = []
  const F = "'Inter', sans-serif"
  const D = {
    bg: "#09090b", bgCard: "#18181b", text: "#fafafa", textMuted: "#a1a1aa",
    textDim: "#71717a", accent: "#6366f1", accentLight: "#818cf8",
    accentBg: "rgba(99,102,241,0.12)", border: "#27272a", borderLight: "#1f1f23",
    gradient: "linear-gradient(135deg, #6366f1, #a855f7, #ec4899)",
  }

  // ── Navbar ──
  const navId = sid()
  nodes[navId] = {
    id: navId, type: "navbar", parentId: null, children: [],
    styles: { backgroundColor: D.bg, color: D.text, fontFamily: F },
    props: {
      logoText: "Pages", navVariant: "centered", navSticky: true,
      navMobileStyle: "fullscreen", navShowButton: true,
      navButtonText: "Get Started", navButtonHref: "#cta",
      navButtonStyle: "primary", navButtonBg: D.accent, navButtonColor: "#ffffff",
      menuItems: [
        { id: sid(), label: "Features", href: "#features" },
        { id: sid(), label: "Components", href: "#components" },
        { id: sid(), label: "Gallery", href: "#gallery" },
      ],
    },
    label: "Navbar",
  }
  rootIds.push(navId)

  // ── Hero ──
  {
    const s = sid(), c = sid(), tag = sid(), h1 = sid(), desc = sid()
    const br = sid(), b1 = sid(), b2 = sid(), glow = sid()

    nodes[s] = sn(s, "section", null, [glow, c], {
      backgroundColor: D.bg, paddingTop: "140px", paddingBottom: "120px",
      paddingLeft: "24px", paddingRight: "24px", position: "relative", overflow: "hidden",
    }, {}, "Hero")
    nodes[s].responsiveStyles = { tablet: { paddingTop: "100px", paddingBottom: "80px" }, mobile: { paddingTop: "80px", paddingBottom: "60px" } }

    nodes[glow] = sn(glow, "container", s, [], {
      position: "absolute", top: "-200px", left: "50%", width: "600px", height: "600px",
      borderRadius: "50%", backgroundImage: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)",
      filter: "blur(60px)", transform: "translateX(-50%)", zIndex: 0,
    })

    nodes[c] = sn(c, "container", s, [tag, h1, desc, br], {
      display: "flex", flexDirection: "column", alignItems: "center",
      maxWidth: "800px", marginLeft: "auto", marginRight: "auto",
      gap: "24px", position: "relative", zIndex: 1,
    })

    nodes[tag] = sn(tag, "text", c, [], {
      fontSize: "13px", fontWeight: "600", fontFamily: F, color: D.accentLight,
      letterSpacing: "0.08em", textTransform: "uppercase",
      backgroundColor: D.accentBg, paddingTop: "6px", paddingBottom: "6px",
      paddingLeft: "16px", paddingRight: "16px", borderRadius: "100px",
      borderWidth: "1px", borderStyle: "solid", borderColor: "rgba(99,102,241,0.2)",
    }, { text: "New — Built-in GSAP Animations", animation: "fade-in", animationDuration: "0.8s" })

    nodes[h1] = sn(h1, "heading", c, [], {
      fontSize: "72px", fontWeight: "700", fontFamily: F, lineHeight: "1.05",
      letterSpacing: "-0.04em", textAlign: "center", color: D.text,
    }, { text: "Build stunning\nweb pages", level: "h1", animation: "slide-up", animationDuration: "0.8s", animationDelay: "0.1s" })
    nodes[h1].responsiveStyles = { tablet: { fontSize: "52px" }, mobile: { fontSize: "38px" } }

    nodes[desc] = sn(desc, "text", c, [], {
      fontSize: "19px", fontFamily: F, lineHeight: "1.7", textAlign: "center",
      color: D.textMuted, maxWidth: "560px",
    }, { text: "A powerful visual editor with 17 element types, 60+ components, advanced animations, and HTML export. Built for agencies and demanding creators.", animation: "fade-in", animationDuration: "0.8s", animationDelay: "0.3s" })

    nodes[br] = sn(br, "flex", c, [b1, b2], {
      display: "flex", flexDirection: "row", gap: "12px",
      alignItems: "center", justifyContent: "center", marginTop: "8px",
    }, { animation: "fade-in", animationDuration: "0.8s", animationDelay: "0.5s" })
    nodes[br].responsiveStyles = { mobile: { flexDirection: "column", width: "100%" } }

    nodes[b1] = sn(b1, "button", br, [], {
      backgroundImage: D.gradient, color: "#ffffff",
      paddingTop: "14px", paddingBottom: "14px", paddingLeft: "32px", paddingRight: "32px",
      borderRadius: "12px", fontSize: "15px", fontWeight: "600", fontFamily: F,
    }, { text: "Try for free", variant: "primary", hoverScale: 1.03, hoverY: -2 })

    nodes[b2] = sn(b2, "button", br, [], {
      backgroundColor: "transparent", color: D.textMuted,
      paddingTop: "14px", paddingBottom: "14px", paddingLeft: "32px", paddingRight: "32px",
      borderRadius: "12px", fontSize: "15px", fontWeight: "500", fontFamily: F,
      borderWidth: "1px", borderStyle: "solid", borderColor: D.border,
    }, { text: "View demo →", variant: "outline" })

    rootIds.push(s)
  }

  // ── Feature Ticker Marquee ──
  {
    const s = sid(), c = sid(), lab = sid(), m = sid()
    const names = ["Visual Editor", "17 Elements", "60+ Components", "CSS Animations", "Built-in GSAP", "HTML Export", "Responsive", "Templates", "Multi-language"]
    const ids = names.map(() => sid())

    nodes[s] = sn(s, "section", null, [c], {
      backgroundColor: D.bg, paddingTop: "40px", paddingBottom: "40px",
      paddingLeft: "24px", paddingRight: "24px",
      borderTopWidth: "1px", borderBottomWidth: "1px", borderStyle: "solid", borderColor: D.borderLight,
      overflow: "hidden",
    }, {}, "Ticker")

    nodes[c] = sn(c, "container", s, [lab, m], {
      display: "flex", flexDirection: "column",
      maxWidth: "1280px", width: "100%", gap: "20px", alignItems: "center",
      marginLeft: "auto", marginRight: "auto",
    })

    nodes[lab] = sn(lab, "text", c, [], {
      fontSize: "12px", fontWeight: "500", fontFamily: F, color: D.textDim,
      letterSpacing: "0.1em", textTransform: "uppercase", textAlign: "center",
    }, { text: "Everything you need" })

    nodes[m] = sn(m, "marquee", c, ids, {
      width: "100%", overflow: "hidden", display: "flex", alignItems: "center",
    }, { marqueeSpeed: "30s", marqueeDirection: "left", marqueePauseOnHover: true, marqueeGap: "32px", marqueeFade: true, marqueeFadeWidth: "80px" })

    names.forEach((name, i) => {
      nodes[ids[i]] = sn(ids[i], "text", m, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: F, color: D.textMuted,
        whiteSpace: "nowrap", paddingTop: "8px", paddingBottom: "8px",
        paddingLeft: "20px", paddingRight: "20px", borderRadius: "100px",
        borderWidth: "1px", borderStyle: "solid", borderColor: D.border, backgroundColor: D.bgCard,
      }, { text: name })
    })

    rootIds.push(s)
  }

  // ── Features Grid (6 cards) ──
  {
    const s = sid(), c = sid(), h = sid(), d = sid(), g = sid()
    const feats = [
      { icon: "mouse-pointer-2", title: "Drag & Drop Editor", desc: "Drag and drop elements onto the canvas. Resize and style everything visually." },
      { icon: "layers", title: "17 Element Types", desc: "Section, container, flex, grid, heading, text, image, button, icon, video, form, marquee, and more." },
      { icon: "wand-2", title: "60+ Components", desc: "Navbars, heroes, features, testimonials, pricing, FAQ, galleries, timelines — ready to use." },
      { icon: "sparkles", title: "Advanced Animations", desc: "CSS animations + GSAP: text reveal, counters, parallax, scroll pin, stagger grid." },
      { icon: "smartphone", title: "100% Responsive", desc: "Edit each breakpoint independently. Your site adapts perfectly to any screen." },
      { icon: "download", title: "HTML Export", desc: "Export your page as standalone HTML with styles, fonts, animations — ready to deploy." },
    ]
    const cids = feats.map(() => ({ w: sid(), i: sid(), t: sid(), d: sid() }))

    nodes[s] = sn(s, "section", null, [c], {
      backgroundColor: D.bg, paddingTop: "100px", paddingBottom: "100px",
      paddingLeft: "24px", paddingRight: "24px",
    }, {}, "Features")
    nodes[s].responsiveStyles = { tablet: { paddingTop: "80px", paddingBottom: "80px" }, mobile: { paddingTop: "60px", paddingBottom: "60px" } }

    nodes[c] = sn(c, "container", s, [h, d, g], {
      display: "flex", flexDirection: "column",
      maxWidth: "1280px", width: "100%", gap: "56px", alignItems: "center",
      marginLeft: "auto", marginRight: "auto",
    })

    nodes[h] = sn(h, "heading", c, [], {
      fontSize: "44px", fontWeight: "700", fontFamily: F, color: D.text,
      textAlign: "center", lineHeight: "1.15", letterSpacing: "-0.03em",
    }, { text: "Everything to create without limits", level: "h2", animation: "slide-up", animationDuration: "0.7s" })
    nodes[h].responsiveStyles = { tablet: { fontSize: "36px" }, mobile: { fontSize: "30px" } }

    nodes[d] = sn(d, "text", c, [], {
      fontSize: "18px", fontFamily: F, color: D.textMuted,
      textAlign: "center", maxWidth: "540px", lineHeight: "1.6",
    }, { text: "A complete editor that combines power and simplicity." })

    nodes[g] = sn(g, "grid", c, cids.map(x => x.w), {
      display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "20px", width: "100%",
    })
    nodes[g].responsiveStyles = { tablet: { gridTemplateColumns: "1fr 1fr" }, mobile: { gridTemplateColumns: "1fr" } }

    feats.forEach((f, i) => {
      const { w, i: ic, t, d: de } = cids[i]
      nodes[w] = sn(w, "flex", g, [ic, t, de], {
        display: "flex", flexDirection: "column", gap: "16px",
        paddingTop: "28px", paddingBottom: "28px", paddingLeft: "28px", paddingRight: "28px",
        borderRadius: "16px", backgroundColor: D.bgCard,
        borderWidth: "1px", borderStyle: "solid", borderColor: D.border,
      }, { hoverY: -4, hoverShadow: "0 8px 32px rgba(99,102,241,0.08)", animation: "fade-in", animationDuration: "0.5s", animationDelay: `${i * 0.1}s` })

      nodes[ic] = sn(ic, "icon", w, [], { color: D.accentLight }, { iconName: f.icon, iconSize: 28 })
      nodes[t] = sn(t, "heading", w, [], {
        fontSize: "18px", fontWeight: "600", fontFamily: F, color: D.text,
      }, { text: f.title, level: "h3" })
      nodes[de] = sn(de, "text", w, [], {
        fontSize: "14px", fontFamily: F, color: D.textMuted, lineHeight: "1.65",
      }, { text: f.desc })
    })

    rootIds.push(s)
  }

  // ── Stats Bar ──
  {
    const s = sid(), c = sid(), r = sid()
    const stats = [
      { num: "17+", label: "Element Types" },
      { num: "60+", label: "Components" },
      { num: "8", label: "Templates" },
      { num: "1-click", label: "HTML Export" },
    ]
    const sids = stats.map(() => ({ col: sid(), num: sid(), lab: sid() }))

    nodes[s] = sn(s, "section", null, [c], {
      backgroundImage: D.gradient, paddingTop: "56px", paddingBottom: "56px",
      paddingLeft: "24px", paddingRight: "24px",
    }, {}, "Stats")

    nodes[c] = sn(c, "container", s, [r], {
      display: "flex", flexDirection: "column",
      maxWidth: "1280px", width: "100%", marginLeft: "auto", marginRight: "auto",
    })

    nodes[r] = sn(r, "flex", c, sids.map(x => x.col), {
      display: "flex", flexDirection: "row",
      justifyContent: "space-around", alignItems: "center", width: "100%",
    })
    nodes[r].responsiveStyles = { mobile: { flexDirection: "column", gap: "32px" } }

    stats.forEach((st, i) => {
      const { col, num, lab } = sids[i]
      nodes[col] = sn(col, "flex", r, [num, lab], {
        display: "flex", flexDirection: "column", alignItems: "center", gap: "4px",
      })
      nodes[num] = sn(num, "heading", col, [], {
        fontSize: "48px", fontWeight: "800", fontFamily: F, color: "#ffffff",
      }, { text: st.num, level: "h3" })
      nodes[num].responsiveStyles = { tablet: { fontSize: "36px" }, mobile: { fontSize: "32px" } }
      nodes[lab] = sn(lab, "text", col, [], {
        fontSize: "14px", fontFamily: F, color: "rgba(255,255,255,0.75)",
      }, { text: st.label })
    })

    rootIds.push(s)
  }

  // ── Testimonial ──
  {
    const s = sid(), c = sid(), qi = sid(), q = sid()
    const ar = sid(), av = sid(), ac = sid(), nm = sid(), rl = sid()

    nodes[s] = sn(s, "section", null, [c], {
      backgroundColor: D.bg, paddingTop: "100px", paddingBottom: "100px",
      paddingLeft: "24px", paddingRight: "24px",
    }, {}, "Testimonial")
    nodes[s].responsiveStyles = { tablet: { paddingTop: "80px", paddingBottom: "80px" }, mobile: { paddingTop: "60px", paddingBottom: "60px" } }

    nodes[c] = sn(c, "container", s, [qi, q, ar], {
      display: "flex", flexDirection: "column",
      maxWidth: "640px", width: "100%", gap: "28px", alignItems: "center",
      marginLeft: "auto", marginRight: "auto",
    })

    nodes[qi] = sn(qi, "icon", c, [], { color: D.accent, opacity: 0.5 }, { iconName: "quote", iconSize: 40 })

    nodes[q] = sn(q, "text", c, [], {
      fontSize: "22px", fontFamily: F, color: D.text, textAlign: "center",
      lineHeight: "1.7", fontStyle: "italic",
    }, { text: "Pages has transformed the way we build websites. The editor is incredibly intuitive and the pre-built components save us hours.", animation: "fade-in", animationDuration: "0.8s" })
    nodes[q].responsiveStyles = { mobile: { fontSize: "18px" } }

    nodes[ar] = sn(ar, "flex", c, [av, ac], {
      display: "flex", flexDirection: "row", gap: "12px", alignItems: "center",
    })

    nodes[av] = sn(av, "image", ar, [], {
      width: "44px", height: "44px", borderRadius: "50%", backgroundColor: D.accent,
    }, { src: "", alt: "Avatar", objectFit: "cover" })

    nodes[ac] = sn(ac, "flex", ar, [nm, rl], {
      display: "flex", flexDirection: "column", gap: "2px",
    })

    nodes[nm] = sn(nm, "heading", ac, [], {
      fontSize: "15px", fontWeight: "600", fontFamily: F, color: D.text,
    }, { text: "Amine El Ouahabi", level: "h4" })

    nodes[rl] = sn(rl, "text", ac, [], {
      fontSize: "13px", fontFamily: F, color: D.textMuted,
    }, { text: "Founder, Kitab" })

    rootIds.push(s)
  }

  // ── CTA ──
  {
    const s = sid(), c = sid(), h = sid(), d = sid()
    const br = sid(), b1 = sid(), b2 = sid()

    nodes[s] = sn(s, "section", null, [c], {
      backgroundColor: D.bgCard, paddingTop: "100px", paddingBottom: "100px",
      paddingLeft: "24px", paddingRight: "24px",
      borderTopWidth: "1px", borderStyle: "solid", borderColor: D.border,
    }, {}, "CTA")
    nodes[s].responsiveStyles = { tablet: { paddingTop: "80px", paddingBottom: "80px" }, mobile: { paddingTop: "60px", paddingBottom: "60px" } }

    nodes[c] = sn(c, "container", s, [h, d, br], {
      display: "flex", flexDirection: "column",
      maxWidth: "640px", width: "100%", gap: "24px", alignItems: "center",
      marginLeft: "auto", marginRight: "auto",
    })

    nodes[h] = sn(h, "heading", c, [], {
      fontSize: "44px", fontWeight: "700", fontFamily: F, color: D.text,
      textAlign: "center", lineHeight: "1.15", letterSpacing: "-0.03em",
    }, { text: "Ready to create?", level: "h2", animation: "slide-up", animationDuration: "0.7s" })
    nodes[h].responsiveStyles = { tablet: { fontSize: "36px" }, mobile: { fontSize: "30px" } }

    nodes[d] = sn(d, "text", c, [], {
      fontSize: "18px", fontFamily: F, color: D.textMuted,
      textAlign: "center", lineHeight: "1.6",
    }, { text: "Get started for free. Create your first page in minutes." })

    nodes[br] = sn(br, "flex", c, [b1, b2], {
      display: "flex", flexDirection: "row", gap: "12px",
      alignItems: "center", justifyContent: "center", marginTop: "8px",
    })
    nodes[br].responsiveStyles = { mobile: { flexDirection: "column", width: "100%" } }

    nodes[b1] = sn(b1, "button", br, [], {
      backgroundImage: D.gradient, color: "#ffffff",
      paddingTop: "14px", paddingBottom: "14px", paddingLeft: "36px", paddingRight: "36px",
      borderRadius: "12px", fontSize: "16px", fontWeight: "600", fontFamily: F,
    }, { text: "Create my page", variant: "primary", hoverScale: 1.03, hoverY: -2 })

    nodes[b2] = sn(b2, "button", br, [], {
      backgroundColor: "transparent", color: D.textMuted,
      paddingTop: "14px", paddingBottom: "14px", paddingLeft: "24px", paddingRight: "24px",
      fontSize: "15px", fontWeight: "500", fontFamily: F,
    }, { text: "View templates →", variant: "ghost" })

    rootIds.push(s)
  }

  // ── Footer ──
  {
    const s = sid(), c = sid(), top = sid(), brand = sid(), logo = sid(), bdesc = sid()
    const c1 = sid(), c1h = sid(), c2 = sid(), c2h = sid(), c3 = sid(), c3h = sid()
    const bot = sid(), copy = sid()

    const c1l = [sid(), sid(), sid(), sid()]
    const c2l = [sid(), sid(), sid(), sid()]
    const c3l = [sid(), sid(), sid(), sid()]

    nodes[s] = sn(s, "section", null, [c], {
      backgroundColor: D.bg, paddingTop: "64px", paddingBottom: "32px",
      paddingLeft: "24px", paddingRight: "24px",
      borderTopWidth: "1px", borderStyle: "solid", borderColor: D.border,
    }, {}, "Footer")

    nodes[c] = sn(c, "container", s, [top, bot], {
      display: "flex", flexDirection: "column",
      maxWidth: "1280px", width: "100%", gap: "40px",
      marginLeft: "auto", marginRight: "auto",
    })

    nodes[top] = sn(top, "flex", c, [brand, c1, c2, c3], {
      display: "flex", flexDirection: "row", gap: "48px", width: "100%",
      justifyContent: "space-between",
    })
    nodes[top].responsiveStyles = { mobile: { flexDirection: "column", gap: "32px" } }

    nodes[brand] = sn(brand, "flex", top, [logo, bdesc], {
      display: "flex", flexDirection: "column", gap: "12px", maxWidth: "240px",
    })
    nodes[logo] = sn(logo, "heading", brand, [], {
      fontSize: "18px", fontWeight: "700", fontFamily: F, color: D.text,
    }, { text: "Pages", level: "h4" })
    nodes[bdesc] = sn(bdesc, "text", brand, [], {
      fontSize: "13px", fontFamily: F, color: D.textMuted, lineHeight: "1.6",
    }, { text: "Visual page builder by Kitab. Create, animate, export." })

    // Columns
    const buildCol = (colId: string, headId: string, title: string, linkIds: string[], labels: string[]) => {
      nodes[colId] = sn(colId, "flex", top, [headId, ...linkIds], {
        display: "flex", flexDirection: "column", gap: "10px",
      })
      nodes[headId] = sn(headId, "text", colId, [], {
        fontSize: "12px", fontWeight: "600", fontFamily: F, color: D.textDim,
        letterSpacing: "0.06em", textTransform: "uppercase",
      }, { text: title })
      linkIds.forEach((lid, idx) => {
        nodes[lid] = sn(lid, "text", colId, [], {
          fontSize: "14px", fontFamily: F, color: D.textMuted,
        }, { text: labels[idx] })
      })
    }

    buildCol(c1, c1h, "Product", c1l, ["Editor", "Components", "Templates", "Export"])
    buildCol(c2, c2h, "Resources", c2l, ["Documentation", "Tutorials", "Blog", "Changelog"])
    buildCol(c3, c3h, "Company", c3l, ["About", "Contact", "Privacy", "Terms"])

    nodes[bot] = sn(bot, "flex", c, [copy], {
      display: "flex", flexDirection: "row", justifyContent: "center",
      paddingTop: "24px", borderTopWidth: "1px", borderStyle: "solid", borderColor: D.border,
    })
    nodes[copy] = sn(copy, "text", bot, [], {
      fontSize: "13px", fontFamily: F, color: D.textDim, textAlign: "center",
    }, { text: "© 2026 Kitab. All rights reserved." })

    rootIds.push(s)
  }

  return { version: 2, rootNodeIds: rootIds, nodes }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
