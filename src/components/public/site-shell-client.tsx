"use client"

import { useRef } from "react"
import { useEditorStore } from "@/stores/editor-store"
import { ElementRenderer } from "@/components/elements/element-renderer"
import { V2AnimationStyles } from "./v2-animation-styles"
import { V2DropdownStyles } from "./v2-dropdown-styles"
import { SiteContext } from "@/contexts/site-context"
import type { PageDocument } from "@/types/editor-nodes"

interface SiteShellClientProps {
  shellDoc: PageDocument
  navbarRootIds: string[]
  footerRootIds: string[]
  siteId: string
  children: React.ReactNode
}

/**
 * Client component that renders the site's navbar above and footer below
 * the children content. Hydrates the editor store with the shell nodes
 * so ElementRenderer can access them.
 */
export function SiteShellClient({
  shellDoc,
  navbarRootIds,
  footerRootIds,
  siteId,
  children,
}: SiteShellClientProps) {
  const initialized = useRef(false)

  // Synchronous store hydration before first render
  if (!initialized.current) {
    useEditorStore.setState({
      nodes: shellDoc.nodes,
      rootNodeIds: shellDoc.rootNodeIds,
      siteId: siteId,
      selectedNodeId: null,
      hoveredNodeId: null,
      editingNodeId: null,
    })
    initialized.current = true
  }

  return (
    <SiteContext.Provider value={{ siteId }}>
      <V2AnimationStyles document={shellDoc} />
      <V2DropdownStyles document={shellDoc} />
      {navbarRootIds.map((nodeId) => (
        <ElementRenderer key={nodeId} nodeId={nodeId} isEditor={false} />
      ))}
      {children}
      {footerRootIds.map((nodeId) => (
        <ElementRenderer key={nodeId} nodeId={nodeId} isEditor={false} />
      ))}
    </SiteContext.Provider>
  )
}
