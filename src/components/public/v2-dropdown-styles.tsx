"use client"

import type { PageDocument } from "@/types/editor-nodes"

interface V2DropdownStylesProps {
  document: PageDocument
  isEditor?: boolean
}

/**
 * Generates CSS for dropdown triggers in public/preview mode.
 * In the editor, uses descendant selectors (not child combinators)
 * because CanvasNodeWrapper inserts wrapper divs.
 * In editor mode, dropdown content stays visible for editing.
 */
export function V2DropdownStyles({ document, isEditor = false }: V2DropdownStylesProps) {
  const rules: string[] = []

  for (const node of Object.values(document.nodes)) {
    if (!node.props.dropdownTrigger || !node.props.dropdownContentId) continue

    const triggerId = node.id
    const contentId = node.props.dropdownContentId as string
    const contentNode = document.nodes[contentId]
    if (!contentNode) continue

    const position = (node.props.dropdownPosition as string) || "below"

    // Position CSS based on dropdown position
    let positionCSS = "left: 0;"
    if (position === "below-right") {
      positionCSS = "right: 0;"
    } else if (position === "center") {
      positionCSS = "left: 50%; transform: translateX(-50%);"
    }

    if (isEditor) {
      // Editor mode: use descendant selector (space) instead of > child combinator
      // because CanvasNodeWrapper inserts wrapper divs between parent and child.
      // Don't hide dropdown content — keep it visible for editing, only apply positioning.
      rules.push(`
/* Dropdown (editor): ${triggerId} → ${contentId} */
[data-node-id="${triggerId}"] {
  position: relative;
  cursor: pointer;
}
[data-node-id="${contentId}"] {
  position: absolute;
  top: 100%;
  ${positionCSS}
  z-index: 50;
  min-width: 200px;
  padding-top: 8px;
}
`)
    } else {
      // Public mode: strict child combinator, hide by default, show on hover
      rules.push(`
/* Dropdown: ${triggerId} → ${contentId} */
[data-node-id="${triggerId}"] {
  position: relative;
  cursor: pointer;
}
[data-node-id="${contentId}"] {
  display: none !important;
  position: absolute;
  top: 100%;
  ${positionCSS}
  z-index: 50;
  min-width: 200px;
  padding-top: 8px;
}
[data-node-id="${triggerId}"]:hover > [data-node-id="${contentId}"],
[data-node-id="${contentId}"]:hover {
  display: flex !important;
}
`)
    }
  }

  if (rules.length === 0) return null

  return (
    <style dangerouslySetInnerHTML={{ __html: rules.join("\n") }} />
  )
}
