"use client"

import { useEffect, useRef } from "react"

interface UseScrollRevealOptions {
  threshold?: number
  rootMargin?: string
  disabled?: boolean // Set true in editor mode to skip animations
  /** Extra dependencies that trigger re-observation (e.g. data load count) */
  deps?: unknown[]
}

export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(
  options: UseScrollRevealOptions = {}
) {
  const ref = useRef<T>(null)
  const { threshold = 0.1, rootMargin = "0px 0px -50px 0px", disabled = false, deps = [] } = options

  useEffect(() => {
    const element = ref.current
    if (!element) return

    // In editor mode, make everything visible immediately
    if (disabled) {
      const revealElements = element.querySelectorAll(
        ".scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .scroll-reveal-scale"
      )
      revealElements.forEach((el) => el.classList.add("animate-in"))
      if (
        element.classList.contains("scroll-reveal") ||
        element.classList.contains("scroll-reveal-left") ||
        element.classList.contains("scroll-reveal-right") ||
        element.classList.contains("scroll-reveal-scale")
      ) {
        element.classList.add("animate-in")
      }
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animate-in")
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold, rootMargin }
    )

    // Observe children with scroll-reveal classes
    const revealElements = element.querySelectorAll(
      ".scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .scroll-reveal-scale"
    )
    revealElements.forEach((el) => observer.observe(el))

    // Also observe the container itself if it has a scroll-reveal class
    if (
      element.classList.contains("scroll-reveal") ||
      element.classList.contains("scroll-reveal-left") ||
      element.classList.contains("scroll-reveal-right") ||
      element.classList.contains("scroll-reveal-scale")
    ) {
      observer.observe(element)
    }

    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threshold, rootMargin, disabled, ...deps])

  return ref
}
