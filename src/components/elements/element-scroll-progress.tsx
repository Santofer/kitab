"use client"

import { useEffect, useState, useRef } from "react"
import type { EditorNode } from "@/types/editor-nodes"

interface ElementScrollProgressProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementScrollProgress({ node, isEditor }: ElementScrollProgressProps) {
  const styles = node.styles
  const props = node.props
  const [progress, setProgress] = useState(isEditor ? 45 : 0)
  const rafRef = useRef<number>(0)

  const barColor = (props.progressColor as string) || styles.backgroundColor || "#3b82f6"
  const barHeight = (props.progressHeight as string) || styles.height || "4px"
  const position = (props.progressPosition as string) || "top"
  const trackColor = (props.progressTrackColor as string) || "transparent"

  useEffect(() => {
    if (isEditor) return

    const handleScroll = () => {
      if (rafRef.current) return
      rafRef.current = requestAnimationFrame(() => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop
        const docHeight = document.documentElement.scrollHeight - window.innerHeight
        const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0
        setProgress(pct)
        rafRef.current = 0
      })
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    handleScroll() // initial

    return () => {
      window.removeEventListener("scroll", handleScroll)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [isEditor])

  const containerStyle: React.CSSProperties = {
    position: isEditor ? "relative" : "fixed",
    [position === "bottom" ? "bottom" : "top"]: 0,
    left: 0,
    right: 0,
    zIndex: isEditor ? undefined : 9999,
    height: barHeight,
    backgroundColor: trackColor,
    pointerEvents: "none",
    ...(isEditor ? {} : { width: "100%" }),
  }

  const barStyle: React.CSSProperties = {
    height: "100%",
    width: `${progress}%`,
    backgroundColor: barColor,
    borderRadius: styles.borderRadius || "0",
    transition: isEditor ? "none" : "width 0.1s linear",
  }

  return (
    <div
      style={containerStyle}
      data-node-id={node.id}
      data-node-type="scroll-progress"
    >
      <div style={barStyle} />
      {isEditor && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-[9px] text-muted-foreground bg-background/80 px-1.5 py-0.5 rounded">
            Scroll Progress — {Math.round(progress)}%
          </span>
        </div>
      )}
    </div>
  )
}
