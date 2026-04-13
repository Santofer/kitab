"use client"

import { useEffect, useRef, useState } from "react"
import type { EditorNode } from "@/types/editor-nodes"
import { useDetailPage } from "@/lib/detail-page-context"
import { resolveVariable } from "@/lib/template-variable-resolver"
import { cn } from "@/lib/utils"

interface ElementCounterProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementCounter({ node, isEditor }: ElementCounterProps) {
  const detail = useDetailPage()
  const variableBinding = node.props.variableBinding as string | undefined

  // Resolve target from variable binding on public site
  let target = Number(node.props.counterTarget) || 100
  if (!isEditor && detail && variableBinding) {
    const resolved = resolveVariable(variableBinding, detail, node.props.variableFormat as string | undefined)
    if (resolved) {
      const parsed = Number(resolved.replace(/[^0-9.-]/g, ""))
      if (!isNaN(parsed)) target = parsed
    }
  }
  const duration = Number(node.props.counterDuration) || 2000
  const prefix = (node.props.counterPrefix as string) || ""
  const suffix = (node.props.counterSuffix as string) || ""

  const [count, setCount] = useState(isEditor ? target : 0)
  const [hasAnimated, setHasAnimated] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isEditor) {
      setCount(target)
      return
    }

    const el = ref.current
    if (!el || hasAnimated) return

    // Check if this element has an animation (opacity:0 via CSS).
    // If so, wait for `np-visible` class before starting the count.
    const hasAnimation = !!node.props.animation && node.props.animation !== "none"

    function startCounting() {
      setHasAnimated(true)
      const start = performance.now()

      function step(now: number) {
        const elapsed = now - start
        const progress = Math.min(elapsed / duration, 1)
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3)
        setCount(Math.round(eased * target))

        if (progress < 1) {
          requestAnimationFrame(step)
        }
      }

      requestAnimationFrame(step)
    }

    if (hasAnimation) {
      // Wait for the animation observer to add np-visible class
      const checkVisible = () => {
        if (el.classList.contains("np-visible")) {
          startCounting()
          return
        }
        requestAnimationFrame(checkVisible)
      }
      // Start checking, with a safety timeout of 9s (after the 8s safety timer in observer)
      requestAnimationFrame(checkVisible)
      const timeout = setTimeout(() => {
        if (!hasAnimated) startCounting()
      }, 9000)
      return () => clearTimeout(timeout)
    } else {
      // No animation — use IntersectionObserver directly
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && !hasAnimated) {
            startCounting()
            observer.disconnect()
          }
        },
        { threshold: 0.3 }
      )
      observer.observe(el)
      return () => observer.disconnect()
    }
  }, [target, duration, isEditor, hasAnimated, node.props.animation])

  const counterStyle: React.CSSProperties = {
    ...(node.styles as React.CSSProperties),
    // Apply counter-specific typography overrides
    ...(node.props.counterFontSize ? { fontSize: node.props.counterFontSize as string } : {}),
    ...(node.props.counterFontWeight ? { fontWeight: node.props.counterFontWeight as string } : {}),
    ...(node.props.counterColor ? { color: node.props.counterColor as string } : {}),
  }

  return (
    <div
      ref={ref}
      className={cn(node.className)}
      style={counterStyle}
      data-node-id={node.id}
    >
      {prefix}{count.toLocaleString()}{suffix}
    </div>
  )
}
