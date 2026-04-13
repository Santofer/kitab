import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import type { PageDocument, EditorNode, NodeStyles } from "@/types/editor-nodes"
import { getTextureSVGFilter } from "@/lib/texture-overlays"

type RouteParams = { params: Promise<{ pageId: string }> }

// GET /api/pages/[pageId]/export — Export page as standalone HTML
export async function GET(req: NextRequest, { params }: RouteParams) {
  const session = await auth()
  if (!session?.user?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { pageId } = await params
  const format = req.nextUrl.searchParams.get("format") || "html"

  const page = await prisma.page.findFirst({
    where: {
      id: pageId,
      site: { tenantId: session.user.tenantId },
    },
    include: {
      sections: { orderBy: { sortOrder: "asc" } },
    },
  })

  if (!page) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 })
  }

  // Fetch site header/footer documents
  const site = await prisma.site.findFirst({
    where: { id: page.siteId },
    select: { headerDocument: true, footerDocument: true },
  })

  let headerDoc: PageDocument | null = null
  let footerDoc: PageDocument | null = null

  if (site?.headerDocument) {
    try {
      const parsed = JSON.parse(site.headerDocument) as PageDocument
      if (parsed.version === 2) headerDoc = parsed
    } catch { /* ignore */ }
  }

  if (site?.footerDocument) {
    try {
      const parsed = JSON.parse(site.footerDocument) as PageDocument
      if (parsed.version === 2) footerDoc = parsed
    } catch { /* ignore */ }
  }

  // Find v2 document section
  const v2Section = page.sections.find((s) => s.blockType === "__v2_document__")
  if (!v2Section) {
    return NextResponse.json({ error: "No v2 document found" }, { status: 400 })
  }

  let doc: PageDocument
  try {
    doc = JSON.parse(v2Section.content as string)
  } catch {
    return NextResponse.json({ error: "Invalid document" }, { status: 400 })
  }

  if (format === "json") {
    return new NextResponse(JSON.stringify(doc, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="${page.slug}-export.json"`,
      },
    })
  }

  // Generate standalone HTML
  const html = generateStandaloneHTML(doc, page.title, headerDoc, footerDoc)

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `attachment; filename="${page.slug}.html"`,
    },
  })
}

function stylesToCSS(styles: NodeStyles): string {
  const map: Record<string, string> = {}

  // Direct mappings
  const directKeys: (keyof NodeStyles)[] = [
    "display", "flexDirection", "justifyContent", "alignItems", "gap", "flexWrap",
    "gridTemplateColumns", "gridTemplateRows", "position", "top", "right", "bottom", "left",
    "overflow", "width", "height", "minWidth", "maxWidth", "minHeight", "maxHeight",
    "aspectRatio", "marginTop", "marginRight", "marginBottom", "marginLeft",
    "paddingTop", "paddingRight", "paddingBottom", "paddingLeft",
    "fontFamily", "fontSize", "fontWeight", "fontStyle", "lineHeight", "letterSpacing",
    "textAlign", "textDecoration", "textTransform", "whiteSpace", "color",
    "backgroundColor", "backgroundImage", "backgroundSize", "backgroundPosition", "backgroundRepeat",
    "borderWidth", "borderStyle", "borderColor", "borderRadius",
    "borderTopWidth", "borderRightWidth", "borderBottomWidth", "borderLeftWidth",
    "borderTopLeftRadius", "borderTopRightRadius", "borderBottomRightRadius", "borderBottomLeftRadius",
    "boxShadow", "filter", "backdropFilter", "transform", "transition", "cursor", "mixBlendMode",
    "textShadow", "perspective", "transformOrigin", "clipPath", "borderImage",
  ]

  for (const key of directKeys) {
    const val = styles[key]
    if (val !== undefined && val !== null && val !== "") {
      const cssKey = String(key).replace(/[A-Z]/g, (m: string) => `-${m.toLowerCase()}`)
      map[cssKey] = String(val)
    }
  }

  if (styles.opacity !== undefined) map["opacity"] = String(styles.opacity)
  if (styles.zIndex !== undefined) map["z-index"] = String(styles.zIndex)
  if (styles.backgroundGradient) map["background-image"] = styles.backgroundGradient

  // Text effects (webkit-prefixed properties)
  if (styles.WebkitTextStroke) map["-webkit-text-stroke"] = String(styles.WebkitTextStroke)
  if (styles.WebkitBackgroundClip) map["-webkit-background-clip"] = String(styles.WebkitBackgroundClip)
  if (styles.WebkitTextFillColor) map["-webkit-text-fill-color"] = String(styles.WebkitTextFillColor)
  // When gradient text is enabled, backgroundImage is used for the gradient
  if (styles.WebkitBackgroundClip === "text" && styles.backgroundImage) {
    map["background-image"] = String(styles.backgroundImage)
  }

  return Object.entries(map).map(([k, v]) => `${k}: ${v}`).join("; ")
}

function renderNode(node: EditorNode, doc: PageDocument, indent: string): string {
  const style = stylesToCSS(node.styles)
  const styleAttr = style ? ` style="${style}"` : ""
  const dataAttr = ` data-node-id="${node.id}"`

  switch (node.type) {
    case "heading": {
      const tag = node.props.level || "h2"
      return `${indent}<${tag}${dataAttr}${styleAttr}>${escapeHTML(node.props.text as string || "")}</${tag}>`
    }
    case "text":
      return `${indent}<p${dataAttr}${styleAttr}>${escapeHTML(node.props.text as string || "")}</p>`
    case "button": {
      const href = node.props.href || "#"
      return `${indent}<a href="${escapeHTML(href as string)}"${dataAttr}${styleAttr} class="np-button">${escapeHTML(node.props.text as string || "")}</a>`
    }
    case "image":
      return `${indent}<img src="${escapeHTML(node.props.src as string || "")}" alt="${escapeHTML(node.props.alt as string || "")}"${dataAttr}${styleAttr} />`
    case "divider":
      return `${indent}<hr${dataAttr}${styleAttr} />`
    case "spacer":
      return `${indent}<div${dataAttr}${styleAttr}></div>`
    case "icon":
      return `${indent}<span${dataAttr}${styleAttr}>●</span>`
    case "video": {
      const url = node.props.videoUrl as string || ""
      return `${indent}<div${dataAttr}${styleAttr}><iframe src="${escapeHTML(url)}" style="width:100%;height:100%;border:none" allowfullscreen></iframe></div>`
    }
    case "lottie": {
      const lottieUrl = node.props.lottieUrl as string || ""
      const lottieLoop = node.props.lottieLoop !== false
      const lottieAutoplay = node.props.lottieAutoplay !== false
      const lottieSpeed = typeof node.props.lottieSpeed === "number" ? node.props.lottieSpeed : 1
      if (!lottieUrl) return `${indent}<div${dataAttr}${styleAttr}></div>`
      const lottieId = `lottie-${node.id}`
      return `${indent}<div id="${lottieId}"${dataAttr}${styleAttr}></div>
${indent}<script>
${indent}  (function(){
${indent}    var c=document.getElementById("${lottieId}");
${indent}    fetch("${escapeHTML(lottieUrl)}").then(function(r){return r.json()}).then(function(d){
${indent}      if(typeof lottie!=="undefined"){lottie.loadAnimation({container:c,animationData:d,loop:${lottieLoop},autoplay:${lottieAutoplay},rendererSettings:{progressiveLoad:true}}).setSpeed(${lottieSpeed})}
${indent}    }).catch(function(){c.textContent="Failed to load animation"});
${indent}  })();
${indent}</script>`
    }
    case "marquee": {
      const gap = (node.props.marqueeGap as string) || "24px"
      const speed = (node.props.marqueeSpeed as string) || "30s"
      const dir = (node.props.marqueeDirection as string) || "left"
      const childrenHtml = (node.children || [])
        .map((childId) => {
          const child = doc.nodes[childId]
          return child ? renderNode(child, doc, indent + "    ") : ""
        })
        .filter(Boolean)
        .join("\n")
      return `${indent}<div${dataAttr}${styleAttr}>
${indent}  <div style="display:flex;gap:${gap};align-items:center;animation:marquee-scroll ${speed} linear infinite${dir === "right" ? ";animation-direction:reverse" : ""};width:max-content">
${indent}    <div style="display:flex;gap:${gap};align-items:center;flex-shrink:0">
${childrenHtml}
${indent}    </div>
${indent}    <div style="display:flex;gap:${gap};align-items:center;flex-shrink:0" aria-hidden="true">
${childrenHtml}
${indent}    </div>
${indent}  </div>
${indent}</div>`
    }
    case "code-embed":
      return `${indent}${node.props.codeContent as string || ""}`
    case "form": {
      const formFields = (node.props.formFields || []) as Array<{
        id: string; type: string; label: string; placeholder: string; required: boolean; options?: string[]
      }>
      const formLayout = (node.props.formLayout as string) || "stacked"
      const submitText = (node.props.submitText as string) || "Send"
      const webhookUrl = node.props.formWebhookUrl as string | undefined
      const isInline = formLayout === "inline"
      const formStyle = style ? style + "; " : ""
      const layoutStyle = isInline
        ? `${formStyle}display:flex;flex-direction:row;gap:8px;align-items:flex-end;flex-wrap:wrap`
        : `${formStyle}display:flex;flex-direction:column;gap:16px;max-width:480px`
      const actionUrl = webhookUrl || "#"
      const fieldsHTML = formFields.map((f) => {
        const inputStyle = 'style="background:rgba(128,128,128,0.1);border:1px solid rgba(128,128,128,0.3);border-radius:8px;padding:8px 12px;font-size:14px;color:inherit;width:100%;outline:none"'
        if (f.type === "textarea") {
          return `${indent}  <div style="${isInline ? "flex:1 1 auto;min-width:180px" : "display:flex;flex-direction:column;gap:6px"}">
${!isInline && f.label ? `${indent}    <label style="font-size:14px;font-weight:500">${escapeHTML(f.label)}${f.required ? ' <span style="color:#ef4444">*</span>' : ""}</label>` : ""}
${indent}    <textarea name="${f.id}" placeholder="${escapeHTML(f.placeholder)}"${f.required ? " required" : ""} ${inputStyle} style="min-height:100px;resize:vertical"></textarea>
${indent}  </div>`
        }
        if (f.type === "select") {
          const opts = (f.options || []).map((o) => `<option value="${escapeHTML(o)}">${escapeHTML(o)}</option>`).join("")
          return `${indent}  <div style="${isInline ? "flex:1 1 auto;min-width:180px" : "display:flex;flex-direction:column;gap:6px"}">
${!isInline && f.label ? `${indent}    <label style="font-size:14px;font-weight:500">${escapeHTML(f.label)}${f.required ? ' <span style="color:#ef4444">*</span>' : ""}</label>` : ""}
${indent}    <select name="${f.id}"${f.required ? " required" : ""} ${inputStyle}><option value="">${escapeHTML(f.placeholder)}</option>${opts}</select>
${indent}  </div>`
        }
        if (f.type === "checkbox") {
          return `${indent}  <label style="display:flex;align-items:center;gap:8px;font-size:14px">
${indent}    <input type="checkbox" name="${f.id}"${f.required ? " required" : ""} />
${indent}    ${escapeHTML(f.placeholder)}
${indent}  </label>`
        }
        return `${indent}  <div style="${isInline ? "flex:1 1 auto;min-width:180px" : "display:flex;flex-direction:column;gap:6px"}">
${!isInline && f.label ? `${indent}    <label style="font-size:14px;font-weight:500">${escapeHTML(f.label)}${f.required ? ' <span style="color:#ef4444">*</span>' : ""}</label>` : ""}
${indent}    <input type="${f.type}" name="${f.id}" placeholder="${escapeHTML(f.placeholder)}"${f.required ? " required" : ""} ${inputStyle} />
${indent}  </div>`
      }).join("\n")
      const btnStyle = `style="border-radius:8px;background:#3b82f6;padding:${isInline ? "8px 20px" : "10px 24px"};font-size:14px;font-weight:500;color:#fff;border:none;cursor:pointer;white-space:nowrap;flex-shrink:0"`
      return `${indent}<form${dataAttr} action="${escapeHTML(actionUrl)}" method="POST" style="${layoutStyle}">
${fieldsHTML}
${indent}  <button type="submit" ${btnStyle}>${escapeHTML(submitText)}</button>
${indent}</form>`
    }
    default: {
      // Container types
      const tag = node.tag || (node.type === "section" ? "section" : "div")
      // For grid elements, also include gridTemplateAreas from props
      let finalStyleAttr = styleAttr
      if (node.type === "grid" && node.props.gridTemplateAreas) {
        const areasCSS = `grid-template-areas: ${node.props.gridTemplateAreas}`
        const existingStyle = style ? `${style}; ${areasCSS}` : areasCSS
        finalStyleAttr = ` style="${existingStyle}"`
      }
      const children = (node.children || [])
        .map((childId) => {
          const child = doc.nodes[childId]
          return child ? renderNode(child, doc, indent + "  ") : ""
        })
        .filter(Boolean)
        .join("\n")
      return `${indent}<${tag}${dataAttr}${finalStyleAttr}>\n${children}\n${indent}</${tag}>`
    }
  }
}

function escapeHTML(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

// ---- GSAP Export Helpers ----

interface GsapExportNode {
  id: string
  animation: string
  duration: number
  delay: number
  easing: string
  props: Record<string, unknown>
}

function collectGsapNodes(doc: PageDocument): GsapExportNode[] {
  const nodes: GsapExportNode[] = []
  for (const node of Object.values(doc.nodes)) {
    const anim = node.props.animation as string
    if (anim && anim.startsWith("gsap-")) {
      nodes.push({
        id: node.id,
        animation: anim,
        duration: parseFloat((node.props.animationDuration as string) || "0.6"),
        delay: parseFloat((node.props.animationDelay as string) || "0"),
        easing: mapGsapEasing((node.props.animationEasing as string) || "ease-out"),
        props: node.props as Record<string, unknown>,
      })
    }
  }
  return nodes
}

function mapGsapEasing(easing: string): string {
  switch (easing) {
    case "ease-out": return "power2.out"
    case "ease-in": return "power2.in"
    case "ease-in-out": return "power2.inOut"
    case "spring": return "elastic.out(1, 0.5)"
    case "linear": return "none"
    default: return "power2.out"
  }
}

function generateGsapExport(nodes: GsapExportNode[]): { css: string; scripts: string; cdnTags: string } {
  if (nodes.length === 0) return { css: "", scripts: "", cdnTags: "" }

  const cdnTags = `  <script src="https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js"><\/script>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3/dist/ScrollTrigger.min.js"><\/script>`

  // Build per-node initialization code
  const initBlocks = nodes.map((n) => {
    const sel = `[data-node-id="${n.id}"]`

    switch (n.animation) {
      case "gsap-text-reveal": {
        const splitMode = (n.props.gsapTextSplit as string) || "chars"
        return `
    (function(){
      var el = document.querySelector('${sel}');
      if (!el) return;
      var text = el.textContent || "";
      if (!text) return;
      var fragments = ${splitMode === "chars"
        ? 'text.split("")'
        : splitMode === "words"
        ? 'text.split(/(\\s+)/)'
        : '[text]'};
      el.innerHTML = "";
      el.style.overflow = "hidden";
      var spans = [];
      fragments.forEach(function(frag) {
        var span = document.createElement("span");
        span.textContent = frag;
        span.style.display = "inline-block";
        span.style.opacity = "0";
        span.style.transform = "translateY(100%)";
        if (frag === " " || /^\\s+$/.test(frag)) {
          span.style.width = "0.3em";
          span.style.opacity = "1";
          span.style.transform = "none";
        } else {
          spans.push(span);
        }
        el.appendChild(span);
      });
      gsap.timeline({
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
        delay: ${n.delay}
      }).to(spans, { opacity: 1, y: 0, duration: ${n.duration * 0.6}, stagger: 0.03, ease: "${n.easing}" });
    })();`
      }

      case "gsap-counter": {
        const from = (n.props.gsapCounterFrom as number) ?? 0
        const to = (n.props.gsapCounterTo as number) ?? 100
        const suffix = (n.props.gsapCounterSuffix as string) || ""
        return `
    (function(){
      var el = document.querySelector('${sel}');
      if (!el) return;
      var obj = { val: ${from} };
      el.textContent = "${from}${escapeHTML(suffix)}";
      gsap.to(obj, {
        val: ${to}, duration: ${n.duration * 2}, delay: ${n.delay}, ease: "${n.easing}",
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
        onUpdate: function() { el.textContent = Math.round(obj.val) + "${escapeHTML(suffix)}"; }
      });
    })();`
      }

      case "gsap-scroll-pin": {
        const pinDuration = (n.props.gsapPinDuration as string) || "100vh"
        const scrub = n.props.gsapScrub !== false
        return `
    (function(){
      var el = document.querySelector('${sel}');
      if (!el) return;
      gsap.set(el, { opacity: 0, scale: 0.95 });
      var tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top center", end: "+=${pinDuration}", pin: true, scrub: ${scrub ? "1" : "false"}, pinSpacing: true }
      });
      tl.to(el, { opacity: 1, scale: 1, duration: 0.5, ease: "power2.out" })
        .to(el, { opacity: 0, scale: 1.05, duration: 0.5, ease: "power2.in" }, "+=0.5");
    })();`
      }

      case "gsap-parallax-deep": {
        const scrub = n.props.gsapScrub !== false
        return `
    (function(){
      var el = document.querySelector('${sel}');
      if (!el) return;
      gsap.to(el, {
        y: -100, scale: 1.05, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: ${scrub ? "1.5" : "false"} }
      });
    })();`
      }

      case "gsap-stagger-grid": {
        const pattern = (n.props.gsapStaggerPattern as string) || "linear"
        const fromStr = pattern === "center" ? '"center"'
          : pattern === "edges" ? '"edges"'
          : pattern === "random" ? '"random"'
          : '"start"'
        return `
    (function(){
      var el = document.querySelector('${sel}');
      if (!el) return;
      var children = Array.from(el.children);
      if (children.length === 0) return;
      gsap.set(children, { opacity: 0, y: 30, scale: 0.95 });
      gsap.to(children, {
        opacity: 1, y: 0, scale: 1, duration: ${n.duration * 0.6},
        stagger: { amount: ${n.duration}, from: ${fromStr} },
        ease: "${n.easing}", delay: ${n.delay},
        scrollTrigger: { trigger: el, start: "top 85%", once: true }
      });
    })();`
      }

      default:
        return ""
    }
  }).filter(Boolean).join("\n")

  // Initial hide CSS for non-counter GSAP nodes
  const hideCss = nodes
    .filter(n => n.animation !== "gsap-counter")
    .map(n => `    [data-node-id="${n.id}"] { opacity: 0; }`)
    .join("\n")

  const scripts = `  <script>
  gsap.registerPlugin(ScrollTrigger);
  document.addEventListener("DOMContentLoaded", function() {
${initBlocks}
  });
  <\/script>`

  return { css: hideCss, scripts, cdnTags }
}

// ---- Hover/Tap/Scroll Interaction Helpers ----

function generateInteractionCSS(doc: PageDocument): string {
  const rules: string[] = []

  for (const node of Object.values(doc.nodes)) {
    const p = node.props

    // ---- Hover / Tap ----
    const hasHover = !!(
      p.hoverScale || p.hoverRotate || p.hoverOpacity !== undefined ||
      p.hoverY || p.hoverX || p.hoverShadow ||
      p.hoverBackground || p.hoverColor || p.hoverBorderColor
    )
    const hasTap = !!(p.tapScale || p.tapRotate || p.tapOpacity !== undefined)

    if (hasHover || hasTap) {
      const transition = (p.hoverTransition as string) || "0.3s"
      const transitionProps = ["transform", "opacity", "box-shadow", "background-color", "color", "border-color", "filter"]
      const transitionCSS = transitionProps.map(prop => `${prop} ${transition} ease-out`).join(", ")

      // Base transition rule
      rules.push(`[data-node-id="${node.id}"] { transition: ${transitionCSS}; cursor: pointer; }`)

      // Hover rule
      if (hasHover) {
        const hoverTransformParts: string[] = []
        const hoverStyles: string[] = []

        if (p.hoverScale) hoverTransformParts.push(`scale(${p.hoverScale})`)
        if (p.hoverY) hoverTransformParts.push(`translateY(${p.hoverY}px)`)
        if (p.hoverX) hoverTransformParts.push(`translateX(${p.hoverX}px)`)
        if (p.hoverRotate) hoverTransformParts.push(`rotate(${p.hoverRotate}deg)`)

        if (hoverTransformParts.length > 0) {
          hoverStyles.push(`transform: ${hoverTransformParts.join(" ")}`)
        }
        if (p.hoverOpacity !== undefined) hoverStyles.push(`opacity: ${p.hoverOpacity}`)
        if (p.hoverShadow) hoverStyles.push(`box-shadow: ${p.hoverShadow}`)
        if (p.hoverBackground) hoverStyles.push(`background-color: ${p.hoverBackground}`)
        if (p.hoverColor) hoverStyles.push(`color: ${p.hoverColor}`)
        if (p.hoverBorderColor) hoverStyles.push(`border-color: ${p.hoverBorderColor}`)

        if (hoverStyles.length > 0) {
          rules.push(`[data-node-id="${node.id}"]:hover { ${hoverStyles.join("; ")}; }`)
        }
      }

      // Active/Tap rule
      if (hasTap) {
        const tapTransformParts: string[] = []
        const tapStyles: string[] = []

        if (p.tapScale) tapTransformParts.push(`scale(${p.tapScale})`)
        if (p.tapRotate) tapTransformParts.push(`rotate(${p.tapRotate}deg)`)

        if (tapTransformParts.length > 0) {
          tapStyles.push(`transform: ${tapTransformParts.join(" ")}`)
        }
        if (p.tapOpacity !== undefined) tapStyles.push(`opacity: ${p.tapOpacity}`)

        if (tapStyles.length > 0) {
          rules.push(`[data-node-id="${node.id}"]:active { ${tapStyles.join("; ")}; }`)
        }
      }
    }

    // ---- Scroll effects CSS ----
    const hasScrollEffect = !!(
      p.scrollParallax || p.scrollRotate ||
      p.scrollScale || p.scrollOpacity !== undefined ||
      p.scrollSticky
    )
    if (hasScrollEffect) {
      if (p.scrollSticky) {
        const offset = (p.scrollStickyOffset as string) || "0px"
        rules.push(`[data-node-id="${node.id}"] { position: sticky; top: ${offset}; z-index: 10; }`)
      }
      if (p.scrollParallax || p.scrollRotate || p.scrollScale || p.scrollOpacity !== undefined) {
        rules.push(`[data-node-id="${node.id}"] { will-change: transform, opacity; }`)
      }
    }
  }

  return rules.length > 0 ? rules.map(r => `    ${r}`).join("\n") : ""
}

function generateScrollEffectsScript(doc: PageDocument): string {
  interface ScrollEffectEntry {
    id: string
    parallax: number
    rotate: number
    scale: number
    opacity: number | undefined
  }

  const effects: ScrollEffectEntry[] = []

  for (const node of Object.values(doc.nodes)) {
    const p = node.props
    const hasEffect = !!(
      p.scrollParallax || p.scrollRotate ||
      p.scrollScale || p.scrollOpacity !== undefined
    )
    if (hasEffect) {
      effects.push({
        id: node.id,
        parallax: (p.scrollParallax as number) || 0,
        rotate: (p.scrollRotate as number) || 0,
        scale: (p.scrollScale as number) || 0,
        opacity: p.scrollOpacity as number | undefined,
      })
    }
  }

  if (effects.length === 0) return ""

  const configJSON = JSON.stringify(effects)

  return `  <script>
  (function(){
    var effects = ${configJSON};
    var elements = [];
    for (var i = 0; i < effects.length; i++) {
      var el = document.querySelector('[data-node-id="' + effects[i].id + '"]');
      if (el) elements.push({ el: el, parallax: effects[i].parallax, rotate: effects[i].rotate, scale: effects[i].scale, opacity: effects[i].opacity });
    }
    if (elements.length === 0) return;

    var ticking = false;

    function updateScrollEffects() {
      var viewportH = window.innerHeight;
      for (var i = 0; i < elements.length; i++) {
        var e = elements[i];
        var rect = e.el.getBoundingClientRect();
        // Progress: 0 when element enters bottom, 1 when exits top
        var progress = 1 - (rect.top + rect.height) / (viewportH + rect.height);
        var centered = (progress - 0.5) * 2; // -1 to 1, 0 at center

        var transforms = [];

        // Parallax: translate based on scroll position
        if (e.parallax) {
          var translateY = centered * e.parallax * 2;
          transforms.push("translateY(" + translateY + "px)");
        }

        // Rotate
        if (e.rotate) {
          var rotateVal = centered * e.rotate;
          transforms.push("rotate(" + rotateVal + "deg)");
        }

        // Scale
        if (e.scale && e.scale !== 1) {
          var scaleRange = 1 - e.scale;
          var scaleVal = 1 - Math.abs(centered) * scaleRange;
          transforms.push("scale(" + scaleVal + ")");
        }

        if (transforms.length > 0) {
          e.el.style.transform = transforms.join(" ");
        }

        // Opacity
        if (e.opacity !== undefined && e.opacity !== null) {
          var opacityVal = e.opacity + (1 - e.opacity) * (1 - Math.abs(centered));
          e.el.style.opacity = String(Math.max(0, Math.min(1, opacityVal)));
        }
      }
      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(updateScrollEffects);
        ticking = true;
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    // Initial update
    updateScrollEffects();
  })();
  <\/script>`
}

function generateStandaloneHTML(doc: PageDocument, title: string, headerDoc?: PageDocument | null, footerDoc?: PageDocument | null): string {
  // Generate header content
  let headerContent = ""
  if (headerDoc && headerDoc.rootNodeIds.length > 0) {
    headerContent = headerDoc.rootNodeIds
      .map((id) => {
        const node = headerDoc!.nodes[id]
        return node ? renderNode(node, headerDoc!, "    ") : ""
      })
      .filter(Boolean)
      .join("\n")
  }

  // Generate footer content
  let footerContent = ""
  if (footerDoc && footerDoc.rootNodeIds.length > 0) {
    footerContent = footerDoc.rootNodeIds
      .map((id) => {
        const node = footerDoc!.nodes[id]
        return node ? renderNode(node, footerDoc!, "    ") : ""
      })
      .filter(Boolean)
      .join("\n")
  }

  const bodyContent = doc.rootNodeIds
    .map((id) => {
      const node = doc.nodes[id]
      return node ? renderNode(node, doc, "    ") : ""
    })
    .filter(Boolean)
    .join("\n")

  // Create a combined doc for CSS/JS generation that includes all nodes
  const allDocs = [doc, headerDoc, footerDoc].filter(Boolean) as PageDocument[]
  const combinedNodes: Record<string, EditorNode> = {}
  for (const d of allDocs) {
    Object.assign(combinedNodes, d.nodes)
  }
  const combinedDoc: PageDocument = {
    version: 2,
    rootNodeIds: [...(headerDoc?.rootNodeIds || []), ...doc.rootNodeIds, ...(footerDoc?.rootNodeIds || [])],
    nodes: combinedNodes,
    breakpoints: doc.breakpoints,
  }

  // Generate dropdown CSS
  let dropdownCSS = ""
  for (const n of Object.values(combinedDoc.nodes)) {
    if (!n.props.dropdownTrigger || !n.props.dropdownContentId) continue
    const contentId = n.props.dropdownContentId as string
    if (!combinedDoc.nodes[contentId]) continue
    const position = (n.props.dropdownPosition as string) || "below"
    let posCSS = "left: 0;"
    if (position === "below-right") posCSS = "right: 0;"
    else if (position === "center") posCSS = "left: 50%; transform: translateX(-50%);"
    dropdownCSS += `
    [data-node-id="${n.id}"] { position: relative; cursor: pointer; }
    [data-node-id="${contentId}"] { display: none; position: absolute; top: 100%; ${posCSS} z-index: 50; min-width: 200px; padding-top: 8px; }
    [data-node-id="${n.id}"]:hover > [data-node-id="${contentId}"],
    [data-node-id="${contentId}"]:hover { display: flex; }
`
  }

  // Generate responsive CSS
  let responsiveCSS = ""
  const breakpoints = combinedDoc.breakpoints || []
  const sorted = [...breakpoints].sort((a, b) => b.width - a.width)

  for (const bp of sorted) {
    const rules: string[] = []
    for (const node of Object.values(combinedDoc.nodes)) {
      if (!node.responsiveStyles?.[bp.id]) continue
      const css = stylesToCSS(node.responsiveStyles[bp.id] as NodeStyles)
      if (css) rules.push(`  [data-node-id="${node.id}"] { ${css} }`)
    }
    if (rules.length > 0) {
      responsiveCSS += `\n@media (max-width: ${bp.width}px) {\n${rules.join("\n")}\n}\n`
    }
  }

  // Generate texture overlay CSS for nodes with textureOverlay
  let textureCSS = ""
  for (const node of Object.values(combinedDoc.nodes)) {
    const tex = node.styles.textureOverlay as string | undefined
    if (!tex) continue
    const svgFilter = getTextureSVGFilter(tex)
    if (svgFilter) {
      textureCSS += `\n    [data-node-id="${node.id}"] { position: relative; }
    [data-node-id="${node.id}"]::after { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: 0.15; background-image: url("${svgFilter}"); background-repeat: repeat; z-index: 1; }`
    }
  }

  // Generate GSAP export (CDN scripts + init code)
  const gsapNodes = collectGsapNodes(combinedDoc)
  const gsap = generateGsapExport(gsapNodes)

  // Generate hover/tap/scroll interaction CSS
  const interactionCSS = generateInteractionCSS(combinedDoc)

  // Generate scroll effects JS
  const scrollEffectsJS = generateScrollEffectsScript(combinedDoc)

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHTML(title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Inter', sans-serif; -webkit-font-smoothing: antialiased; }
    img { max-width: 100%; display: block; }
    a { text-decoration: none; }
    .np-button { display: inline-flex; align-items: center; justify-content: center; cursor: pointer; transition: opacity 0.2s; }
    .np-button:hover { opacity: 0.85; }
    @keyframes marquee-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
    ${dropdownCSS}
    ${responsiveCSS}
${textureCSS}
${gsap.css ? `    ${gsap.css}` : ""}
${interactionCSS ? `\n${interactionCSS}` : ""}
  </style>
</head>
<body>
${headerContent}
${bodyContent}
${footerContent}
${gsap.cdnTags ? `\n${gsap.cdnTags}\n${gsap.scripts}` : ""}
${scrollEffectsJS}
</body>
</html>`
}
