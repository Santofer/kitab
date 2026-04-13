"use client"

import { useEffect } from "react"
import { useEditorStore } from "@/stores/editor-store"
import { getSaveEndpoint } from "@/lib/save-endpoint"
import { nodeToHtml, copyHtmlToClipboard } from "@/lib/node-to-html"
import { convertHtmlToNodes, addDefaultResponsiveStyles } from "@/lib/html-to-nodes"
import { toast } from "sonner"

export function useEditorKeyboard() {
  useEffect(() => {
    // ---- Paste handler: detect HTML content from clipboard ----
    const handlePaste = (e: ClipboardEvent) => {
      const store = useEditorStore.getState()

      // Skip if user is editing text inline
      if (store.editingNodeId) return

      // Skip if focus is in an input/textarea/contenteditable
      const target = e.target as HTMLElement
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return
      }

      const html = e.clipboardData?.getData("text/html")
      if (!html || html.trim().length < 50) return // Not meaningful HTML

      e.preventDefault()

      try {
        const result = convertHtmlToNodes(html)
        if (result.rootNodeIds.length > 0) {
          // Add default responsive styles
          addDefaultResponsiveStyles(result.nodes)

          // Merge imported nodes into current document
          store.mergeNodes(result.nodes, result.rootNodeIds)

          const count = result.stats.totalElements
          toast.success(`Imported ${count} elements from clipboard`)
        } else {
          toast.error("No valid elements found in pasted HTML")
        }
      } catch (err) {
        console.error("[paste-import] Failed to parse HTML:", err)
        toast.error("Failed to parse pasted HTML")
      }
    }

    document.addEventListener("paste", handlePaste)

    const handleKeyDown = (e: KeyboardEvent) => {
      const store = useEditorStore.getState()
      const isMod = e.metaKey || e.ctrlKey

      // Don't capture when typing in an input/textarea/contenteditable
      const target = e.target as HTMLElement
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        // Still capture Ctrl+S in inputs
        if (isMod && e.key === "s") {
          e.preventDefault()
          handleSave(store)
        }
        return
      }


      // Ctrl+K — Command palette (handled by CommandPalette component, prevent default only)
      if (isMod && e.key === "k") {
        // Let the CommandPalette component handle this
        return
      }
      // Ctrl+Z — Undo
      if (isMod && !e.shiftKey && e.key === "z") {
        e.preventDefault()
        store.undo()
        return
      }

      // Ctrl+Y or Ctrl+Shift+Z — Redo
      if (
        (isMod && e.key === "y") ||
        (isMod && e.shiftKey && e.key === "z")
      ) {
        e.preventDefault()
        store.redo()
        return
      }

      // Ctrl+S — Save
      if (isMod && e.key === "s") {
        e.preventDefault()
        handleSave(store)
        return
      }

      // Ctrl+D — Duplicate selected node(s)
      if (isMod && e.key === "d") {
        e.preventDefault()
        if (store.selectedNodeIds.length > 1) {
          for (const id of store.selectedNodeIds) {
            store.duplicateNode(id)
          }
          toast.success(`${store.selectedNodeIds.length} elements duplicated`)
        } else if (store.selectedNodeId) {
          store.duplicateNode(store.selectedNodeId)
          toast.success("Element duplicated")
        }
        return
      }

      // Ctrl+G — Group (wrap in container)
      if (isMod && !e.shiftKey && e.key === "g") {
        e.preventDefault()
        const ids = store.selectedNodeIds.length > 0 ? store.selectedNodeIds : store.selectedNodeId ? [store.selectedNodeId] : []
        if (ids.length > 0) {
          const result = store.wrapInContainer(ids, "container")
          if (result) toast.success(ids.length > 1 ? `${ids.length} elements grouped` : "Wrapped in container")
        }
        return
      }

      // Ctrl+Shift+G — Ungroup (unwrap container)
      if (isMod && e.shiftKey && e.key === "G") {
        e.preventDefault()
        if (store.selectedNodeId) {
          const node = store.nodes[store.selectedNodeId]
          if (node && node.children.length > 0) {
            store.unwrapNode(store.selectedNodeId)
            toast.success("Unwrapped container")
          }
        }
        return
      }

      // Ctrl+Shift+H — Copy as HTML
      if (isMod && e.shiftKey && (e.key === "H" || e.key === "h")) {
        e.preventDefault()
        if (store.selectedNodeId) {
          const html = nodeToHtml(store.selectedNodeId, store.nodes)
          copyHtmlToClipboard(html).then((ok) => {
            if (ok) toast.success("HTML copied to clipboard")
            else toast.error("Failed to copy HTML")
          })
        }
        return
      }

      // Ctrl+Shift+C — Copy section (cross-page)
      if (isMod && e.shiftKey && e.key === "C") {
        if (store.selectedNodeId) {
          store.copySection(store.selectedNodeId)
          toast.success("Section copied to clipboard")
        }
        return
      }

      // Ctrl+Shift+V — Paste section (cross-page)
      if (isMod && e.shiftKey && e.key === "V") {
        store.pasteSection()
        toast.success("Section pasted")
        return
      }

      // Ctrl+C — Copy styles
      if (isMod && e.key === "c") {
        if (store.selectedNodeId) {
          store.copyStyles()
          toast.success("Styles copied")
        }
        return
      }

      // Ctrl+V — Paste styles
      if (isMod && e.key === "v") {
        if (store.selectedNodeId && store.clipboardStyles) {
          store.pasteStyles()
          toast.success("Styles pasted")
        }
        return
      }

      // Arrow Up — Move node up in order
      if (e.key === "ArrowUp" && e.altKey) {
        e.preventDefault()
        if (store.selectedNodeId) {
          const node = store.nodes[store.selectedNodeId]
          if (!node) return
          const siblings = node.parentId === null
            ? store.rootNodeIds
            : store.nodes[node.parentId]?.children || []
          const idx = siblings.indexOf(store.selectedNodeId)
          if (idx > 0) {
            store.reorderNode(store.selectedNodeId, idx - 1)
          }
        }
        return
      }

      // Arrow Down — Move node down in order
      if (e.key === "ArrowDown" && e.altKey) {
        e.preventDefault()
        if (store.selectedNodeId) {
          const node = store.nodes[store.selectedNodeId]
          if (!node) return
          const siblings = node.parentId === null
            ? store.rootNodeIds
            : store.nodes[node.parentId]?.children || []
          const idx = siblings.indexOf(store.selectedNodeId)
          if (idx < siblings.length - 1) {
            store.reorderNode(store.selectedNodeId, idx + 1)
          }
        }
        return
      }

      // Arrow Up — Select previous sibling
      if (e.key === "ArrowUp" && !e.altKey && !isMod) {
        e.preventDefault()
        if (store.selectedNodeId) {
          const node = store.nodes[store.selectedNodeId]
          if (!node) return
          const siblings = node.parentId === null
            ? store.rootNodeIds
            : store.nodes[node.parentId]?.children || []
          const idx = siblings.indexOf(store.selectedNodeId)
          if (idx > 0) store.selectNode(siblings[idx - 1])
        }
        return
      }

      // Arrow Down — Select next sibling
      if (e.key === "ArrowDown" && !e.altKey && !isMod) {
        e.preventDefault()
        if (store.selectedNodeId) {
          const node = store.nodes[store.selectedNodeId]
          if (!node) return
          const siblings = node.parentId === null
            ? store.rootNodeIds
            : store.nodes[node.parentId]?.children || []
          const idx = siblings.indexOf(store.selectedNodeId)
          if (idx < siblings.length - 1) store.selectNode(siblings[idx + 1])
        }
        return
      }

      // Enter — Select first child
      if (e.key === "Enter" && !isMod && !store.editingNodeId) {
        e.preventDefault()
        if (store.selectedNodeId) {
          const node = store.nodes[store.selectedNodeId]
          if (node && node.children.length > 0) {
            store.selectNode(node.children[0])
          }
        }
        return
      }

      // Delete / Backspace — Remove selected node(s)
      if (e.key === "Delete" || e.key === "Backspace") {
        if (!store.editingNodeId) {
          if (store.selectedNodeIds.length > 1) {
            e.preventDefault()
            const count = store.selectedNodeIds.length
            for (const id of [...store.selectedNodeIds]) {
              store.removeNode(id)
            }
            toast.success(`${count} elements deleted`)
          } else if (store.selectedNodeId) {
            e.preventDefault()
            store.removeNode(store.selectedNodeId)
            toast.success("Element deleted")
          }
        }
        return
      }

      // Escape — Exit draw mode, clear editing, or clear selection
      if (e.key === "Escape") {
        if (store.drawMode) {
          store.setDrawMode(false)
          return
        }
        if (store.editingNodeId) {
          store.setEditingNode(null)
        } else if (store.selectedNodeId) {
          // Go to parent
          const node = store.nodes[store.selectedNodeId]
          if (node?.parentId) {
            store.selectNode(node.parentId)
          } else {
            store.selectNode(null)
          }
        }
        return
      }

      // F — Toggle draw mode (type: "flex")
      if (e.key === "f" && !isMod && !e.shiftKey && !e.altKey) {
        e.preventDefault()
        if (store.drawMode) {
          store.setDrawMode(false)
        } else {
          store.setDrawMode(true, "flex")
          toast.success("Draw mode — drag to create a frame")
        }
        return
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      document.removeEventListener("paste", handlePaste)
    }
  }, [])
}

async function handleSave(store: ReturnType<typeof useEditorStore.getState>) {
  // If editing header/footer, save via the dedicated action
  if (store.editingSection === "header" || store.editingSection === "footer") {
    store.setSaveStatus("saving")
    try {
      await store.saveHeaderFooter(store.editingSection)
      store.setSaveStatus("saved")
      store.setLastSavedAt(new Date())
      toast.success(store.editingSection === "header" ? "Header saved" : "Footer saved")
    } catch {
      store.setSaveStatus("error")
      toast.error("Error saving")
    }
    return
  }

  const customEndpoint = getSaveEndpoint()
  if (!store.pageId && !customEndpoint) return
  store.setSaveStatus("saving")
  try {
    const document = store.getPageDocument()
    const endpoint = customEndpoint || `/api/pages/${store.pageId}/save`
    const res = await fetch(endpoint, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(customEndpoint ? document : { document }),
    })
    if (!res.ok) throw new Error("Save failed")
    store.setSaveStatus("saved")
    store.setLastSavedAt(new Date())
    toast.success(customEndpoint ? "Template saved" : "Page saved")
  } catch {
    store.setSaveStatus("error")
    toast.error("Error saving")
  }
}
