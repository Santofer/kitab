"use client"

import { useCallback, memo } from "react"
import type { EditorNode, NodeType } from "@/types/editor-nodes"
import { useEditorStore } from "@/stores/editor-store"
import { ELEMENT_REGISTRY } from "@/lib/element-registry"
import { CanvasContextMenu } from "@/components/editor/canvas/canvas-context-menu"
import { cn } from "@/lib/utils"
import { getTextureSVGFilter } from "@/lib/texture-overlays"

// Element components
import { ElementSection } from "./element-section"
import { ElementContainer } from "./element-container"
import { ElementFlex } from "./element-flex"
import { ElementGrid } from "./element-grid"
import { ElementColumns } from "./element-columns"
import { ElementHeading } from "./element-heading"
import { ElementText } from "./element-text"
import { ElementImage } from "./element-image"
import { ElementButton } from "./element-button"
import { ElementIcon } from "./element-icon"
import { ElementVideo } from "./element-video"
import { ElementDivider } from "./element-divider"
import { ElementSpacer } from "./element-spacer"
import { ElementLinkBlock } from "./element-link-block"
import { ElementForm } from "./element-form"
import { ElementCodeEmbed } from "./element-code-embed"
import { ElementMarquee } from "./element-marquee"
import { ElementNavbar } from "./element-navbar"
import { ElementNote } from "./element-note"
import { ElementLocaleSelector } from "./element-locale-selector"
import { ElementSearchBar } from "./element-search-bar"
import { ElementCookieBanner } from "./element-cookie-banner"
import { ElementBlogList } from "./element-blog-list"
import { ElementPortfolioGrid } from "./element-portfolio-grid"
import { ElementServicesList } from "./element-services-list"
import { ElementAccordion } from "./element-accordion"
import { ElementTabs } from "./element-tabs"
import { ElementSocialIcons } from "./element-social-icons"
import { ElementCounter } from "./element-counter"
import { ElementBlogContent } from "./element-blog-content"
import { ElementPortfolioContent } from "./element-portfolio-content"
import { ElementServiceContent } from "./element-service-content"
import { ElementRelatedContent } from "./element-related-content"
import { ElementLottie } from "./element-lottie"
import { ElementGallery } from "./element-gallery"
import { ElementMap } from "./element-map"
import { ElementModal } from "./element-modal"
import { ElementPricing } from "./element-pricing"
import { ElementProgress } from "./element-progress"
import { ElementCountdown } from "./element-countdown"
import { ElementScrollProgress } from "./element-scroll-progress"

// ---- Component Map ----

const ELEMENT_MAP: Record<
  NodeType,
  React.ComponentType<{ node: EditorNode; isEditor: boolean; children?: React.ReactNode }>
> = {
  section: ElementSection,
  container: ElementContainer,
  flex: ElementFlex,
  grid: ElementGrid,
  columns: ElementColumns,
  marquee: ElementMarquee,
  heading: ElementHeading,
  text: ElementText,
  image: ElementImage,
  button: ElementButton,
  icon: ElementIcon,
  video: ElementVideo,
  divider: ElementDivider,
  spacer: ElementSpacer,
  "link-block": ElementLinkBlock,
  form: ElementForm,
  "code-embed": ElementCodeEmbed,
  navbar: ElementNavbar,
  note: ElementNote,
  "locale-selector": ElementLocaleSelector,
  "search-bar": ElementSearchBar,
  "cookie-banner": ElementCookieBanner,
  "blog-list": ElementBlogList,
  "portfolio-grid": ElementPortfolioGrid,
  "services-list": ElementServicesList,
  "accordion": ElementAccordion,
  "tabs": ElementTabs,
  "social-icons": ElementSocialIcons,
  "counter": ElementCounter,
  "blog-content": ElementBlogContent,
  "portfolio-content": ElementPortfolioContent,
  "service-content": ElementServiceContent,
  "related-content": ElementRelatedContent,
  "gallery": ElementGallery,
  "lottie": ElementLottie,
  "map": ElementMap,
  "modal": ElementModal,
  "pricing-table": ElementPricing,
  "progress-bar": ElementProgress,
  "countdown": ElementCountdown,
  "scroll-progress": ElementScrollProgress,
}

// ---- Renderer ----

interface ElementRendererProps {
  nodeId: string
  isEditor: boolean
}

