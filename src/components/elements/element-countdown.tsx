"use client"

import { useState, useEffect, useRef } from "react"
import type { EditorNode } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"

interface ElementCountdownProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

function getDefaultTarget(): string {
  const d = new Date()
  d.setDate(d.getDate() + 7)
  return d.toISOString()
}

function calculateTimeLeft(target: string): TimeLeft | null {
  const diff = new Date(target).getTime() - Date.now()
  if (diff <= 0) return null
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

export function ElementCountdown({ node, isEditor }: ElementCountdownProps) {
  const target = (node.props.countdownTarget as string) || getDefaultTarget()
  const format = (node.props.countdownFormat as string) || "full"
  const showLabels = node.props.countdownShowLabels !== false
  const labels = (node.props.countdownLabels as { days: string; hours: string; minutes: string; seconds: string }) || {
    days: "Days",
    hours: "Hours",
    minutes: "Minutes",
    seconds: "Seconds",
  }
  const finishedText = (node.props.countdownFinishedText as string) || "Time's up!"
  const separator = (node.props.countdownSeparator as string) || ":"
  const style = (node.props.countdownStyle as string) || "cards"

  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(() => calculateTimeLeft(target))
  const prevTimeRef = useRef<TimeLeft | null>(timeLeft)

  useEffect(() => {
    const tick = () => {
      const tl = calculateTimeLeft(target)
      prevTimeRef.current = timeLeft
      setTimeLeft(tl)
    }
    const id = setInterval(tick, 1000)
    tick()
    return () => clearInterval(id)
  }, [target]) // eslint-disable-line react-hooks/exhaustive-deps

  const s = node.styles
  const wrapperStyle: React.CSSProperties = {
    width: s.width,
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
    color: s.color || "var(--foreground, #18181b)",
  }

  // Finished state
  if (!timeLeft) {
    return (
      <div
        style={{
          ...wrapperStyle,
          textAlign: "center",
          fontSize: s.fontSize || "24px",
          fontWeight: 600,
        }}
        className={cn(node.className)}
        data-node-id={node.id}
      >
        {finishedText}
      </div>
    )
  }

  const pad = (n: number) => n.toString().padStart(2, "0")

  const units: { key: keyof TimeLeft; label: string; value: number }[] =
    format === "minimal"
      ? [
          { key: "hours", label: labels.hours, value: timeLeft.days * 24 + timeLeft.hours },
          { key: "minutes", label: labels.minutes, value: timeLeft.minutes },
          { key: "seconds", label: labels.seconds, value: timeLeft.seconds },
        ]
      : format === "compact"
      ? [
          { key: "days", label: labels.days, value: timeLeft.days },
          { key: "hours", label: labels.hours, value: timeLeft.hours },
          { key: "minutes", label: labels.minutes, value: timeLeft.minutes },
        ]
      : [
          { key: "days", label: labels.days, value: timeLeft.days },
          { key: "hours", label: labels.hours, value: timeLeft.hours },
          { key: "minutes", label: labels.minutes, value: timeLeft.minutes },
          { key: "seconds", label: labels.seconds, value: timeLeft.seconds },
        ]

  // Inline style
  if (style === "inline") {
    return (
      <div
        style={{
          ...wrapperStyle,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "4px",
          fontSize: s.fontSize || "32px",
          fontWeight: 700,
          letterSpacing: "-0.02em",
          fontFamily: s.fontFamily || "var(--gs-font-heading, 'Inter', sans-serif)",
        }}
        className={cn(node.className)}
        data-node-id={node.id}
      >
        {units.map((unit, i) => (
          <span key={unit.key} style={{ display: "flex", alignItems: "center" }}>
            <span style={{ fontVariantNumeric: "tabular-nums" }}>{pad(unit.value)}</span>
            {showLabels && (
              <span
                style={{
                  fontSize: "0.35em",
                  fontWeight: 500,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  opacity: 0.5,
                  marginLeft: "4px",
                  marginRight: "4px",
                }}
              >
                {unit.label}
              </span>
            )}
            {!showLabels && i < units.length - 1 && (
              <span style={{ opacity: 0.3, margin: "0 4px" }}>{separator}</span>
            )}
          </span>
        ))}
      </div>
    )
  }

  // Flip style
  if (style === "flip") {
    return (
      <div
        style={{
          ...wrapperStyle,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "12px",
        }}
        className={cn(node.className)}
        data-node-id={node.id}
      >
        {units.map((unit, i) => (
          <div key={unit.key} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div
                style={{
                  position: "relative",
                  width: "64px",
                  height: "72px",
                  perspective: "200px",
                }}
              >
                {/* Top half */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: "50%",
                    overflow: "hidden",
                    borderRadius: "8px 8px 0 0",
                    backgroundColor: "#1a1a2e",
                    display: "flex",
                    alignItems: "flex-end",
                    justifyContent: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: "36px",
                      fontWeight: 700,
                      color: "#ffffff",
                      lineHeight: "72px",
                      fontVariantNumeric: "tabular-nums",
                      fontFamily: "var(--gs-font-heading, 'Inter', sans-serif)",
                    }}
                  >
                    {pad(unit.value)}
                  </span>
                </div>
                {/* Bottom half */}
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: "50%",
                    overflow: "hidden",
                    borderRadius: "0 0 8px 8px",
                    backgroundColor: "#16162a",
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: "36px",
                      fontWeight: 700,
                      color: "#ffffff",
                      lineHeight: "0px",
                      fontVariantNumeric: "tabular-nums",
                      fontFamily: "var(--gs-font-heading, 'Inter', sans-serif)",
                    }}
                  >
                    {pad(unit.value)}
                  </span>
                </div>
                {/* Divider line */}
                <div
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: 0,
                    right: 0,
                    height: "1px",
                    backgroundColor: "rgba(255,255,255,0.1)",
                    zIndex: 2,
                  }}
                />
              </div>
              {showLabels && (
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    marginTop: "8px",
                    opacity: 0.5,
                  }}
                >
                  {unit.label}
                </span>
              )}
            </div>
            {i < units.length - 1 && (
              <span
                style={{
                  fontSize: "28px",
                  fontWeight: 700,
                  opacity: 0.25,
                  marginBottom: showLabels ? "28px" : "0",
                }}
              >
                {separator}
              </span>
            )}
          </div>
        ))}
      </div>
    )
  }

  // Cards style (default)
  return (
    <div
      style={{
        ...wrapperStyle,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "12px",
      }}
      className={cn(node.className)}
      data-node-id={node.id}
    >
      {units.map((unit, i) => (
        <div key={unit.key} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              minWidth: "72px",
              padding: "16px 12px",
              borderRadius: "12px",
              backgroundColor: "var(--card, #ffffff)",
              border: "1px solid rgba(0,0,0,0.06)",
              boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
            }}
          >
            <span
              style={{
                fontSize: s.fontSize || "36px",
                fontWeight: 700,
                lineHeight: 1,
                letterSpacing: "-0.02em",
                fontVariantNumeric: "tabular-nums",
                fontFamily: "var(--gs-font-heading, inherit)",
              }}
            >
              {pad(unit.value)}
            </span>
            {showLabels && (
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  opacity: 0.45,
                  marginTop: "6px",
                }}
              >
                {unit.label}
              </span>
            )}
          </div>
          {i < units.length - 1 && (
            <span
              style={{
                fontSize: "24px",
                fontWeight: 700,
                opacity: 0.2,
              }}
            >
              {separator}
            </span>
          )}
        </div>
      ))}
    </div>
  )
}
