"use client"

import { useRef } from "react"
import { useEditorStore } from "@/stores/editor-store"
import { ElementRenderer } from "@/components/elements/element-renderer"
import { V2AnimationStyles } from "./v2-animation-styles"
import { GsapAnimations } from "./gsap-animations"
import { V2DropdownStyles } from "./v2-dropdown-styles"
import { V2VariantStyles } from "./v2-variant-styles"
import { V2InteractionScripts } from "./v2-interaction-scripts"
import { SiteContext } from "@/contexts/site-context"
import type { PageDocument } from "@/types/editor-nodes"

interface V2PageRendererProps {
  document: PageDocument
  siteId?: string
}

export function V2PageRenderer({ document, siteId }: V2PageRendererProps) {
  const initialized = useRef(false)
  const savedComponents = useEditorStore((s) => s.savedComponents)

  // Synchronous store hydration before first render
  // Merge shell nodes (navbar/footer from SiteShellClient) with page document nodes.
  // Only keep prev.nodes that are NOT in the page document to prevent duplication.
  if (!initialized.current) {
    const prev = useEditorStore.getState()
    const pageNodeIds = new Set(Object.keys(document.nodes))
    const shellOnlyNodes: Record<string, typeof prev.nodes[string]> = {}
    for (const [id, node] of Object.entries(prev.nodes)) {
      if (!pageNodeIds.has(id)) shellOnlyNodes[id] = node
    }
    useEditorStore.setState({
      nodes: { ...shellOnlyNodes, ...document.nodes },
      rootNodeIds: document.rootNodeIds,
      siteId: siteId || prev.siteId || null,
      selectedNodeId: null,
      hoveredNodeId: null,
      editingNodeId: null,
    })
    initialized.current = true
  }

  return (
    <SiteContext.Provider value={{ siteId: siteId || "" }}>
      <V2AnimationStyles document={document} />
      <GsapAnimations document={document} />
      <V2DropdownStyles document={document} />
      <V2VariantStyles document={document} savedComponents={savedComponents} />
      <V2InteractionScripts document={document} />
      {document.rootNodeIds.map((nodeId) => (
        <ElementRenderer key={nodeId} nodeId={nodeId} isEditor={false} />
      ))}
    </SiteContext.Provider>
  )
}
