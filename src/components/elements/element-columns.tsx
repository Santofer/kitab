"use client"

import type { EditorNode, DataSource } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import { useDynamicData } from "@/hooks/use-dynamic-data"
import { QueryItemProvider } from "./query-item-provider"
import { ElementRenderer } from "./element-renderer"

interface ElementColumnsProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementColumns({ node, isEditor, children }: ElementColumnsProps) {
  const styles = node.styles
  const layout = node.props.columnsLayout || "1fr 1fr"

  // Query loop
  const ds = node.props.dataSource as DataSource | undefined
  const { data: queryItems, isDynamic } = useDynamicData(ds)
  const templateChildId = node.children[0]

  const columnsStyle: React.CSSProperties = {
    display: "grid",
    // Use CSS variable so media queries can override for mobile
    ["--cols-layout" as string]: layout,
    gridTemplateColumns: "var(--cols-layout)",
    gap: styles.gap || "32px",
    width: styles.width || "100%",
    paddingTop: styles.paddingTop,
    paddingBottom: styles.paddingBottom,
    paddingLeft: styles.paddingLeft,
    paddingRight: styles.paddingRight,
    marginTop: styles.marginTop,
    marginBottom: styles.marginBottom,
    backgroundColor: styles.backgroundColor,
    borderRadius: styles.borderRadius,
    color: styles.color,
    alignItems: styles.alignItems,
    zIndex: styles.zIndex,
    // Effects
    opacity: styles.opacity,
    boxShadow: styles.boxShadow,
    transform: styles.transform,
    filter: styles.filter,
  }

  // ---- Editor: show badge for query loop ----
  if (isEditor && isDynamic) {
    return (
      <div
        style={columnsStyle}
        className={cn(node.className)}
        data-node-id={node.id}
        data-node-type="columns"
      >
        {children}
        <div className="absolute top-1 right-1 z-10 bg-blue-500/90 text-white text-[9px] font-medium px-1.5 py-0.5 rounded pointer-events-none">
          Query: {ds?.model} ×{ds?.limit || 6}
        </div>
      </div>
    )
  }

  // ---- Public: query loop rendering ----
  if (!isEditor && isDynamic && queryItems.length > 0 && templateChildId) {
    return (
      <div
        style={columnsStyle}
        className={cn(node.className)}
        data-node-id={node.id}
        data-node-type="columns"
      >
        {queryItems.map((item, i) => (
          <QueryItemProvider key={item.id || i} item={item} model={ds?.model || "blog"}>
            <ElementRenderer nodeId={templateChildId} isEditor={false} />
          </QueryItemProvider>
        ))}
      </div>
    )
  }

  return (
    <div
      style={columnsStyle}
      className={cn(node.className)}
      data-node-id={node.id}
      data-node-type="columns"
    >
      {children}
    </div>
  )
}