export const ElementRenderer = memo(function ElementRenderer({
  nodeId,
  isEditor,
}: ElementRendererProps) {
  const node = useEditorStore((s) => s.nodes[nodeId])
  const activeBreakpointId = useEditorStore((s) => s.activeBreakpointId)
  const breakpoints = useEditorStore((s) => s.breakpoints)

  if (!node || node.hidden) return null

  const Component = ELEMENT_MAP[node.type]
  if (!Component) return null

  const meta = ELEMENT_REGISTRY[node.type]

  // Check if element is hidden on the current breakpoint
  const hideOnBreakpoints = (node.props.hideOnBreakpoints as string[] | undefined) || []
  const isHiddenOnCurrentBp = isEditor && hideOnBreakpoints.includes(activeBreakpointId)
  const currentBpLabel = isHiddenOnCurrentBp
    ? breakpoints.find((bp) => bp.id === activeBreakpointId)?.label || activeBreakpointId
    : ""

  // Render children recursively
  const children = meta?.isContainer
    ? node.children.map((childId) => (
        <ElementRenderer
          key={childId}
          nodeId={childId}
          isEditor={isEditor}
        />
      ))
    : null

  if (isEditor) {
    return (
      <CanvasNodeWrapper nodeId={nodeId} isHiddenOnBreakpoint={isHiddenOnCurrentBp} hiddenBpLabel={currentBpLabel}>
        <Component node={node} isEditor={isEditor}>
          {children}
        </Component>
      </CanvasNodeWrapper>
    )
  }

  return (
    <Component node={node} isEditor={false}>
      {children}
    </Component>
  )
})

// ---- Canvas Node Wrapper (editor-only) ----
// Adds click/hover interaction + selection outlines
// Uses display:contents for non-container elements to preserve flex/grid layout

interface CanvasNodeWrapperProps {
  nodeId: string
  children: React.ReactNode
  isHiddenOnBreakpoint?: boolean
  hiddenBpLabel?: string
}

