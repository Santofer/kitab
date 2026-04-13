"use client"

import { useEffect, useRef, useState } from "react"
import type { EditorNode } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"

interface ElementProgressProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementProgress({ node, isEditor }: ElementProgressProps) {
  const value = Number(node.props.progressValue) || 65
  const max = Number(node.props.progressMax) || 100
  const label = (node.props.progressLabel as string) || "Progress"
  const showValue = node.props.progressShowValue !== false
  const variant = (node.props.progressVariant as string) || "linear"
  const size = (node.props.progressSize as string) || "md"
  const color = (node.props.progressColor as string) || "#3b82f6"
  const trackColor = (node.props.progressTrackColor as string) || "#e5e7eb"
  const animated = node.props.progressAnimated !== false
  const striped = node.props.progressStriped === true

  const percentage = Math.min(Math.round((value / max) * 100), 100)

  const [animatedValue, setAnimatedValue] = useState(isEditor || !animated ? percentage : 0)
  const ref = useRef<HTMLDivElement>(null)
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (isEditor) {
      setAnimatedValue(percentage)
      return
    }

    const el = ref.current
    if (!el || hasAnimated.current) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true
          // Animate with a slight delay for smoothness
          requestAnimationFrame(() => {
            setAnimatedValue(percentage)
          })
          observer.disconnect()
        }
      },
      { threshold: 0.3 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [percentage, isEditor])

  // Update when value changes in editor
  useEffect(() => {
    if (isEditor) setAnimatedValue(percentage)
  }, [percentage, isEditor])

  const s = node.styles
  const wrapperStyle: React.CSSProperties = {
    width: s.width || "100%",
    maxWidth: s.maxWidth,
    marginTop: s.marginTop,
    marginRight: s.marginRight,
    marginBottom: s.marginBottom,
    marginLeft: s.marginLeft,
    paddingTop: s.paddingTop,
    paddingRight: s.paddingRight,
    paddingBottom: s.paddingBottom,
    paddingLeft: s.paddingLeft,
    fontFamily: s.fontFamily || "var(--gs-font-body, 'Inter', sans-serif)",
    opacity: s.opacity,
    boxShadow: s.boxShadow,
    transform: s.transform,
    filter: s.filter,
    zIndex: s.zIndex,
  }

  // Height based on size
  const heightMap: Record<string, number> = { sm: 6, md: 10, lg: 16 }
  const barHeight = heightMap[size] || 10

  // Circular variant
  if (variant === "circular") {
    const circleSize = size === "sm" ? 80 : size === "lg" ? 160 : 120
    const strokeWidth = size === "sm" ? 6 : size === "lg" ? 12 : 8
    const radius = (circleSize - strokeWidth) / 2
    const circumference = 2 * Math.PI * radius
    const offset = circumference - (animatedValue / 100) * circumference

    return (
      <div
        ref={ref}
        style={{
          ...wrapperStyle,
          display: "inline-flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "8px",
          width: "auto",
        }}
        className={cn(node.className)}
        data-node-id={node.id}
      >
        <div style={{ position: "relative", width: circleSize, height: circleSize }}>
          <svg
            width={circleSize}
            height={circleSize}
            style={{ transform: "rotate(-90deg)" }}
          >
            {/* Track */}
            <circle
              cx={circleSize / 2}
              cy={circleSize / 2}
              r={radius}
              fill="none"
              stroke={trackColor}
              strokeWidth={strokeWidth}
            />
            {/* Progress */}
            <circle
              cx={circleSize / 2}
              cy={circleSize / 2}
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              style={{
                transition: animated ? "stroke-dashoffset 1s ease-out" : "none",
              }}
            />
          </svg>
          {/* Value in center */}
          {showValue && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: size === "sm" ? "16px" : size === "lg" ? "28px" : "22px",
                fontWeight: 700,
                color: "var(--foreground, #18181b)",
                fontFamily: "var(--gs-font-heading, inherit)",
              }}
            >
              {animatedValue}%
            </div>
          )}
        </div>
        {label && (
          <span
            style={{
              fontSize: "13px",
              color: "rgba(0,0,0,0.5)",
              fontWeight: 500,
            }}
          >
            {label}
          </span>
        )}
      </div>
    )
  }

  // Linear variant (default)
  return (
    <div
      ref={ref}
      style={wrapperStyle}
      className={cn(node.className)}
      data-node-id={node.id}
    >
      {/* Label row */}
      {(label || showValue) && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "6px",
          }}
        >
          {label && (
            <span
              style={{
                fontSize: "13px",
                fontWeight: 500,
                color: "var(--foreground, #18181b)",
              }}
            >
              {label}
            </span>
          )}
          {showValue && (
            <span
              style={{
                fontSize: "13px",
                fontWeight: 600,
                color: color,
              }}
            >
              {animatedValue}%
            </span>
          )}
        </div>
      )}

      {/* Track */}
      <div
        style={{
          width: "100%",
          height: `${barHeight}px`,
          backgroundColor: trackColor,
          borderRadius: `${barHeight}px`,
          overflow: "hidden",
          position: "relative",
        }}
      >
        {/* Fill */}
        <div
          style={{
            width: `${animatedValue}%`,
            height: "100%",
            backgroundColor: color,
            borderRadius: `${barHeight}px`,
            transition: animated ? "width 1s ease-out" : "none",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Striped pattern */}
          {striped && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: `linear-gradient(
                  45deg,
                  rgba(255,255,255,0.2) 25%,
                  transparent 25%,
                  transparent 50%,
                  rgba(255,255,255,0.2) 50%,
                  rgba(255,255,255,0.2) 75%,
                  transparent 75%,
                  transparent
                )`,
                backgroundSize: `${barHeight * 2}px ${barHeight * 2}px`,
                animation: "progress-stripe 0.8s linear infinite",
              }}
            />
          )}
        </div>
      </div>

      {/* Striped animation keyframes */}
      {striped && (
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes progress-stripe {
            from { background-position: 0 0; }
            to { background-position: ${barHeight * 2}px 0; }
          }
        `}} />
      )}
    </div>
  )
}
