"use client"

import { useCallback } from "react"
import { useEditorStore } from "@/stores/editor-store"
import { PAGE_LAYOUTS, buildPageLayout } from "@/lib/page-layouts"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { FileStack } from "lucide-react"
import type { PageDocument } from "@/types/editor-nodes"

export function LayoutsPanel() {
  const { pushHistory, applyTemplate } = useEditorStore()

  const handleInsertLayout = useCallback(
    (layoutId: string) => {
      const { nodes: newNodes, rootNodeIds: newRootIds } = buildPageLayout(layoutId)
      if (newRootIds.length === 0) return

      pushHistory()

      const doc: PageDocument = {
        version: 2,
        rootNodeIds: newRootIds,
        nodes: newNodes,
      }
      applyTemplate(doc)
    },
    [pushHistory, applyTemplate]
  )

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-1.5 px-3 py-2 border-b border-border/30">
        <FileStack className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="text-xs font-semibold">Page Layouts</span>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-2">
          {PAGE_LAYOUTS.map((layout) => (
            <button
              key={layout.id}
              onClick={() => handleInsertLayout(layout.id)}
              className={cn(
                "w-full rounded-lg border border-border/40 bg-card/50 overflow-hidden transition-all text-left group",
                "hover:border-border hover:bg-card hover:shadow-sm",
                "active:scale-[0.98]"
              )}
            >
              <div className="px-3 py-3">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-medium text-foreground">{layout.name}</p>
                  <span className="text-[9px] text-muted-foreground/60">{layout.sections.length} sections</span>
                </div>
                <p className="text-[9px] text-muted-foreground mt-0.5">{layout.description}</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {layout.sections.map((sectionId) => (
                    <span
                      key={sectionId}
                      className="px-1.5 py-0.5 rounded text-[8px] bg-muted/50 text-muted-foreground"
                    >
                      {sectionId.replace("comp-", "")}
                    </span>
                  ))}
                </div>
              </div>
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
