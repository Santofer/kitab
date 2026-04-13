"use client"

import { useCallback, useMemo } from "react"
import { useEditorStore } from "@/stores/editor-store"
import type { NodeStyles } from "@/types/editor-nodes"

/**
 * Abstracts base vs responsive style editing.
 * When a non-base breakpoint is active, reads/writes go to responsiveStyles[breakpointId].
 * Otherwise they go directly to node.styles.
 */
export function useResponsiveStyle(nodeId: string | null) {
  const activeBreakpointId = useEditorStore((s) => s.activeBreakpointId)
  const breakpoints = useEditorStore((s) => s.breakpoints)
  const nodes = useEditorStore((s) => s.nodes)
  const updateNodeStyles = useEditorStore((s) => s.updateNodeStyles)
  const updateNodeResponsiveStyles = useEditorStore((s) => s.updateNodeResponsiveStyles)
  const clearResponsiveOverride = useEditorStore((s) => s.clearResponsiveOverride)
  const clearAllResponsiveOverrides = useEditorStore((s) => s.clearAllResponsiveOverrides)
  const pushHistory = useEditorStore((s) => s.pushHistory)

  const activeBp = useMemo(
    () => breakpoints.find((b) => b.id === activeBreakpointId) || breakpoints[0],
    [breakpoints, activeBreakpointId]
  )
  const isBase = !!activeBp?.isBase

  const node = nodeId ? nodes[nodeId] : null

  // Compute the effective styles (base merged with responsive overrides)
  const effectiveStyles = useMemo<Record<string, unknown>>(() => {
    if (!node) return {}
    if (isBase) return node.styles as Record<string, unknown>
    return {
      ...(node.styles as Record<string, unknown>),
      ...(node.responsiveStyles?.[activeBreakpointId] as Record<string, unknown> || {}),
    }
  }, [node, isBase, activeBreakpointId])

  // Get the effective style value (responsive override if exists, else base)
  const getStyle = useCallback(
    (key: keyof NodeStyles): string | undefined => {
      if (!node) return undefined
      if (!isBase && node.responsiveStyles?.[activeBreakpointId]?.[key] !== undefined) {
        return node.responsiveStyles[activeBreakpointId][key] as string
      }
      return node.styles[key] as string
    },
    [node, isBase, activeBreakpointId]
  )

  // Check if a specific style property has a responsive override for the current breakpoint
  const hasOverride = useCallback(
    (key: string): boolean => {
      if (!node || isBase) return false
      return node.responsiveStyles?.[activeBreakpointId]?.[key as keyof NodeStyles] !== undefined
    },
    [node, isBase, activeBreakpointId]
  )

  // Count how many responsive overrides exist for the current breakpoint
  const overrideCount = useMemo(() => {
    if (!node || isBase) return 0
    const overrides = node.responsiveStyles?.[activeBreakpointId]
    return overrides ? Object.keys(overrides).length : 0
  }, [node, isBase, activeBreakpointId])

  // Set a style value (routes to responsive or base automatically)
  const setStyle = useCallback(
    (key: string, value: unknown) => {
      if (!nodeId) return
      if (isBase) {
        updateNodeStyles(nodeId, { [key]: value } as Partial<NodeStyles>)
      } else {
        if (value === undefined || value === "") {
          clearResponsiveOverride(nodeId, activeBreakpointId, key)
        } else {
          updateNodeResponsiveStyles(nodeId, activeBreakpointId, {
            [key]: value,
          } as Partial<NodeStyles>)
        }
      }
    },
    [nodeId, isBase, activeBreakpointId, updateNodeStyles, updateNodeResponsiveStyles, clearResponsiveOverride]
  )

  // Set style with history push
  const setStyleWithHistory = useCallback(
    (key: string, value: unknown) => {
      pushHistory()
      setStyle(key, value)
    },
    [pushHistory, setStyle]
  )

  // Reset a single override back to base
  const resetOverride = useCallback(
    (key: string) => {
      if (!nodeId || isBase) return
      pushHistory()
      clearResponsiveOverride(nodeId, activeBreakpointId, key)
    },
    [nodeId, isBase, activeBreakpointId, pushHistory, clearResponsiveOverride]
  )

  // Reset all overrides for the current breakpoint
  const resetAllOverrides = useCallback(() => {
    if (!nodeId || isBase) return
    pushHistory()
    clearAllResponsiveOverrides(nodeId, activeBreakpointId)
  }, [nodeId, isBase, activeBreakpointId, pushHistory, clearAllResponsiveOverrides])

  return {
    isBase,
    isResponsive: !isBase,
    breakpointId: activeBreakpointId,
    breakpointLabel: activeBp?.label || "",
    breakpointWidth: activeBp?.width || 0,
    effectiveStyles,
    getStyle,
    hasOverride,
    overrideCount,
    setStyle,
    setStyleWithHistory,
    resetOverride,
    resetAllOverrides,
  }
}
