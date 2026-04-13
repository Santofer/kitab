"use client"

import { useEffect } from "react"

interface AnalyticsTrackerProps {
  siteId: string
  pageSlug: string
}

export function AnalyticsTracker({ siteId, pageSlug }: AnalyticsTrackerProps) {
  useEffect(() => {
    // Only track on client
    if (typeof window === "undefined") return

    try {
      const data = JSON.stringify({
        siteId,
        pageSlug,
        referrer: document.referrer || null,
      })

      // Use sendBeacon for non-blocking
      if (navigator.sendBeacon) {
        navigator.sendBeacon(
          "/api/analytics/track",
          new Blob([data], { type: "application/json" })
        )
      } else {
        fetch("/api/analytics/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: data,
          keepalive: true,
        }).catch(() => {})
      }
    } catch {}
  }, [siteId, pageSlug])

  return null
}
