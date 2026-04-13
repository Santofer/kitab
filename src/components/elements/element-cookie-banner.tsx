"use client"

import type { EditorNode } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import { Cookie, X } from "lucide-react"
import { useState, useEffect } from "react"

interface ElementCookieBannerProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

const COOKIE_CONSENT_KEY = "kitab-cookie-consent"

export function ElementCookieBanner({ node, isEditor }: ElementCookieBannerProps) {
  const message = (node.props.cookieMessage as string) || "We use cookies to improve your experience. By continuing, you agree to our cookie policy."
  const acceptText = (node.props.cookieAcceptText as string) || "Accept"
  const declineText = (node.props.cookieDeclineText as string) || "Decline"
  const position = (node.props.cookiePosition as string) || "bottom"
  const policyUrl = (node.props.cookiePolicyUrl as string) || ""

  const [visible, setVisible] = useState(isEditor)

  useEffect(() => {
    if (isEditor) {
      setVisible(true)
      return
    }
    // Check if consent already given
    const consent = localStorage.getItem(COOKIE_CONSENT_KEY)
    if (!consent) {
      setVisible(true)
    }
  }, [isEditor])

  const handleAccept = () => {
    if (isEditor) return
    localStorage.setItem(COOKIE_CONSENT_KEY, "accepted")
    setVisible(false)
  }

  const handleDecline = () => {
    if (isEditor) return
    localStorage.setItem(COOKIE_CONSENT_KEY, "declined")
    setVisible(false)
  }

  if (!visible) return null

  const positionClasses: Record<string, string> = {
    bottom: "fixed bottom-0 left-0 right-0 z-[9999]",
    "bottom-left": "fixed bottom-4 left-4 z-[9999] max-w-md",
    "bottom-right": "fixed bottom-4 right-4 z-[9999] max-w-md",
    top: "fixed top-0 left-0 right-0 z-[9999]",
  }

  // In editor: render inline (not fixed)
  const editorStyle: React.CSSProperties = isEditor
    ? {
        position: "relative",
        width: "100%",
        ...(node.styles as React.CSSProperties),
      }
    : {}

  const bannerClass = isEditor ? "relative w-full" : positionClasses[position] || positionClasses.bottom

  return (
    <div
      className={cn(bannerClass, node.className)}
      style={editorStyle}
      data-node-id={node.id}
    >
      <div
        className={cn(
          "bg-background border shadow-lg",
          position === "bottom" || position === "top"
            ? "border-x-0 py-4 px-6"
            : "rounded-xl p-5",
          position === "top" ? "border-t-0 border-b" : position === "bottom" ? "border-b-0 border-t" : ""
        )}
        style={{
          backgroundColor: (node.styles.backgroundColor as string) || undefined,
          color: (node.styles.color as string) || undefined,
        }}
      >
        <div className="flex items-start gap-3">
          <Cookie className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm leading-relaxed">
              {message}
              {policyUrl && (
                <>
                  {" "}
                  <a
                    href={policyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 hover:text-primary transition-colors"
                  >
                    Cookie Policy
                  </a>
                </>
              )}
            </p>
            <div className="flex items-center gap-2 mt-3">
              <button
                onClick={handleAccept}
                className="px-4 py-1.5 rounded-lg bg-foreground text-background text-sm font-medium hover:opacity-90 transition-opacity"
              >
                {acceptText}
              </button>
              <button
                onClick={handleDecline}
                className="px-4 py-1.5 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors"
              >
                {declineText}
              </button>
            </div>
          </div>
          {(position === "bottom-left" || position === "bottom-right") && (
            <button
              onClick={handleDecline}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Editor indicator */}
      {isEditor && (
        <div className="absolute top-1 right-1 z-10 flex items-center gap-1 rounded bg-orange-500/80 px-1.5 py-0.5">
          <Cookie className="h-3 w-3 text-white" />
          <span className="text-[9px] text-white font-medium">Cookie Banner</span>
        </div>
      )}
    </div>
  )
}
