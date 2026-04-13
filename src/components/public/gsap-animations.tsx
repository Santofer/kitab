"use client"

import { useEffect, useRef } from "react"
import type { PageDocument, EditorNode } from "@/types/editor-nodes"

interface GsapAnimationsProps {
  document: PageDocument
}

interface GsapNode {
  id: string
  animation: string
  node: EditorNode
}

export function GsapAnimations({ document: pageDoc }: GsapAnimationsProps) {
  const initialized = useRef(false)

  // Collect GSAP-animated nodes
  const gsapNodes: GsapNode[] = []
  for (const node of Object.values(pageDoc.nodes)) {
    const anim = node.props.animation as string
    if (anim && anim.startsWith("gsap-")) {
      gsapNodes.push({ id: node.id, animation: anim, node })
    }
  }

  useEffect(() => {
    if (gsapNodes.length === 0 || initialized.current) return
    initialized.current = true

    // Wait for DOM to be fully painted before querying elements

    // Dynamic import GSAP to avoid SSR issues
    let cleanup: (() => void) | undefined

    async function initGsap() {
      const { gsap } = await import("gsap")
      const { ScrollTrigger } = await import("gsap/ScrollTrigger")
      gsap.registerPlugin(ScrollTrigger)

      const cleanupFns: (() => void)[] = []

      for (const { id, animation, node } of gsapNodes) {
        const el = window.document.querySelector(`[data-node-id="${id}"]`) as HTMLElement | null
        if (!el) {
          console.warn(`[GSAP] Element not found: ${id}`)
          continue
        }

        const duration = parseFloat((node.props.animationDuration as string) || "0.6")
        const delay = parseFloat((node.props.animationDelay as string) || "0")
        const easing = mapEasing((node.props.animationEasing as string) || "ease-out")

        switch (animation) {
          case "gsap-text-reveal": {
            const splitMode = (node.props.gsapTextSplit as string) || "chars"
            const text = el.textContent || ""
            if (!text) break

            // Split text into spans
            const fragments = splitMode === "chars"
              ? text.split("")
              : splitMode === "words"
              ? text.split(/(\s+)/)
              : [text] // lines mode: single block

            el.innerHTML = ""
            el.style.overflow = "hidden"
            const spans: HTMLSpanElement[] = []

            fragments.forEach((frag) => {
              const span = window.document.createElement("span")
              span.textContent = frag
              span.style.display = "inline-block"
              span.style.opacity = "0"
              span.style.transform = "translateY(100%)"
              if (frag === " " || /^\s+$/.test(frag)) {
                span.style.width = "0.3em"
                span.style.opacity = "1"
                span.style.transform = "none"
              } else {
                spans.push(span)
              }
              el.appendChild(span)
            })

            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: el,
                start: "top 85%",
                once: true,
              },
              delay,
            })

            tl.to(spans, {
              opacity: 1,
              y: 0,
              duration: duration * 0.6,
              stagger: 0.03,
              ease: easing,
            })

            cleanupFns.push(() => {
              tl.kill()
              ScrollTrigger.getAll().forEach(t => {
                if (t.trigger === el) t.kill()
              })
            })
            break
          }

          case "gsap-counter": {
            const from = (node.props.gsapCounterFrom as number) ?? 0
            const to = (node.props.gsapCounterTo as number) ?? 100
            const suffix = (node.props.gsapCounterSuffix as string) || ""
            const obj = { val: from }

            el.textContent = `${from}${suffix}`

            const tween = gsap.to(obj, {
              val: to,
              duration: duration * 2,
              delay,
              ease: easing,
              scrollTrigger: {
                trigger: el,
                start: "top 85%",
                once: true,
              },
              onUpdate() {
                el.textContent = `${Math.round(obj.val)}${suffix}`
              },
            })

            cleanupFns.push(() => {
              tween.kill()
              ScrollTrigger.getAll().forEach(t => {
                if (t.trigger === el) t.kill()
              })
            })
            break
          }

          case "gsap-scroll-pin": {
            const pinDuration = (node.props.gsapPinDuration as string) || "100vh"
            const scrub = node.props.gsapScrub !== false

            // Fade in + pin
            gsap.set(el, { opacity: 0, scale: 0.95 })

            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: el,
                start: "top center",
                end: `+=${pinDuration}`,
                pin: true,
                scrub: scrub ? 1 : false,
                pinSpacing: true,
              },
            })

            tl.to(el, { opacity: 1, scale: 1, duration: 0.5, ease: "power2.out" })
              .to(el, { opacity: 0, scale: 1.05, duration: 0.5, ease: "power2.in" }, "+=0.5")

            cleanupFns.push(() => {
              tl.kill()
              ScrollTrigger.getAll().forEach(t => {
                if (t.trigger === el) t.kill()
              })
            })
            break
          }

          case "gsap-parallax-deep": {
            const scrub = node.props.gsapScrub !== false

            gsap.to(el, {
              y: -100,
              scale: 1.05,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: scrub ? 1.5 : false,
              },
            })

            cleanupFns.push(() => {
              ScrollTrigger.getAll().forEach(t => {
                if (t.trigger === el) t.kill()
              })
            })
            break
          }

          case "gsap-stagger-grid": {
            const pattern = (node.props.gsapStaggerPattern as string) || "linear"
            const children = Array.from(el.children) as HTMLElement[]
            if (children.length === 0) break

            gsap.set(children, { opacity: 0, y: 30, scale: 0.95 })

            const staggerFrom = pattern === "center" ? "center"
              : pattern === "edges" ? "edges"
              : pattern === "random" ? "random"
              : "start"

            gsap.to(children, {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: duration * 0.6,
              stagger: {
                amount: duration,
                from: staggerFrom,
              },
              ease: easing,
              delay,
              scrollTrigger: {
                trigger: el,
                start: "top 85%",
                once: true,
              },
            })

            cleanupFns.push(() => {
              ScrollTrigger.getAll().forEach(t => {
                if (t.trigger === el) t.kill()
              })
            })
            break
          }
        }
      }

      cleanup = () => {
        cleanupFns.forEach(fn => fn())
        ScrollTrigger.getAll().forEach(t => t.kill())
      }
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        initGsap().catch(console.error)
      })
    })

    return () => {
      cleanup?.()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (gsapNodes.length === 0) return null

  // Add initial opacity:0 styles for GSAP animated elements (except counter which shows initial value)
  // Includes a 5s fallback animation so elements don't stay invisible if GSAP fails to load
  const selectors = gsapNodes
    .filter(n => n.animation !== "gsap-counter")
    .map(n => `[data-node-id="${n.id}"]`)
  const css = selectors.length > 0
    ? `@keyframes gsap-fallback-show { to { opacity: 1; } }\n` +
      selectors.map(s => `${s} { opacity: 0; animation: gsap-fallback-show 0s 5s forwards; }`).join("\n")
    : ""

  return css ? <style dangerouslySetInnerHTML={{ __html: css }} /> : null
}

function mapEasing(easing: string): string {
  switch (easing) {
    case "ease-out": return "power2.out"
    case "ease-in": return "power2.in"
    case "ease-in-out": return "power2.inOut"
    case "spring": return "elastic.out(1, 0.5)"
    case "linear": return "none"
    default: return "power2.out"
  }
}
