"use client"

import { useState, useEffect, useCallback } from "react"
import { createPortal } from "react-dom"
import type { EditorNode } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import { X, Maximize2 } from "lucide-react"

interface ElementModalProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementModal({ node, isEditor }: ElementModalProps) {
  const [isOpen, setIsOpen] = useState(false)

  const triggerText = (node.props.modalTriggerText as string) || "Open Modal"
  const triggerStyle = (node.props.modalTriggerStyle as string) || "button"
  const title = (node.props.modalTitle as string) || "Modal Title"
  const content = (node.props.modalContent as string) || "Modal content goes here. Edit this in the props panel."
  const size = (node.props.modalSize as string) || "md"
  const position = (node.props.modalPosition as string) || "center"
  const closeOnOverlay = node.props.modalCloseOnOverlay !== false
  const showClose = node.props.modalShowClose !== false
  const animation = (node.props.modalAnimation as string) || "fade"

  const s = node.styles
  const wrapperStyle: React.CSSProperties = {
    width: s.width,
    maxWidth: s.maxWidth,
    marginTop: s.marginTop,
    marginRight: s.marginRight,
    marginBottom: s.marginBottom,
    marginLeft: s.marginLeft,
    opacity: s.opacity,
    boxShadow: s.boxShadow,
    transform: s.transform,
    filter: s.filter,
    zIndex: s.zIndex,
  }

