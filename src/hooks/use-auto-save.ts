"use client"

import { useEffect, useRef } from "react"
import { useEditorStore } from "@/stores/editor-store"
import { getSaveEndpoint } from "@/lib/save-endpoint"
import { toast } from "sonner"

const AUTO_SAVE_INTERVAL = 20000 // 20 seconds
const MAX_RETRIES = 3
const RETRY_DELAYS = [1000, 3000, 9000]

export function useAutoSave() {
  const { pageId, setSaveStatus, setLastSavedAt } = useEditorStore()
  const abortControllerRef = useRef<AbortController | null>(null)
  const consecutiveFailures = useRef(0)

  useEffect(() => {
    const interval = setInterval(async () => {
      const currentStatus = useEditorStore.getState().saveStatus
      const currentPageId = useEditorStore.getState().pageId
      const editingSection = useEditorStore.getState().editingSection

      const customEndpoint = getSaveEndpoint()

      if ((currentStatus !== "unsaved" && currentStatus !== "error") || (!currentPageId && !customEndpoint)) return

      // If editing header/footer, save via the dedicated action instead
      if (editingSection === "header" || editingSection === "footer") {
        setSaveStatus("saving")
        try {
          await useEditorStore.getState().saveHeaderFooter(editingSection)
          setSaveStatus("saved")
          setLastSavedAt(new Date())
          consecutiveFailures.current = 0
        } catch {
          setSaveStatus("error")
          consecutiveFailures.current++
          if (consecutiveFailures.current === 1 || consecutiveFailures.current % 3 === 0) {
            toast.error("Save error", {
              description: "Unable to save. Check your connection.",
            })
          }
        }
        return
      }

      // Cancel previous save if still in flight
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }

      const controller = new AbortController()
      abortControllerRef.current = controller

      setSaveStatus("saving")

      // Get the full page document from the store
      const document = useEditorStore.getState().getPageDocument()
      const endpoint = customEndpoint || `/api/pages/${currentPageId}/save`

      let saved = false
      for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
        try {
          const res = await fetch(endpoint, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(customEndpoint ? document : { document }),
            signal: controller.signal,
          })

          if (!res.ok) {
            const errData = await res.json().catch(() => ({}))
            throw new Error(errData.error || `Save failed: ${res.status}`)
          }

          setSaveStatus("saved")
          setLastSavedAt(new Date())
          consecutiveFailures.current = 0
          saved = true
          break
        } catch (err) {
          if ((err as Error).name === "AbortError") return

          // If not last attempt, wait and retry
          if (attempt < MAX_RETRIES - 1) {
            await new Promise((r) => setTimeout(r, RETRY_DELAYS[attempt]))
          }
        }
      }

      if (!saved) {
        setSaveStatus("error")
        consecutiveFailures.current++

        // Show toast on first failure and every 3rd consecutive failure
        if (consecutiveFailures.current === 1 || consecutiveFailures.current % 3 === 0) {
          toast.error("Save error", {
            description: "Unable to save. Check your connection.",
          })
        }
      }
    }, AUTO_SAVE_INTERVAL)

    return () => {
      clearInterval(interval)
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [pageId, setSaveStatus, setLastSavedAt])

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      const status = useEditorStore.getState().saveStatus
      if (status === "unsaved") {
        e.preventDefault()
      }
    }

    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [])
}
