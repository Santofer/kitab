"use client"

import { useEffect } from "react"
import Script from "next/script"
import type { PageDocument, EditorNode } from "@/types/editor-nodes"

interface V2AnimationStylesProps {
  document: PageDocument
}

// ---- Spring easing cubic-bezier approximation ----
const SPRING_EASING = "cubic-bezier(0.34, 1.56, 0.64, 1)"

function resolveEasing(easing: string): string {
  if (easing === "spring") return SPRING_EASING
  return easing
}

export function V2AnimationStyles({ document }: V2AnimationStylesProps) {
  // Collect all animated nodes
  const animatedNodes: {
    id: string
    animation: string
    duration: string
    delay: string
    easing: string
    stagger?: string
    childIds: string[]
  }[] = []

  // Collect hover/tap nodes
  const interactiveNodes: {
    id: string
    node: EditorNode
  }[] = []

  // Collect scroll effect nodes
  const scrollNodes: {
    id: string
    parallax: number
    rotate: number
    scale: number
    opacity: number | undefined
    sticky: boolean
    stickyOffset: string
  }[] = []

  for (const node of Object.values(document.nodes)) {
    // Appear animations
    const anim = node.props.animation as string
    if (anim && anim !== "none" && !anim.startsWith("gsap-")) {
      animatedNodes.push({
        id: node.id,
        animation: anim,
        duration: (node.props.animationDuration as string) || "0.6s",
        delay: (node.props.animationDelay as string) || "0s",
        easing: (node.props.animationEasing as string) || "ease-out",
        stagger: node.props.animationStagger as string | undefined,
        childIds: node.children || [],
      })
    }

    // Hover/Tap interactions
    const hasHover = !!(
      node.props.hoverScale || node.props.hoverRotate || node.props.hoverOpacity !== undefined ||
      node.props.hoverY || node.props.hoverX || node.props.hoverShadow ||
      node.props.hoverBackground || node.props.hoverColor || node.props.hoverBorderColor
    )
    const hasTap = !!(node.props.tapScale || node.props.tapRotate || node.props.tapOpacity !== undefined)

    if (hasHover || hasTap) {
      interactiveNodes.push({ id: node.id, node })
    }

    // Scroll effects
    const hasScrollEffect = !!(
      node.props.scrollParallax || node.props.scrollRotate ||
      node.props.scrollScale || node.props.scrollOpacity !== undefined ||
      node.props.scrollSticky
    )
    if (hasScrollEffect) {
      scrollNodes.push({
        id: node.id,
        parallax: (node.props.scrollParallax as number) || 0,
        rotate: (node.props.scrollRotate as number) || 0,
        scale: (node.props.scrollScale as number) || 0,
        opacity: node.props.scrollOpacity as number | undefined,
        sticky: !!(node.props.scrollSticky),
        stickyOffset: (node.props.scrollStickyOffset as string) || "0px",
      })
    }
  }

  const hasAnimations = animatedNodes.length > 0 || interactiveNodes.length > 0 || scrollNodes.length > 0

  // ---- Build Keyframes ----
  const keyframes = `
@keyframes np-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes np-slide-up {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes np-slide-down {
  from { opacity: 0; transform: translateY(-30px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes np-slide-left {
  from { opacity: 0; transform: translateX(30px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes np-slide-right {
  from { opacity: 0; transform: translateX(-30px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes np-scale-up {
  from { opacity: 0; transform: scale(0.9); }
  to { opacity: 1; transform: scale(1); }
}
@keyframes np-scale-down {
  from { opacity: 0; transform: scale(1.1); }
  to { opacity: 1; transform: scale(1); }
}
@keyframes np-blur-in {
  from { opacity: 0; filter: blur(12px); }
  to { opacity: 1; filter: blur(0); }
}
@keyframes np-rotate-in {
  from { opacity: 0; transform: rotate(-10deg) scale(0.9); }
  to { opacity: 1; transform: rotate(0) scale(1); }
}
@keyframes np-bounce-in {
  0% { opacity: 0; transform: scale(0.3); }
  50% { opacity: 1; transform: scale(1.05); }
  70% { transform: scale(0.95); }
  100% { opacity: 1; transform: scale(1); }
}
`

  // ---- Build Appear Rules ----
  const rules: string[] = []
  for (const n of animatedNodes) {
    const animName = `np-${n.animation}`
    const easingValue = resolveEasing(n.easing)

    // Element starts invisible
    rules.push(
      `[data-node-id="${n.id}"] { opacity: 0; }`
    )

    // Animated state (triggered by .np-visible class)
    rules.push(
      `[data-node-id="${n.id}"].np-visible { animation: ${animName} ${n.duration} ${easingValue} ${n.delay} forwards; }`
    )

    // Stagger children
    if (n.stagger && n.childIds.length > 0) {
      const staggerMs = parseFloat(n.stagger) * 1000
      n.childIds.forEach((childId, i) => {
        const childDelay = (parseFloat(n.delay) * 1000 + staggerMs * i) / 1000
        rules.push(
          `[data-node-id="${n.id}"].np-visible [data-node-id="${childId}"] { opacity: 0; animation: ${animName} ${n.duration} ${easingValue} ${childDelay}s forwards; }`
        )
      })
    }
  }

  // ---- Build Hover/Tap Rules ----
  for (const { id, node } of interactiveNodes) {
    const p = node.props
    const transition = (p.hoverTransition as string) || "0.3s"

    // Build transition properties list
    const transitionProps = ["transform", "opacity", "box-shadow", "background-color", "color", "border-color", "filter"]

    const hoverTransformParts: string[] = []
    const tapTransformParts: string[] = []
    const hoverStyles: string[] = []
    const tapStyles: string[] = []

    // Hover transform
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

    // Tap transform
    if (p.tapScale) tapTransformParts.push(`scale(${p.tapScale})`)
    if (p.tapRotate) tapTransformParts.push(`rotate(${p.tapRotate}deg)`)

    if (tapTransformParts.length > 0) {
      tapStyles.push(`transform: ${tapTransformParts.join(" ")}`)
    }
    if (p.tapOpacity !== undefined) tapStyles.push(`opacity: ${p.tapOpacity}`)

    // Base transition rule
    const transitionCSS = transitionProps.map(prop => `${prop} ${transition} ease-out`).join(", ")
    rules.push(`[data-node-id="${id}"] { transition: ${transitionCSS}; cursor: pointer; }`)

    // Hover rule
    if (hoverStyles.length > 0) {
      rules.push(`[data-node-id="${id}"]:hover { ${hoverStyles.join("; ")}; }`)
    }

    // Active/Tap rule
    if (tapStyles.length > 0) {
      rules.push(`[data-node-id="${id}"]:active { ${tapStyles.join("; ")}; }`)
    }
  }

  // ---- Build Scroll Effect Rules ----
  for (const s of scrollNodes) {
    if (s.sticky) {
      rules.push(`[data-node-id="${s.id}"] { position: sticky; top: ${s.stickyOffset}; z-index: 10; }`)
    }
    // Parallax/rotate/scale/opacity handled via JS (ScrollEffectsController)
    if (s.parallax || s.rotate || s.scale || s.opacity !== undefined) {
      rules.push(`[data-node-id="${s.id}"] { will-change: transform, opacity; }`)
    }
  }

  const css = keyframes + "\n" + rules.join("\n")

  // Build scroll effects config for JS controller
  const scrollEffectsConfig = scrollNodes
    .filter(s => s.parallax || s.rotate || s.scale || s.opacity !== undefined)
    .map(s => ({
      id: s.id,
      parallax: s.parallax,
      rotate: s.rotate,
      scale: s.scale,
      opacity: s.opacity,
    }))

  // Build inline observer script for appear animations.
  // NOTE: We use an inline <script> instead of React useEffect because
  // Next.js App Router streaming/hydration can leave useEffect in pending state,
  // causing animated elements to stay at opacity:0 forever.
  // The script waits for DOMContentLoaded to ensure target elements exist.
  const observerScript = animatedNodes.length > 0 ? `
(function(){
  if(typeof IntersectionObserver==='undefined')return;
  function init(){
    var ids=${JSON.stringify(animatedNodes.map(n => n.id))};
    var idSet=new Set(ids);
    var o=new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){e.target.classList.add('np-visible');o.unobserve(e.target);}
      });
    },{threshold:0.08,rootMargin:'100px 0px -20px 0px'});
    function observeAll(){
      ids.forEach(function(id){
        var el=document.querySelector('[data-node-id="'+id+'"]');
        if(el&&!el.classList.contains('np-visible'))o.observe(el);
      });
    }
    observeAll();
    // Immediate check for elements already in viewport
    requestAnimationFrame(function(){
      ids.forEach(function(id){
        var el=document.querySelector('[data-node-id="'+id+'"]');
        if(el&&!el.classList.contains('np-visible')){
          var r=el.getBoundingClientRect();
          if(r.top<window.innerHeight+100&&r.bottom>-100){el.classList.add('np-visible');o.unobserve(el);}
        }
      });
    });
    // MutationObserver: re-observe when new DOM elements appear (e.g. dynamic content loaded via API)
    var mo=new MutationObserver(function(){
      ids.forEach(function(id){
        var el=document.querySelector('[data-node-id="'+id+'"]');
        if(el&&!el.classList.contains('np-visible')){
          o.observe(el);
          var r=el.getBoundingClientRect();
          if(r.top<window.innerHeight+100&&r.bottom>-100){el.classList.add('np-visible');o.unobserve(el);}
        }
      });
    });
    mo.observe(document.body,{childList:true,subtree:true});
    // Safety timer: after 8s force-show any remaining invisible animated elements in viewport
    setTimeout(function(){
      mo.disconnect();
      ids.forEach(function(id){
        var el=document.querySelector('[data-node-id="'+id+'"]');
        if(el&&!el.classList.contains('np-visible')){
          el.classList.add('np-visible');
        }
      });
    },8000);
  }
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',init);}
  else{init();}
})();
` : null

  // Back-to-top smooth scroll handler (always included if any anchor with href="#top" might exist)
  const backToTopScript = `
(function(){
  document.addEventListener('click',function(e){
    var a=e.target.closest('a[href="#top"]');
    if(a){e.preventDefault();window.scrollTo({top:0,behavior:'smooth'});}
  });
})();
`

  return (
    <>
      {hasAnimations && <style dangerouslySetInnerHTML={{ __html: css }} />}
      {observerScript && (
        <Script
          id="np-animation-observer"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{ __html: observerScript }}
        />
      )}
      <Script
        id="np-back-to-top"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{ __html: backToTopScript }}
      />
      {scrollEffectsConfig.length > 0 && (
        <ScrollEffectsController effects={scrollEffectsConfig} />
      )}
    </>
  )
}