  // Handle escape key
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false)
      }
    },
    [isOpen]
  )

  useEffect(() => {
    if (!isEditor && isOpen) {
      document.addEventListener("keydown", handleKeyDown)
      document.body.style.overflow = "hidden"
      return () => {
        document.removeEventListener("keydown", handleKeyDown)
        document.body.style.overflow = ""
      }
    }
  }, [isEditor, isOpen, handleKeyDown])

  // Size classes
  const sizeMap: Record<string, React.CSSProperties> = {
    sm: { maxWidth: "400px", width: "90%" },
    md: { maxWidth: "560px", width: "90%" },
    lg: { maxWidth: "800px", width: "90%" },
    full: { maxWidth: "100vw", width: "100vw", height: "100vh", borderRadius: "0" },
  }

  // Position styles
  const positionStyles: Record<string, React.CSSProperties> = {
    center: { alignItems: "center", justifyContent: "center" },
    top: { alignItems: "flex-start", justifyContent: "center", paddingTop: "48px" },
    bottom: { alignItems: "flex-end", justifyContent: "center", paddingBottom: "48px" },
    left: { alignItems: "center", justifyContent: "flex-start", paddingLeft: "48px" },
    right: { alignItems: "center", justifyContent: "flex-end", paddingRight: "48px" },
  }

  // Animation CSS for the modal
  const getAnimationStyle = (isVisible: boolean): React.CSSProperties => {
    const base: React.CSSProperties = {
      transition: "opacity 0.25s ease, transform 0.25s ease",
    }
    if (animation === "none") return base

    if (!isVisible) {
      switch (animation) {
        case "slide-up":
          return { ...base, opacity: 0, transform: "translateY(24px)" }
        case "scale":
          return { ...base, opacity: 0, transform: "scale(0.9)" }
        default: // fade
          return { ...base, opacity: 0 }
      }
    }
    return { ...base, opacity: 1, transform: "none" }
  }

  // Trigger element
  const renderTrigger = () => {
    if (triggerStyle === "link") {
      return (
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault()
            if (!isEditor) setIsOpen(true)
          }}
          style={{
            color: s.color || "#3b82f6",
            fontSize: s.fontSize || "16px",
            fontFamily: s.fontFamily || "inherit",
            textDecoration: "underline",
            cursor: "pointer",
          }}
        >
          {triggerText}
        </a>
      )
    }

    if (triggerStyle === "icon") {
      return (
        <button
          onClick={() => !isEditor && setIsOpen(true)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "40px",
            height: "40px",
            borderRadius: s.borderRadius || "8px",
            backgroundColor: s.backgroundColor || "#18181b",
            color: s.color || "#ffffff",
            border: "none",
            cursor: "pointer",
          }}
        >
          <Maximize2 size={18} />
        </button>
      )
    }

    // Default: button
    return (
      <button
        onClick={() => !isEditor && setIsOpen(true)}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          padding: "10px 20px",
          borderRadius: s.borderRadius || "8px",
          backgroundColor: s.backgroundColor || "#18181b",
          color: s.color || "#ffffff",
          fontSize: s.fontSize || "14px",
          fontWeight: s.fontWeight || "500",
          fontFamily: s.fontFamily || "'Inter', sans-serif",
          border: "none",
          cursor: "pointer",
          transition: "opacity 0.2s",
        }}
      >
        {triggerText}
      </button>
    )
  }

  // Editor mode: show trigger + inline preview
  if (isEditor) {
    return (
      <div style={wrapperStyle} className={cn(node.className)} data-node-id={node.id}>
        {renderTrigger()}
        {/* Inline modal preview */}
        <div
          style={{
            marginTop: "12px",
            border: "1px dashed rgba(59, 130, 246, 0.3)",
            borderRadius: "8px",
            padding: "16px",
            backgroundColor: "rgba(59, 130, 246, 0.03)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "8px",
            }}
          >
            <span
              style={{
                fontSize: "10px",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "rgba(59, 130, 246, 0.6)",
              }}
            >
              Modal Preview
            </span>
            {showClose && (
              <X size={14} style={{ color: "rgba(0,0,0,0.3)" }} />
            )}
          </div>
          {title && (
            <h3
              style={{
                fontSize: "16px",
                fontWeight: 600,
                marginBottom: "8px",
                color: "var(--foreground, #0a0a0a)",
              }}
            >
              {title}
            </h3>
          )}
          <p
            style={{
              fontSize: "13px",
              lineHeight: 1.5,
              color: "color-mix(in srgb, var(--foreground, #0a0a0a) 60%, transparent)",
            }}
          >
            {content}
          </p>
        </div>
      </div>
    )
  }

  // Public mode: actual modal with portal
  return (
    <div style={wrapperStyle} className={cn(node.className)} data-node-id={node.id}>
      {renderTrigger()}

      {isOpen &&
        createPortal(
          <div
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 9999,
              display: "flex",
              ...(positionStyles[position] || positionStyles.center),
              backgroundColor: "rgba(0, 0, 0, 0.5)",
              backdropFilter: "blur(4px)",
              transition: "opacity 0.25s ease",
            }}
            onClick={() => closeOnOverlay && setIsOpen(false)}
          >
            <div
              style={{
                ...sizeMap[size],
                ...(size !== "full" ? { borderRadius: "12px" } : {}),
                backgroundColor: "#ffffff",
                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
                padding: "24px",
                position: "relative",
                overflow: "auto",
                maxHeight: size === "full" ? "100vh" : "85vh",
                ...getAnimationStyle(true),
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              {showClose && (
                <button
                  onClick={() => setIsOpen(false)}
                  style={{
                    position: "absolute",
                    top: "12px",
                    right: "12px",
                    width: "32px",
                    height: "32px",
                    borderRadius: "6px",
                    border: "none",
                    backgroundColor: "transparent",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#71717a",
                    transition: "background-color 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    ;(e.target as HTMLElement).style.backgroundColor = "#f4f4f5"
                  }}
                  onMouseLeave={(e) => {
                    ;(e.target as HTMLElement).style.backgroundColor = "transparent"
                  }}
                >
                  <X size={18} />
                </button>
              )}

              {/* Title */}
              {title && (
                <h2
                  style={{
                    fontSize: "20px",
                    fontWeight: 600,
                    marginBottom: "12px",
                    paddingRight: showClose ? "32px" : "0",
                    color: "#18181b",
                    fontFamily: "'Inter', sans-serif",
                  }}
                >
                  {title}
                </h2>
              )}

              {/* Content */}
              <div
                style={{
                  fontSize: "15px",
                  lineHeight: 1.6,
                  color: "#52525b",
                  fontFamily: "'Inter', sans-serif",
                  whiteSpace: "pre-wrap",
                }}
              >
                {content}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  )
}