function CanvasNodeWrapper({ nodeId, children, isHiddenOnBreakpoint, hiddenBpLabel }: CanvasNodeWrapperProps) {
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId)
  const selectedNodeIds = useEditorStore((s) => s.selectedNodeIds)
  const hoveredNodeId = useEditorStore((s) => s.hoveredNodeId)
  const editingNodeId = useEditorStore((s) => s.editingNodeId)
  const selectNode = useEditorStore((s) => s.selectNode)
  const toggleSelectNode = useEditorStore((s) => s.toggleSelectNode)
  const setHoveredNode = useEditorStore((s) => s.setHoveredNode)
  const setEditingNode = useEditorStore((s) => s.setEditingNode)
  const node = useEditorStore((s) => s.nodes[nodeId])

  const isSelected = selectedNodeIds.includes(nodeId)
  const isHovered = hoveredNodeId === nodeId && !isSelected
  const isEditing = editingNodeId === nodeId

  const meta = node ? ELEMENT_REGISTRY[node.type] : null

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      if (node?.locked) return
      // Shift+click for multi-select
      if (e.shiftKey) {
        toggleSelectNode(nodeId)
      } else {
        selectNode(nodeId)
      }
    },
    [nodeId, selectNode, toggleSelectNode, node?.locked]
  )

  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      if (meta?.canInlineEdit && !node?.locked) {
        setEditingNode(nodeId)
      }
    },
    [nodeId, meta?.canInlineEdit, node?.locked, setEditingNode]
  )

  const handleMouseEnter = useCallback(() => {
    setHoveredNode(nodeId)
  }, [nodeId, setHoveredNode])

  const handleMouseLeave = useCallback(() => {
    setHoveredNode(null)
  }, [setHoveredNode])

  // Selection/hover states
  const isPrimarySelection = selectedNodeId === nodeId
  const isMultiSelected = isSelected && !isPrimarySelection

  // Determine outline CSS
  let outlineShadow = ""
  if (isPrimarySelection) {
    outlineShadow = "inset 0 0 0 2px #3b82f6"
  } else if (isMultiSelected) {
    outlineShadow = "inset 0 0 0 2px #8b5cf6"
  } else if (isHovered) {
    outlineShadow = "inset 0 0 0 1px rgba(59, 130, 246, 0.3)"
  }

  // Texture overlay CSS — inject ::after pseudo-element for noise/grain preview
  const textureOverlay = node?.styles.textureOverlay as string | undefined
  const textureSVG = textureOverlay ? getTextureSVGFilter(textureOverlay) : undefined

  // Container elements (section, container, flex, grid, columns, marquee, link-block)
  // get a normal wrapper div. Non-container (leaf) elements get display:contents
  // so the wrapper doesn't interfere with parent flex/grid layout.
  const isContainer = meta?.isContainer === true

  if (isContainer) {
    // Container wrapper — normal div with relative positioning
    return (
      <CanvasContextMenu nodeId={nodeId}>
        <div
          className={cn(
            "relative",
            !isEditing && "cursor-pointer",
          )}
          style={{
            width: "100%",
            ...(outlineShadow ? { boxShadow: outlineShadow } : {}),
            ...(isHiddenOnBreakpoint ? { opacity: 0.3, border: "1px dashed rgba(239, 68, 68, 0.5)" } : {}),
          }}
          onClick={handleClick}
          onDoubleClick={handleDoubleClick}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          data-canvas-node={nodeId}
        >
          {children}

          {/* Texture overlay (editor preview) */}
          {textureSVG && (
            <style dangerouslySetInnerHTML={{ __html:
              `[data-canvas-node="${nodeId}"] { position: relative; }
               [data-canvas-node="${nodeId}"]::after { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: 0.15; background-image: url("${textureSVG}"); background-repeat: repeat; z-index: 1; border-radius: inherit; }`
            }} />
          )}

          {/* Hidden on breakpoint badge */}
          {isHiddenOnBreakpoint && (
            <div className="absolute top-1 right-1 z-50 flex items-center gap-1 rounded-sm bg-red-500/90 px-1.5 py-0.5 text-[10px] font-medium text-white shadow-sm pointer-events-none whitworkspace-nowrap">
              Hidden on {hiddenBpLabel}
            </div>
          )}

          {/* Selected label badge */}
          {isPrimarySelection && !isEditing && (
            <div className="absolute -top-5 left-1 z-50 flex items-center gap-1 rounded-sm bg-blue-500 px-1.5 py-0.5 text-[10px] font-medium text-white shadow-sm pointer-events-none whitworkspace-nowrap">
              {node?.label || meta?.label || node?.type}
              {selectedNodeIds.length > 1 && (
                <span className="ml-0.5 opacity-70">+{selectedNodeIds.length - 1}</span>
              )}
            </div>
          )}
          {isMultiSelected && !isEditing && (
            <div className="absolute -top-5 left-1 z-50 flex items-center gap-1 rounded-sm bg-foreground px-1.5 py-0.5 text-[10px] font-medium text-white shadow-sm pointer-events-none whitworkspace-nowrap">
              {node?.label || meta?.label || node?.type}
            </div>
          )}
        </div>
      </CanvasContextMenu>
    )
  }

  // Non-container (leaf) wrapper — uses display:contents to be layout-transparent
  // Selection outline is applied directly to the child element via CSS
  return (
    <CanvasContextMenu nodeId={nodeId}>
      <div
        style={{ display: "contents" }}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        data-canvas-node={nodeId}
      >
        {/* Inject selection outline via CSS on the actual element */}
        {outlineShadow && (
          <style dangerouslySetInnerHTML={{ __html:
            `[data-node-id="${nodeId}"] { box-shadow: ${outlineShadow}; position: relative; cursor: pointer; }`
          }} />
        )}
        {/* Inject hidden-on-breakpoint styles */}
        {isHiddenOnBreakpoint && (
          <style dangerouslySetInnerHTML={{ __html:
            `[data-node-id="${nodeId}"] { opacity: 0.3 !important; outline: 1px dashed rgba(239, 68, 68, 0.5) !important; position: relative; }`
          }} />
        )}
        {children}
        {/* Texture overlay for leaf elements */}
        {textureSVG && (
          <style dangerouslySetInnerHTML={{ __html:
            `[data-node-id="${nodeId}"] { position: relative; }
             [data-node-id="${nodeId}"]::after { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: 0.15; background-image: url("${textureSVG}"); background-repeat: repeat; z-index: 1; border-radius: inherit; }`
          }} />
        )}
        {!isEditing && !outlineShadow && (
          <style dangerouslySetInnerHTML={{ __html:
            `[data-node-id="${nodeId}"] { cursor: pointer; }`
          }} />
        )}
      </div>
    </CanvasContextMenu>
  )
}