// Client component that applies scroll-driven effects (parallax, rotate, scale, opacity)
interface ScrollEffect {
  id: string
  parallax: number
  rotate: number
  scale: number
  opacity: number | undefined
}

function ScrollEffectsController({ effects }: { effects: ScrollEffect[] }) {
  useEffect(() => {
    if (effects.length === 0) return

    // Cache element references
    const elements = effects.map(e => ({
      ...e,
      el: document.querySelector(`[data-node-id="${e.id}"]`) as HTMLElement | null,
    })).filter(e => e.el)

    if (elements.length === 0) return

    let ticking = false

    function updateScrollEffects() {
      const scrollY = window.scrollY
      const viewportH = window.innerHeight

      for (const { el, parallax, rotate, scale, opacity } of elements) {
        if (!el) continue

        const rect = el.getBoundingClientRect()
        // Progress: 0 when element enters bottom, 1 when exits top
        const progress = 1 - (rect.top + rect.height) / (viewportH + rect.height)
        const centered = (progress - 0.5) * 2 // -1 to 1, 0 at center

        const transforms: string[] = []

        // Parallax: translate based on scroll position
        if (parallax) {
          const translateY = centered * parallax * 2 // multiply for visible effect
          transforms.push(`translateY(${translateY}px)`)
        }

        // Rotate
        if (rotate) {
          const rotateVal = centered * rotate
          transforms.push(`rotate(${rotateVal}deg)`)
        }

        // Scale
        if (scale && scale !== 1) {
          const scaleRange = 1 - scale // e.g., if scale=0.8, range=0.2
          const scaleVal = 1 - Math.abs(centered) * scaleRange
          transforms.push(`scale(${scaleVal})`)
        }

        if (transforms.length > 0) {
          el.style.transform = transforms.join(" ")
        }

        // Opacity
        if (opacity !== undefined) {
          const opacityVal = opacity + (1 - opacity) * (1 - Math.abs(centered))
          el.style.opacity = String(Math.max(0, Math.min(1, opacityVal)))
        }
      }

      ticking = false
    }

    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(updateScrollEffects)
        ticking = true
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    // Initial update
    updateScrollEffects()

    return () => window.removeEventListener("scroll", onScroll)
  }, [effects])

  return null
}
