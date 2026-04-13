"use client"

import { useEditorStore } from "@/stores/editor-store"
import { ELEMENT_REGISTRY } from "@/lib/element-registry"
import { ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * Breadcrumb bar showing the selection path from root to selected node.
 * Example: Section > Container > Flex > Heading
 * Click any crumb to select that ancestor.
 */
export function BreadcrumbBar() {
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId)
  const node = useEditorStore((s) =>
    s.selectedNodeId ? s.nodes[s.selectedNodeId] : undefined
  )
  const getAncestors = useEditorStore((s) => s.getAncestors)
  const selectNode = useEditorStore((s) => s.selectNode)

  if (!selectedNodeId || !node) return null

  const ancestors = getAncestors(selectedNodeId)
  const crumbs = [...ancestors, node]

  return (
    <div className="flex items-center gap-0.5 px-4 py-1.5 border-b border-border/20 bg-background/60 backdrop-blur-sm text-[11px] min-h-[32px] overflow-x-auto scrollbar-none">
      {crumbs.map((crumb, i) => {
        const meta = ELEMENT_REGISTRY[crumb.type]
        const isLast = i === crumbs.length - 1
        const label = crumb.label || meta?.label || crumb.type

        return (
          <span key={crumb.id} className="flex items-center gap-0.5 shrink-0">
            {i > 0 && (
              <ChevronRight className="h-3 w-3 text-muted-foreground/40 shrink-0" />
            )}
            <button
              onClick={(e) => {
                e.stopPropagation()
                selectNode(crumb.id)
              }}
              className={cn(
                "px-1.5 py-0.5 rounded transition-colors whitworkspace-nowrap",
                isLast
                  ? "text-blue-500 font-medium bg-blue-500/10"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
            >
              {label}
            </button>
          </span>
        )
      })}
    </div>
  )
}
