import { create } from "zustand"
import { immer } from "zustand/middleware/immer"
import type {
  EditorNode,
  NodeType,
  NodeStyles,
  NodeProps,
  PageDocument,
  ComponentDefinition,
  ComponentVariant,
  VariantTrigger,
} from "@/types/editor-nodes"
import { createNode, createPageDocument } from "@/types/editor-nodes"
import { ELEMENT_REGISTRY } from "@/lib/element-registry"
import { DEFAULT_BREAKPOINTS, type Breakpoint } from "@/types/breakpoints"
import type { GlobalStyles } from "@/types"
import type { DesignToken } from "@/types/design-tokens"
import { DEFAULT_DESIGN_TOKENS } from "@/types/design-tokens"
import type { LayerStyle, LayerStyleCategory } from "@/types/layer-styles"

// ============================================================
// Types
// ============================================================

export type DevicePreview = "desktop" | "tablet" | "mobile"
export type SaveStatus = "saved" | "saving" | "unsaved" | "error"
export type LeftPanelTab = "elements" | "navigator" | "blocks" | "layouts" | "global-styles" | "assets" | "pages" | "cms" | "variants" | "ai-styles"
export type EditingSection = "page" | "header" | "footer"

interface HistoryEntry {
  nodes: Record<string, EditorNode>
  rootNodeIds: string[]
  selectedNodeId: string | null
}

interface EditorState {
  // Core data — Node tree (flat map)
  pageId: string | null
  siteId: string | null
  pageName: string
  languageCode: string
  nodes: Record<string, EditorNode>
  rootNodeIds: string[] // top-level section IDs in display order

  // Selection
  selectedNodeId: string | null
  selectedNodeIds: string[] // multi-select (Shift+click)
  hoveredNodeId: string | null

  // Inline editing
  editingNodeId: string | null // node being inline-edited

  // UI state
  devicePreview: DevicePreview
  leftPanelOpen: boolean
  leftPanelTab: LeftPanelTab
  rightPanelOpen: boolean
  saveStatus: SaveStatus
  lastSavedAt: Date | null

  // Breakpoints & Zoom
  breakpoints: Breakpoint[]
  activeBreakpointId: string
  zoom: number

  // Undo/Redo
  history: HistoryEntry[]
  historyIndex: number

  // Drag state
  isDragging: boolean

  // Clipboard (for copy/paste styles)
  clipboardStyles: NodeStyles | null

  // Section clipboard (for copy/paste sections between pages)
  clipboardNodes: { nodes: Record<string, EditorNode>; rootIds: string[] } | null

  // Grid overlay
  showGrid: boolean

  // Draw-to-insert mode
  drawMode: boolean
  drawElementType: NodeType | null

  // Global styles (live in editor)
  globalStyles: GlobalStyles | null

  // Saved components (component instances system)
  savedComponents: ComponentDefinition[]

  // Design tokens (reusable named values)
  designTokens: DesignToken[]

  // Layer styles (reusable style presets)
  layerStyles: LayerStyle[]

  // Component variant preview
  previewingVariantId: string | null       // which variant is being previewed
  previewingComponentId: string | null     // which component is being previewed
  _stashedVariantStyles: Record<string, NodeStyles> | null  // original styles before preview

  // Header/Footer editing
  editingSection: EditingSection
  headerDocument: PageDocument | null
  footerDocument: PageDocument | null
  // Stashed page nodes while editing header/footer
  _stashedPageNodes: Record<string, EditorNode> | null
  _stashedPageRootIds: string[] | null
}

interface EditorActions {
  // Initialization
  initPage: (
    pageId: string,
    siteId: string,
    pageName: string,
    document: PageDocument,
    globalStyles?: GlobalStyles,
    languageCode?: string
  ) => void

  // Node CRUD
  addNode: (type: NodeType, parentId: string | null, index?: number) => string
  removeNode: (nodeId: string) => void
  duplicateNode: (nodeId: string) => string | null
  moveNode: (nodeId: string, newParentId: string | null, index?: number) => void
  reorderNode: (nodeId: string, newIndex: number) => void

  // Node editing
  updateNodeProps: (nodeId: string, props: Partial<NodeProps>) => void
  updateNodeStyles: (nodeId: string, styles: Partial<NodeStyles>) => void
  updateNodeResponsiveStyles: (nodeId: string, breakpoint: string, styles: Partial<NodeStyles>) => void
  setNodeHidden: (nodeId: string, hidden: boolean) => void
  setNodeLocked: (nodeId: string, locked: boolean) => void
  setNodeLabel: (nodeId: string, label: string) => void

  // Wrap / Unwrap
  wrapInContainer: (nodeIds: string[], containerType?: NodeType) => string | null
  unwrapNode: (nodeId: string) => void

  // Selection
  selectNode: (nodeId: string | null) => void
  toggleSelectNode: (nodeId: string) => void // Shift+click multi-select
  clearMultiSelect: () => void
  setHoveredNode: (nodeId: string | null) => void

  // Inline editing
  setEditingNode: (nodeId: string | null) => void

  // UI
  setDevicePreview: (device: DevicePreview) => void
  toggleLeftPanel: () => void
  setLeftPanelTab: (tab: LeftPanelTab) => void
  toggleRightPanel: () => void

  // Breakpoints & Zoom
  setActiveBreakpoint: (id: string) => void
  addBreakpoint: (breakpoint: Breakpoint) => void
  removeBreakpoint: (id: string) => void
  updateBreakpoint: (id: string, updates: Partial<Breakpoint>) => void
  setZoom: (zoom: number) => void

  // Save
  setSaveStatus: (status: SaveStatus) => void
  setLastSavedAt: (date: Date) => void

  // Undo/Redo
  undo: () => void
  redo: () => void
  pushHistory: () => void
  canUndo: () => boolean
  canRedo: () => boolean

  // Drag
  setDragging: (isDragging: boolean) => void

  // Helpers
  getNode: (nodeId: string) => EditorNode | undefined
  getSelectedNode: () => EditorNode | undefined
  getChildren: (nodeId: string) => EditorNode[]
  getParent: (nodeId: string) => EditorNode | undefined
  getAncestors: (nodeId: string) => EditorNode[]
  getPageDocument: () => PageDocument

  // Clipboard (copy/paste styles)
  copyStyles: () => void
  pasteStyles: () => void

  // Section clipboard (copy/paste nodes between pages)
  copySection: (nodeId: string) => void
  pasteSection: () => void

  // Grid overlay
  toggleGrid: () => void

  // Draw-to-insert
  setDrawMode: (enabled: boolean, elementType?: NodeType) => void

  // Global styles
  setGlobalStyles: (gs: GlobalStyles) => void

  // Template support
  applyTemplate: (document: PageDocument) => void
  mergeNodes: (newNodes: Record<string, EditorNode>, newRootIds: string[]) => void

  // Responsive helpers
  clearResponsiveOverride: (nodeId: string, breakpointId: string, key: string) => void
  clearAllResponsiveOverrides: (nodeId: string, breakpointId: string) => void

  // Design tokens
  addDesignToken: (token: Omit<DesignToken, "id">) => void
  updateDesignToken: (id: string, updates: Partial<DesignToken>) => void
  removeDesignToken: (id: string) => void
  loadDesignTokens: () => void

  // Layer styles
  addLayerStyle: (name: string, category: LayerStyleCategory, styles: Partial<NodeStyles>) => string
  applyLayerStyle: (nodeId: string, styleId: string) => void
  updateLayerStyle: (styleId: string, styles: Partial<NodeStyles>) => void
  deleteLayerStyle: (styleId: string) => void
  detachLayerStyle: (nodeId: string) => void
  loadLayerStyles: () => void

  // Component instances
  saveAsComponent: (nodeId: string, name: string, category?: string) => string | null
  insertComponentInstance: (componentId: string, parentId: string | null, index?: number) => string | null
  detachComponentInstance: (nodeId: string) => void
  updateComponentMaster: (componentId: string) => void
  deleteComponent: (componentId: string) => void
  loadSavedComponents: () => void

  // Component variants
  addComponentVariant: (componentId: string, name: string) => string | null
  removeComponentVariant: (componentId: string, variantId: string) => void
  updateComponentVariant: (componentId: string, variantId: string, updates: Partial<Pick<ComponentVariant, "name" | "transitionDuration" | "transitionEasing" | "trigger">>) => void
  previewVariant: (componentId: string, variantId: string | null) => void
  setVariantTrigger: (componentId: string, variantId: string, trigger: VariantTrigger) => void
  captureVariantOverrides: (componentId: string, variantId: string) => void

  // Header/Footer editing
  setEditingSection: (section: EditingSection) => void
  loadHeaderFooter: () => Promise<void>
  saveHeaderFooter: (type: "header" | "footer") => Promise<void>
  setHeaderDocument: (doc: PageDocument | null) => void
  setFooterDocument: (doc: PageDocument | null) => void
}

export type EditorStore = EditorState & EditorActions

// ============================================================
// Constants
// ============================================================

const MAX_HISTORY = 50

// ============================================================
// Helper: Generate short unique ID
// ============================================================

let idCounter = 0
function generateId(): string {
  idCounter++
  return `n${Date.now().toString(36)}${idCounter.toString(36)}`
}


// ============================================================
// Helper: Persist design tokens (localStorage + debounced API save)
// ============================================================

let _tokenSaveTimer: ReturnType<typeof setTimeout> | null = null

function persistTokens(siteId: string, tokens: DesignToken[]) {
  // 1. Save to localStorage immediately
  try {
    localStorage.setItem(`ns-tokens-${siteId}`, JSON.stringify(tokens))
  } catch { /* ignore quota errors */ }

  // 2. Debounce API save (500ms)
  if (_tokenSaveTimer) clearTimeout(_tokenSaveTimer)
  _tokenSaveTimer = setTimeout(() => {
    fetch(`/api/sites/${siteId}/design-tokens`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tokens }),
    }).catch(() => { /* ignore network errors */ })
  }, 500)
}
// ============================================================
// Store
// ============================================================

export const useEditorStore = create<EditorStore>()(
  immer((set, get) => ({
    // ---- Initial State ----
    pageId: null,
    siteId: null,
    pageName: "",
    languageCode: "fr",
    nodes: {},
    rootNodeIds: [],
    selectedNodeId: null,
    selectedNodeIds: [],
    hoveredNodeId: null,
    editingNodeId: null,
    devicePreview: "desktop",
    leftPanelOpen: true,
    leftPanelTab: "elements",
    rightPanelOpen: true,
    saveStatus: "saved",
    lastSavedAt: null,
    breakpoints: DEFAULT_BREAKPOINTS,
    activeBreakpointId: "desktop",
    zoom: 1,
    history: [],
    historyIndex: -1,
    isDragging: false,
    clipboardStyles: null,
    clipboardNodes: null,
    showGrid: false,
    drawMode: false,
    drawElementType: null,
    globalStyles: null,
    savedComponents: [],
    designTokens: [],
    layerStyles: [],
    previewingVariantId: null,
    previewingComponentId: null,
    _stashedVariantStyles: null,
    editingSection: "page" as EditingSection,
    headerDocument: null,
    footerDocument: null,
    _stashedPageNodes: null,
    _stashedPageRootIds: null,

    // ---- Initialization ----
    initPage: (pageId, siteId, pageName, document, globalStyles, languageCode) => {
      set((state) => {
        state.pageId = pageId
        state.siteId = siteId
        state.pageName = pageName
        state.languageCode = languageCode || "en"
        state.nodes = document.nodes
        state.rootNodeIds = document.rootNodeIds
        state.selectedNodeId = null
        state.selectedNodeIds = []
        state.hoveredNodeId = null
        state.editingNodeId = null
        state.saveStatus = "saved"
        state.history = [
          {
            nodes: JSON.parse(JSON.stringify(document.nodes)),
            rootNodeIds: [...document.rootNodeIds],
            selectedNodeId: null,
          },
        ]
        state.historyIndex = 0
        // Reset header/footer editing state
        state.editingSection = "page"
        state._stashedPageNodes = null
        state._stashedPageRootIds = null
        // Set globalStyles synchronously if provided from server
        if (globalStyles) {
          state.globalStyles = globalStyles
        }
      })
      // Load saved components, design tokens, and layer styles from localStorage
      get().loadSavedComponents()
      get().loadDesignTokens()
      get().loadLayerStyles()
      // Load header/footer documents from API
      get().loadHeaderFooter()

      // Fallback: fetch global styles async if not provided server-side
      if (!globalStyles && siteId) {
        fetch(`/api/sites/${siteId}`)
          .then((res) => res.ok ? res.json() : null)
          .then((data) => {
            if (data?.globalStyles) {
              const gs = typeof data.globalStyles === "string"
                ? JSON.parse(data.globalStyles)
                : data.globalStyles
              set((state) => { state.globalStyles = gs })
            }
          })
          .catch((err) => { console.error("[editor-store] Failed to fetch globalStyles:", err) })
      }
    },

    // ---- Global Styles ----
    setGlobalStyles: (gs) => {
      set((state) => {
        state.globalStyles = gs
      })
    },

    // ---- Copy / Paste Styles ----
    copyStyles: () => {
      const { selectedNodeId, nodes } = get()
      if (!selectedNodeId) return
      const node = nodes[selectedNodeId]
      if (!node) return
      set((state) => {
        state.clipboardStyles = { ...node.styles }
      })
    },

    pasteStyles: () => {
      const { selectedNodeId, clipboardStyles } = get()
      if (!selectedNodeId || !clipboardStyles) return
      get().pushHistory()
      set((state) => {
        const node = state.nodes[selectedNodeId]
        if (node) {
          node.styles = { ...node.styles, ...clipboardStyles }
          state.saveStatus = "unsaved"
        }
      })
    },

    // ---- Section Clipboard (copy/paste sections between pages) ----
    copySection: (nodeId) => {
      const nodes = get().nodes
      const node = nodes[nodeId]
      if (!node) return

      // Deep clone the subtree
      function collectSubtree(id: string): Record<string, EditorNode> {
        const n = nodes[id]
        if (!n) return {}
        const result: Record<string, EditorNode> = { [id]: JSON.parse(JSON.stringify(n)) }
        for (const childId of n.children) {
          Object.assign(result, collectSubtree(childId))
        }
        return result
      }

      const subtreeNodes = collectSubtree(nodeId)
      const clipboardData = {
        nodes: subtreeNodes,
        rootIds: [nodeId],
      }
      set((state) => {
        state.clipboardNodes = clipboardData
      })
      // Persist to localStorage for cross-page copy-paste
      try {
        localStorage.setItem("ns-clipboard", JSON.stringify(clipboardData))
      } catch { /* ignore quota errors */ }
    },

    pasteSection: () => {
      let { clipboardNodes } = get()
      // Fall back to localStorage for cross-page paste
      if (!clipboardNodes) {
        try {
          const stored = localStorage.getItem("ns-clipboard")
          if (stored) clipboardNodes = JSON.parse(stored)
        } catch { /* ignore parse errors */ }
      }
      if (!clipboardNodes) return

      get().pushHistory()

      // Remap all IDs to avoid collisions
      const idMap = new Map<string, string>()
      for (const id of Object.keys(clipboardNodes.nodes)) {
        idMap.set(id, generateId())
      }

      const newNodes: Record<string, EditorNode> = {}
      for (const [oldId, node] of Object.entries(clipboardNodes.nodes)) {
        const newId = idMap.get(oldId)!
        const cloned: EditorNode = {
          ...JSON.parse(JSON.stringify(node)),
          id: newId,
          parentId: node.parentId ? (idMap.get(node.parentId) || null) : null,
          children: node.children.map((c) => idMap.get(c) || c),
        }
        newNodes[newId] = cloned
      }

      const newRootIds = clipboardNodes.rootIds.map((id) => idMap.get(id)!)

      set((state) => {
        // Add all cloned nodes
        for (const [id, node] of Object.entries(newNodes)) {
          state.nodes[id] = node
        }
        // Add roots to rootNodeIds
        state.rootNodeIds.push(...newRootIds)
        state.selectedNodeId = newRootIds[0] || null
        state.saveStatus = "unsaved"
      })
    },

    // ---- Grid Overlay ----
    toggleGrid: () => {
      set((state) => {
        state.showGrid = !state.showGrid
      })
    },

    // ---- Draw Mode ----
    setDrawMode: (enabled, elementType) => {
      set((state) => {
        state.drawMode = enabled
        state.drawElementType = enabled ? (elementType || "flex") : null
      })
    },

    // ---- Apply Template ----
    applyTemplate: (document) => {
      get().pushHistory()
      set((state) => {
        state.nodes = document.nodes
        state.rootNodeIds = document.rootNodeIds
        state.selectedNodeId = null
        state.saveStatus = "unsaved"
      })
    },

    mergeNodes: (newNodes, newRootIds) => {
      get().pushHistory()
      set((state) => {
        Object.assign(state.nodes, newNodes)
        state.rootNodeIds.push(...newRootIds)
        state.saveStatus = "unsaved"
      })
    },

    // ---- Node CRUD ----
    addNode: (type, parentId, index) => {
      const meta = ELEMENT_REGISTRY[type]
      if (!meta) return ""

      get().pushHistory()

      const id = generateId()
      const newNode = createNode(type, {
        id,
        parentId,
        props: { ...meta.defaultProps },
        styles: { ...meta.defaultStyles },
      })

      set((state) => {
        // Add node to flat map
        state.nodes[id] = newNode

        if (parentId === null) {
          // Root-level node
          const idx = index !== undefined
            ? Math.min(index, state.rootNodeIds.length)
            : state.rootNodeIds.length
          state.rootNodeIds.splice(idx, 0, id)
        } else {
          // Child of existing node
          const parent = state.nodes[parentId]
          if (parent) {
            const idx = index !== undefined
              ? Math.min(index, parent.children.length)
              : parent.children.length
            parent.children.splice(idx, 0, id)
          }
        }

        state.selectedNodeId = id
        state.saveStatus = "unsaved"
      })

      return id
    },

    removeNode: (nodeId) => {
      const node = get().nodes[nodeId]
      if (!node) return

      get().pushHistory()

      // Collect all descendant IDs recursively
      function collectDescendants(id: string, nodes: Record<string, EditorNode>): string[] {
        const n = nodes[id]
        if (!n) return [id]
        return [id, ...n.children.flatMap((childId) => collectDescendants(childId, nodes))]
      }

      set((state) => {
        const allIds = collectDescendants(nodeId, state.nodes)

        // Remove from parent's children or rootNodeIds
        if (node.parentId === null) {
          state.rootNodeIds = state.rootNodeIds.filter((id) => id !== nodeId)
        } else {
          const parent = state.nodes[node.parentId]
          if (parent) {
            parent.children = parent.children.filter((id) => id !== nodeId)
          }
        }

        // Delete all nodes
        for (const id of allIds) {
          delete state.nodes[id]
        }

        // Clear selection if deleted
        if (allIds.includes(state.selectedNodeId || "")) {
          state.selectedNodeId = null
        }
        if (allIds.includes(state.editingNodeId || "")) {
          state.editingNodeId = null
        }

        state.saveStatus = "unsaved"
      })
    },

    duplicateNode: (nodeId) => {
      const nodes = get().nodes
      const node = nodes[nodeId]
      if (!node) return null

      get().pushHistory()

      // Deep clone with new IDs
      function cloneTree(id: string, newParentId: string | null): string {
        const original = nodes[id]
        if (!original) return ""
        const newId = generateId()
        const cloned: EditorNode = {
          ...JSON.parse(JSON.stringify(original)),
          id: newId,
          parentId: newParentId,
          children: [],
        }
        // Recursively clone children
        cloned.children = original.children.map((childId) =>
          cloneTree(childId, newId)
        )
        // Will be added to state in the set() call
        clonedNodes.set(newId, cloned)
        return newId
      }

      const clonedNodes = new Map<string, EditorNode>()
      const newRootId = cloneTree(nodeId, node.parentId)

      set((state) => {
        // Add all cloned nodes
        for (const [id, cloned] of clonedNodes) {
          state.nodes[id] = cloned
        }

        // Insert after the original in the parent's children
        if (node.parentId === null) {
          const idx = state.rootNodeIds.indexOf(nodeId)
          state.rootNodeIds.splice(idx + 1, 0, newRootId)
        } else {
          const parent = state.nodes[node.parentId]
          if (parent) {
            const idx = parent.children.indexOf(nodeId)
            parent.children.splice(idx + 1, 0, newRootId)
          }
        }

        state.selectedNodeId = newRootId
        state.saveStatus = "unsaved"
      })

      return newRootId
    },

    moveNode: (nodeId, newParentId, index) => {
      const node = get().nodes[nodeId]
      if (!node) return

      // Prevent moving into self or descendants
      function isDescendant(ancestorId: string, nodeIdToCheck: string): boolean {
        const n = get().nodes[nodeIdToCheck]
        if (!n) return false
        if (n.parentId === ancestorId) return true
        if (n.parentId === null) return false
        return isDescendant(ancestorId, n.parentId)
      }
      if (newParentId && (newParentId === nodeId || isDescendant(nodeId, newParentId))) return

      get().pushHistory()

      set((state) => {
        // Remove from current position
        if (node.parentId === null) {
          state.rootNodeIds = state.rootNodeIds.filter((id) => id !== nodeId)
        } else {
          const oldParent = state.nodes[node.parentId]
          if (oldParent) {
            oldParent.children = oldParent.children.filter((id) => id !== nodeId)
          }
        }

        // Update parentId
        state.nodes[nodeId].parentId = newParentId

        // Add to new position
        if (newParentId === null) {
          const idx = index !== undefined
            ? Math.min(index, state.rootNodeIds.length)
            : state.rootNodeIds.length
          state.rootNodeIds.splice(idx, 0, nodeId)
        } else {
          const newParent = state.nodes[newParentId]
          if (newParent) {
            const idx = index !== undefined
              ? Math.min(index, newParent.children.length)
              : newParent.children.length
            newParent.children.splice(idx, 0, nodeId)
          }
        }

        state.saveStatus = "unsaved"
      })
    },

    reorderNode: (nodeId, newIndex) => {
      const node = get().nodes[nodeId]
      if (!node) return

      get().pushHistory()

      set((state) => {
        if (node.parentId === null) {
          const oldIndex = state.rootNodeIds.indexOf(nodeId)
          if (oldIndex === -1) return
          state.rootNodeIds.splice(oldIndex, 1)
          state.rootNodeIds.splice(Math.min(newIndex, state.rootNodeIds.length), 0, nodeId)
        } else {
          const parent = state.nodes[node.parentId]
          if (!parent) return
          const oldIndex = parent.children.indexOf(nodeId)
          if (oldIndex === -1) return
          parent.children.splice(oldIndex, 1)
          parent.children.splice(Math.min(newIndex, parent.children.length), 0, nodeId)
        }

        state.saveStatus = "unsaved"
      })
    },

    // ---- Node Editing ----
    updateNodeProps: (nodeId, props) => {
      set((state) => {
        const node = state.nodes[nodeId]
        if (node) {
          node.props = { ...node.props, ...props }
          state.saveStatus = "unsaved"
        }
      })
    },

    updateNodeStyles: (nodeId, styles) => {
      set((state) => {
        const node = state.nodes[nodeId]
        if (node) {
          node.styles = { ...node.styles, ...styles }
          state.saveStatus = "unsaved"
        }
      })
    },

    updateNodeResponsiveStyles: (nodeId, breakpoint, styles) => {
      set((state) => {
        const node = state.nodes[nodeId]
        if (node) {
          if (!node.responsiveStyles) node.responsiveStyles = {}
          node.responsiveStyles[breakpoint] = {
            ...node.responsiveStyles[breakpoint],
            ...styles,
          }
          state.saveStatus = "unsaved"
        }
      })
    },

    setNodeHidden: (nodeId, hidden) => {
      get().pushHistory()
      set((state) => {
        const node = state.nodes[nodeId]
        if (node) {
          node.hidden = hidden
          state.saveStatus = "unsaved"
        }
      })
    },

    setNodeLocked: (nodeId, locked) => {
      set((state) => {
        const node = state.nodes[nodeId]
        if (node) {
          node.locked = locked
        }
      })
    },

    setNodeLabel: (nodeId, label) => {
      set((state) => {
        const node = state.nodes[nodeId]
        if (node) {
          node.label = label
        }
      })
    },

    // ---- Wrap / Unwrap ----
    wrapInContainer: (nodeIds, containerType = "container") => {
      if (nodeIds.length === 0) return null

      const firstNode = get().nodes[nodeIds[0]]
      if (!firstNode) return null

      get().pushHistory()

      const containerId = generateId()
      const container = createNode(containerType, {
        id: containerId,
        parentId: firstNode.parentId,
        children: [...nodeIds],
        props: { ...ELEMENT_REGISTRY[containerType].defaultProps },
        styles: { ...ELEMENT_REGISTRY[containerType].defaultStyles },
      })

      set((state) => {
        state.nodes[containerId] = container

        // Replace nodes in parent's children with the container
        const parentChildren = firstNode.parentId === null
          ? state.rootNodeIds
          : state.nodes[firstNode.parentId]?.children || []

        const firstIdx = parentChildren.indexOf(nodeIds[0])

        // Remove all selected nodes from parent
        for (const id of nodeIds) {
          const idx = parentChildren.indexOf(id)
          if (idx !== -1) parentChildren.splice(idx, 1)
        }

        // Insert container at first position
        parentChildren.splice(firstIdx, 0, containerId)

        // Update parentId of wrapped nodes
        for (const id of nodeIds) {
          if (state.nodes[id]) {
            state.nodes[id].parentId = containerId
          }
        }

        state.selectedNodeId = containerId
        state.saveStatus = "unsaved"
      })

      return containerId
    },

    unwrapNode: (nodeId) => {
      const node = get().nodes[nodeId]
      if (!node || node.children.length === 0) return

      get().pushHistory()

      set((state) => {
        const children = [...node.children]
        const parentChildren = node.parentId === null
          ? state.rootNodeIds
          : state.nodes[node.parentId]?.children || []

        const idx = parentChildren.indexOf(nodeId)

        // Remove the container from parent
        parentChildren.splice(idx, 1)

        // Insert children in its place
        parentChildren.splice(idx, 0, ...children)

        // Update children's parentId
        for (const childId of children) {
          if (state.nodes[childId]) {
            state.nodes[childId].parentId = node.parentId
          }
        }

        // Delete the container node
        delete state.nodes[nodeId]

        if (state.selectedNodeId === nodeId) {
          state.selectedNodeId = children[0] || null
        }

        state.saveStatus = "unsaved"
      })
    },

    // ---- Selection ----
    selectNode: (nodeId) => {
      set((state) => {
        state.selectedNodeId = nodeId
        state.selectedNodeIds = nodeId ? [nodeId] : []
        // Clear inline editing when selecting different node
        if (state.editingNodeId && state.editingNodeId !== nodeId) {
          state.editingNodeId = null
        }
      })
    },

    toggleSelectNode: (nodeId) => {
      set((state) => {
        const idx = state.selectedNodeIds.indexOf(nodeId)
        if (idx >= 0) {
          // Deselect
          state.selectedNodeIds.splice(idx, 1)
          // Update primary selection
          state.selectedNodeId = state.selectedNodeIds.length > 0
            ? state.selectedNodeIds[state.selectedNodeIds.length - 1]
            : null
        } else {
          // Add to selection
          state.selectedNodeIds.push(nodeId)
          state.selectedNodeId = nodeId
        }
        // Clear inline editing
        if (state.editingNodeId) {
          state.editingNodeId = null
        }
      })
    },

    clearMultiSelect: () => {
      set((state) => {
        state.selectedNodeIds = state.selectedNodeId ? [state.selectedNodeId] : []
      })
    },

    setHoveredNode: (nodeId) => {
      set((state) => {
        state.hoveredNodeId = nodeId
      })
    },

    // ---- Inline Editing ----
    setEditingNode: (nodeId) => {
      set((state) => {
        state.editingNodeId = nodeId
      })
    },

    // ---- UI ----
    setDevicePreview: (device) => {
      set((state) => {
        state.devicePreview = device
      })
    },

    // ---- Breakpoints & Zoom ----
    setActiveBreakpoint: (id) => {
      set((state) => {
        state.activeBreakpointId = id
        // Also sync devicePreview for backward compat
        const bp = state.breakpoints.find((b) => b.id === id)
        if (bp?.isBase) {
          state.devicePreview = "desktop"
        } else if (bp) {
          state.devicePreview = bp.width <= 480 ? "mobile" : "tablet"
        }
      })
    },

    addBreakpoint: (breakpoint) => {
      set((state) => {
        state.breakpoints.push(breakpoint)
        // Sort by width descending (base first)
        state.breakpoints.sort((a, b) => b.width - a.width)
      })
    },

    removeBreakpoint: (id) => {
      set((state) => {
        state.breakpoints = state.breakpoints.filter((b) => b.id !== id)
        if (state.activeBreakpointId === id) {
          state.activeBreakpointId = "desktop"
        }
      })
    },

    updateBreakpoint: (id, updates) => {
      set((state) => {
        const bp = state.breakpoints.find((b) => b.id === id)
        if (bp) {
          Object.assign(bp, updates)
          // Re-sort
          state.breakpoints.sort((a, b) => b.width - a.width)
        }
      })
    },

    setZoom: (zoom) => {
      set((state) => {
        state.zoom = Math.max(0.25, Math.min(2, zoom))
      })
    },

    toggleLeftPanel: () => {
      set((state) => {
        state.leftPanelOpen = !state.leftPanelOpen
      })
    },

    setLeftPanelTab: (tab) => {
      set((state) => {
        state.leftPanelTab = tab
      })
    },

    toggleRightPanel: () => {
      set((state) => {
        state.rightPanelOpen = !state.rightPanelOpen
      })
    },

    // ---- Save ----
    setSaveStatus: (status) => {
      set((state) => {
        state.saveStatus = status
      })
    },

    setLastSavedAt: (date) => {
      set((state) => {
        state.lastSavedAt = date
      })
    },

    // ---- Undo/Redo ----
    pushHistory: () => {
      set((state) => {
        state.history = state.history.slice(0, state.historyIndex + 1)
        state.history.push({
          nodes: JSON.parse(JSON.stringify(state.nodes)),
          rootNodeIds: [...state.rootNodeIds],
          selectedNodeId: state.selectedNodeId,
        })
        if (state.history.length > MAX_HISTORY) {
          state.history = state.history.slice(-MAX_HISTORY)
        }
        state.historyIndex = state.history.length - 1
      })
    },

    undo: () => {
      const { historyIndex, history } = get()
      if (historyIndex <= 0) return
      const newIndex = historyIndex - 1
      const entry = history[newIndex]
      set((state) => {
        state.nodes = JSON.parse(JSON.stringify(entry.nodes))
        state.rootNodeIds = [...entry.rootNodeIds]
        state.selectedNodeId = entry.selectedNodeId
        state.historyIndex = newIndex
        state.saveStatus = "unsaved"
      })
    },

    redo: () => {
      const { historyIndex, history } = get()
      if (historyIndex >= history.length - 1) return
      const newIndex = historyIndex + 1
      const entry = history[newIndex]
      set((state) => {
        state.nodes = JSON.parse(JSON.stringify(entry.nodes))
        state.rootNodeIds = [...entry.rootNodeIds]
        state.selectedNodeId = entry.selectedNodeId
        state.historyIndex = newIndex
        state.saveStatus = "unsaved"
      })
    },

    canUndo: () => get().historyIndex > 0,
    canRedo: () => get().historyIndex < get().history.length - 1,

    // ---- Drag ----
    setDragging: (isDragging) => {
      set((state) => {
        state.isDragging = isDragging
      })
    },

    // ---- Helpers ----
    getNode: (nodeId) => get().nodes[nodeId],

    getSelectedNode: () => {
      const { nodes, selectedNodeId } = get()
      return selectedNodeId ? nodes[selectedNodeId] : undefined
    },

    getChildren: (nodeId) => {
      const { nodes } = get()
      const node = nodes[nodeId]
      if (!node) return []
      return node.children.map((id) => nodes[id]).filter(Boolean) as EditorNode[]
    },

    getParent: (nodeId) => {
      const { nodes } = get()
      const node = nodes[nodeId]
      if (!node || !node.parentId) return undefined
      return nodes[node.parentId]
    },

    getAncestors: (nodeId) => {
      const { nodes } = get()
      const ancestors: EditorNode[] = []
      let current = nodes[nodeId]
      while (current?.parentId) {
        const parent = nodes[current.parentId]
        if (parent) {
          ancestors.unshift(parent) // prepend so root is first
          current = parent
        } else {
          break
        }
      }
      return ancestors
    },

    getPageDocument: () => {
      const { nodes, rootNodeIds, breakpoints } = get()
      // Include non-base breakpoints in the document for public rendering
      const nonBaseBreakpoints = breakpoints
        .filter((bp) => !bp.isBase)
        .map((bp) => ({ id: bp.id, width: bp.width }))
      return {
        version: 2 as const,
        rootNodeIds: [...rootNodeIds],
        nodes: JSON.parse(JSON.stringify(nodes)),
        ...(nonBaseBreakpoints.length > 0 ? { breakpoints: nonBaseBreakpoints } : {}),
      }
    },

    // ---- Design Tokens ----
    addDesignToken: (token) => {
      const id = generateId()
      const newToken: DesignToken = { ...token, id }
      set((state) => {
        state.designTokens.push(newToken)
      })
      // Persist to localStorage + API
      const siteId = get().siteId
      if (siteId) {
        persistTokens(siteId, get().designTokens)
      }
    },

    updateDesignToken: (id, updates) => {
      set((state) => {
        const idx = state.designTokens.findIndex((t) => t.id === id)
        if (idx !== -1) {
          Object.assign(state.designTokens[idx], updates)
        }
      })
      // Persist to localStorage + API
      const siteId = get().siteId
      if (siteId) {
        persistTokens(siteId, get().designTokens)
      }
    },

    removeDesignToken: (id) => {
      set((state) => {
        state.designTokens = state.designTokens.filter((t) => t.id !== id)
      })
      // Persist to localStorage + API
      const siteId = get().siteId
      if (siteId) {
        persistTokens(siteId, get().designTokens)
      }
    },

    loadDesignTokens: () => {
      const siteId = get().siteId
      if (!siteId) return

      // Helper: load from localStorage or generate defaults
      function loadFromLocalStorageOrDefaults(sid: string) {
        try {
          const key = `ns-tokens-${sid}`
          const stored = localStorage.getItem(key)
          if (stored) {
            const tokens = JSON.parse(stored) as DesignToken[]
            set((state) => {
              state.designTokens = tokens
            })
          } else {
            generateAndSetDefaults(sid)
          }
        } catch {
          console.warn("[editor-store] Failed to load design tokens from localStorage")
        }
      }

      // Helper: generate default tokens using global styles
      function generateAndSetDefaults(sid: string) {
        const gs = get().globalStyles
        const defaultTokens: DesignToken[] = DEFAULT_DESIGN_TOKENS.map((t) => {
          const token: DesignToken = { ...t, id: generateId() }
          // Override default color tokens with global styles colors
          if (t.category === "color" && gs?.colors) {
            if (t.name === "Primary" && gs.colors.primary) token.value = gs.colors.primary
            if (t.name === "Secondary" && gs.colors.secondary) token.value = gs.colors.secondary
            if (t.name === "Accent" && gs.colors.accent) token.value = gs.colors.accent
            if (t.name === "Background" && gs.colors.background) token.value = gs.colors.background
            if (t.name === "Foreground" && gs.colors.foreground) token.value = gs.colors.foreground
            if (t.name === "Muted" && gs.colors.muted) token.value = gs.colors.muted
            if (t.name === "Success" && gs.colors.success) token.value = gs.colors.success
            if (t.name === "Warning" && gs.colors.warning) token.value = gs.colors.warning
            if (t.name === "Danger" && gs.colors.danger) token.value = gs.colors.danger
          }
          // Override typography tokens with global styles fonts
          if (t.category === "typography" && gs?.fonts?.heading && t.name.startsWith("Heading")) {
            token.fontFamily = gs.fonts.heading
          }
          if (t.category === "typography" && gs?.fonts?.body && (t.name === "Body" || t.name === "Caption" || t.name === "Small")) {
            token.fontFamily = gs.fonts.body
          }
          return token
        })
        set((state) => {
          state.designTokens = defaultTokens
        })
        // Persist the defaults
        persistTokens(sid, defaultTokens)
      }

      // Try API first, then fall back to localStorage
      fetch(`/api/sites/${siteId}/design-tokens`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.tokens && Array.isArray(data.tokens) && data.tokens.length > 0) {
            set((state) => {
              state.designTokens = data.tokens
            })
            // Update localStorage cache
            try {
              localStorage.setItem(`ns-tokens-${siteId}`, JSON.stringify(data.tokens))
            } catch { /* ignore */ }
            return
          }
          // API returned no tokens — check localStorage or generate defaults
          loadFromLocalStorageOrDefaults(siteId)
        })
        .catch(() => {
          // API failed — fall back to localStorage
          loadFromLocalStorageOrDefaults(siteId)
        })
    },

    // ---- Layer Styles ----
    addLayerStyle: (name, category, styles) => {
      const id = generateId()
      const now = new Date().toISOString()
      const newStyle: LayerStyle = {
        id,
        name,
        category,
        styles: JSON.parse(JSON.stringify(styles)),
        createdAt: now,
        updatedAt: now,
      }

      set((state) => {
        state.layerStyles.push(newStyle)
      })

      // Persist to localStorage
      try {
        localStorage.setItem("kitab-layer-styles", JSON.stringify(get().layerStyles))
      } catch { /* ignore quota errors */ }

      return id
    },

    applyLayerStyle: (nodeId, styleId) => {
      const style = get().layerStyles.find((s) => s.id === styleId)
      if (!style) return

      get().pushHistory()

      set((state) => {
        const node = state.nodes[nodeId]
        if (node) {
          node.styles = { ...node.styles, ...style.styles }
          node.layerStyleId = styleId
          state.saveStatus = "unsaved"
        }
      })
    },

    updateLayerStyle: (styleId, styles) => {
      set((state) => {
        const idx = state.layerStyles.findIndex((s) => s.id === styleId)
        if (idx !== -1) {
          state.layerStyles[idx].styles = JSON.parse(JSON.stringify(styles))
          state.layerStyles[idx].updatedAt = new Date().toISOString()
        }
      })

      // Persist to localStorage
      try {
        localStorage.setItem("kitab-layer-styles", JSON.stringify(get().layerStyles))
      } catch { /* ignore quota errors */ }
    },

    deleteLayerStyle: (styleId) => {
      set((state) => {
        state.layerStyles = state.layerStyles.filter((s) => s.id !== styleId)
      })

      // Persist to localStorage
      try {
        localStorage.setItem("kitab-layer-styles", JSON.stringify(get().layerStyles))
      } catch { /* ignore quota errors */ }
    },

    detachLayerStyle: (nodeId) => {
      set((state) => {
        const node = state.nodes[nodeId]
        if (node) {
          delete node.layerStyleId
          state.saveStatus = "unsaved"
        }
      })
    },

    loadLayerStyles: () => {
      try {
        const stored = localStorage.getItem("kitab-layer-styles")
        if (stored) {
          const styles = JSON.parse(stored) as LayerStyle[]
          set((state) => {
            state.layerStyles = styles
          })
        }
      } catch {
        console.warn("[editor-store] Failed to load layer styles from localStorage")
      }
    },

    // ---- Component Instances ----
    saveAsComponent: (nodeId, name, category) => {
      const nodes = get().nodes
      const node = nodes[nodeId]
      if (!node) return null

      // Deep-clone the subtree
      function collectSubtree(id: string): Record<string, EditorNode> {
        const n = nodes[id]
        if (!n) return {}
        const result: Record<string, EditorNode> = { [id]: JSON.parse(JSON.stringify(n)) }
        for (const childId of n.children) {
          Object.assign(result, collectSubtree(childId))
        }
        return result
      }

      const subtreeNodes = collectSubtree(nodeId)

      // Normalize parentId of root to null in the component definition
      if (subtreeNodes[nodeId]) {
        subtreeNodes[nodeId].parentId = null
      }

      const componentId = generateId()
      const now = new Date().toISOString()
      const definition: ComponentDefinition = {
        id: componentId,
        name,
        category: category || "custom",
        nodes: subtreeNodes,
        rootId: nodeId,
        createdAt: now,
        updatedAt: now,
      }

      set((state) => {
        state.savedComponents.push(definition)
      })

      // Persist to localStorage
      const siteId = get().siteId
      if (siteId) {
        try {
          const key = `ns-components-${siteId}`
          const components = get().savedComponents
          localStorage.setItem(key, JSON.stringify(components))
        } catch { /* ignore quota errors */ }
      }

      return componentId
    },

    insertComponentInstance: (componentId, parentId, index) => {
      const component = get().savedComponents.find((c) => c.id === componentId)
      if (!component) return null

      get().pushHistory()

      // Remap all IDs to avoid collisions
      const idMap = new Map<string, string>()
      for (const id of Object.keys(component.nodes)) {
        idMap.set(id, generateId())
      }

      const newNodes: Record<string, EditorNode> = {}
      for (const [oldId, node] of Object.entries(component.nodes)) {
        const newId = idMap.get(oldId)!
        const cloned: EditorNode = {
          ...JSON.parse(JSON.stringify(node)),
          id: newId,
          parentId: node.parentId ? (idMap.get(node.parentId) || null) : null,
          children: node.children.map((c) => idMap.get(c) || c),
        }
        newNodes[newId] = cloned
      }

      const newRootId = idMap.get(component.rootId)!
      // Set componentId on the root instance node
      newNodes[newRootId].componentId = componentId
      // Set parentId for the root node
      newNodes[newRootId].parentId = parentId

      set((state) => {
        // Add all cloned nodes to the flat map
        for (const [id, node] of Object.entries(newNodes)) {
          state.nodes[id] = node
        }

        // Insert root into parent's children or rootNodeIds
        if (parentId === null) {
          const idx = index !== undefined
            ? Math.min(index, state.rootNodeIds.length)
            : state.rootNodeIds.length
          state.rootNodeIds.splice(idx, 0, newRootId)
        } else {
          const parent = state.nodes[parentId]
          if (parent) {
            const idx = index !== undefined
              ? Math.min(index, parent.children.length)
              : parent.children.length
            parent.children.splice(idx, 0, newRootId)
          }
        }

        state.selectedNodeId = newRootId
        state.saveStatus = "unsaved"
      })

      return newRootId
    },

    detachComponentInstance: (nodeId) => {
      const node = get().nodes[nodeId]
      if (!node || !node.componentId) return

      get().pushHistory()

      set((state) => {
        const n = state.nodes[nodeId]
        if (n) {
          delete n.componentId
          delete n.componentOverrides
          state.saveStatus = "unsaved"
        }
      })
    },

    updateComponentMaster: (componentId) => {
      const { nodes, savedComponents, siteId } = get()

      // Find an instance of this component in the current node tree
      const instanceNode = Object.values(nodes).find((n) => n.componentId === componentId)
      if (!instanceNode) return

      // Deep-clone the instance subtree
      function collectSubtree(id: string): Record<string, EditorNode> {
        const n = nodes[id]
        if (!n) return {}
        const result: Record<string, EditorNode> = { [id]: JSON.parse(JSON.stringify(n)) }
        for (const childId of n.children) {
          Object.assign(result, collectSubtree(childId))
        }
        return result
      }

      const subtreeNodes = collectSubtree(instanceNode.id)

      // Normalize: remove componentId/overrides from the master copy, set root parentId to null
      if (subtreeNodes[instanceNode.id]) {
        subtreeNodes[instanceNode.id].parentId = null
        delete subtreeNodes[instanceNode.id].componentId
        delete subtreeNodes[instanceNode.id].componentOverrides
      }

      set((state) => {
        const compIdx = state.savedComponents.findIndex((c) => c.id === componentId)
        if (compIdx === -1) return
        state.savedComponents[compIdx].nodes = subtreeNodes
        state.savedComponents[compIdx].rootId = instanceNode.id
        state.savedComponents[compIdx].updatedAt = new Date().toISOString()
      })

      // Persist
      if (siteId) {
        try {
          const key = `ns-components-${siteId}`
          localStorage.setItem(key, JSON.stringify(get().savedComponents))
        } catch { /* ignore quota errors */ }
      }
    },

    deleteComponent: (componentId) => {
      set((state) => {
        state.savedComponents = state.savedComponents.filter((c) => c.id !== componentId)
      })

      // Persist
      const siteId = get().siteId
      if (siteId) {
        try {
          const key = `ns-components-${siteId}`
          localStorage.setItem(key, JSON.stringify(get().savedComponents))
        } catch { /* ignore quota errors */ }
      }
    },

    loadSavedComponents: () => {
      const siteId = get().siteId
      if (!siteId) return

      try {
        const key = `ns-components-${siteId}`
        const stored = localStorage.getItem(key)
        if (stored) {
          const components = JSON.parse(stored) as ComponentDefinition[]
          set((state) => {
            state.savedComponents = components
          })
        }
      } catch {
        // Ignore parse errors
        console.warn("[editor-store] Failed to load saved components from localStorage")
      }
    },

    // ---- Responsive helpers ----
    clearResponsiveOverride: (nodeId: string, breakpointId: string, key: string) => {
      set((state) => {
        const node = state.nodes[nodeId]
        if (!node?.responsiveStyles?.[breakpointId]) return
        delete node.responsiveStyles[breakpointId][key]
        // Clean up empty breakpoint entry
        if (Object.keys(node.responsiveStyles[breakpointId]).length === 0) {
          delete node.responsiveStyles[breakpointId]
        }
        if (Object.keys(node.responsiveStyles).length === 0) {
          delete node.responsiveStyles
        }
        state.saveStatus = "unsaved"
      })
    },

    clearAllResponsiveOverrides: (nodeId: string, breakpointId: string) => {
      set((state) => {
        const node = state.nodes[nodeId]
        if (!node?.responsiveStyles?.[breakpointId]) return
        delete node.responsiveStyles[breakpointId]
        if (Object.keys(node.responsiveStyles).length === 0) {
          delete node.responsiveStyles
        }
        state.saveStatus = "unsaved"
      })
    },

    // ---- Component Variants ----
    addComponentVariant: (componentId, name) => {
      const comp = get().savedComponents.find((c) => c.id === componentId)
      if (!comp) return null

      const variantId = generateId()

      // Find the instance node in the current tree to capture current styles as overrides
      const { nodes } = get()
      const instanceNode = Object.values(nodes).find((n) => n.componentId === componentId)

      // Build style overrides from the current instance subtree relative to the master
      const styleOverrides: Record<string, Partial<NodeStyles>> = {}
      const propOverrides: Record<string, Record<string, unknown>> = {}

      if (instanceNode) {
        // Collect the instance subtree
        function collectIds(id: string): string[] {
          const n = nodes[id]
          if (!n) return []
          return [id, ...n.children.flatMap((c) => collectIds(c))]
        }
        const instanceIds = collectIds(instanceNode.id)

        // For each node in the instance, compute diff against master
        // We store empty overrides initially — user modifies styles, then captures
        for (const id of instanceIds) {
          styleOverrides[id] = {}
          propOverrides[id] = {}
        }
      }

      const newVariant: ComponentVariant = {
        id: variantId,
        name,
        styleOverrides,
        propOverrides,
        trigger: "none",
        transitionDuration: "300ms",
        transitionEasing: "ease-out",
      }

      set((state) => {
        const compIdx = state.savedComponents.findIndex((c) => c.id === componentId)
        if (compIdx === -1) return
        if (!state.savedComponents[compIdx].variants) {
          state.savedComponents[compIdx].variants = []
        }
        state.savedComponents[compIdx].variants!.push(newVariant)
        state.savedComponents[compIdx].updatedAt = new Date().toISOString()
      })

      // Persist
      const siteId = get().siteId
      if (siteId) {
        try {
          localStorage.setItem(`ns-components-${siteId}`, JSON.stringify(get().savedComponents))
        } catch { /* ignore */ }
      }

      return variantId
    },

    removeComponentVariant: (componentId, variantId) => {
      // If currently previewing this variant, restore first
      const { previewingVariantId, previewingComponentId } = get()
      if (previewingVariantId === variantId && previewingComponentId === componentId) {
        get().previewVariant(componentId, null)
      }

      set((state) => {
        const compIdx = state.savedComponents.findIndex((c) => c.id === componentId)
        if (compIdx === -1) return
        const comp = state.savedComponents[compIdx]
        if (!comp.variants) return
        comp.variants = comp.variants.filter((v) => v.id !== variantId)
        comp.updatedAt = new Date().toISOString()
      })

      // Persist
      const siteId = get().siteId
      if (siteId) {
        try {
          localStorage.setItem(`ns-components-${siteId}`, JSON.stringify(get().savedComponents))
        } catch { /* ignore */ }
      }
    },

    updateComponentVariant: (componentId, variantId, updates) => {
      set((state) => {
        const compIdx = state.savedComponents.findIndex((c) => c.id === componentId)
        if (compIdx === -1) return
        const comp = state.savedComponents[compIdx]
        if (!comp.variants) return
        const varIdx = comp.variants.findIndex((v) => v.id === variantId)
        if (varIdx === -1) return
        Object.assign(comp.variants[varIdx], updates)
        comp.updatedAt = new Date().toISOString()
      })

      // Persist
      const siteId = get().siteId
      if (siteId) {
        try {
          localStorage.setItem(`ns-components-${siteId}`, JSON.stringify(get().savedComponents))
        } catch { /* ignore */ }
      }
    },

    previewVariant: (componentId, variantId) => {
      const { nodes, previewingVariantId, previewingComponentId, _stashedVariantStyles } = get()

      // If already previewing, restore original styles first
      if (previewingVariantId && previewingComponentId && _stashedVariantStyles) {
        set((state) => {
          for (const [nodeId, styles] of Object.entries(state._stashedVariantStyles || {})) {
            if (state.nodes[nodeId]) {
              state.nodes[nodeId].styles = { ...styles }
            }
          }
          state.previewingVariantId = null
          state.previewingComponentId = null
          state._stashedVariantStyles = null
        })
      }

      // If variantId is null, we just wanted to restore — done
      if (!variantId) return

      const comp = get().savedComponents.find((c) => c.id === componentId)
      if (!comp?.variants) return
      const variant = comp.variants.find((v) => v.id === variantId)
      if (!variant) return

      // Find the instance node in the current tree
      const currentNodes = get().nodes
      const instanceNode = Object.values(currentNodes).find((n) => n.componentId === componentId)
      if (!instanceNode) return

      // Stash current styles for all nodes that will be modified
      const stash: Record<string, NodeStyles> = {}
      for (const nodeId of Object.keys(variant.styleOverrides)) {
        if (currentNodes[nodeId]) {
          stash[nodeId] = JSON.parse(JSON.stringify(currentNodes[nodeId].styles))
        }
      }

      // Apply variant style overrides
      set((state) => {
        state._stashedVariantStyles = stash
        state.previewingVariantId = variantId
        state.previewingComponentId = componentId

        for (const [nodeId, overrides] of Object.entries(variant.styleOverrides)) {
          if (state.nodes[nodeId] && Object.keys(overrides).length > 0) {
            state.nodes[nodeId].styles = { ...state.nodes[nodeId].styles, ...overrides }
          }
        }
      })
    },

    setVariantTrigger: (componentId, variantId, trigger) => {
      get().updateComponentVariant(componentId, variantId, { trigger })
    },

    captureVariantOverrides: (componentId, variantId) => {
      const { nodes, savedComponents } = get()

      const comp = savedComponents.find((c) => c.id === componentId)
      if (!comp?.variants) return
      const variant = comp.variants.find((v) => v.id === variantId)
      if (!variant) return

      // Find the instance node
      const instanceNode = Object.values(nodes).find((n) => n.componentId === componentId)
      if (!instanceNode) return

      // Collect instance subtree IDs
      function collectIds(id: string): string[] {
        const n = nodes[id]
        if (!n) return []
        return [id, ...n.children.flatMap((c) => collectIds(c))]
      }
      const instanceIds = collectIds(instanceNode.id)

      // Compute style diffs between current state and master component
      const newStyleOverrides: Record<string, Partial<NodeStyles>> = {}
      const newPropOverrides: Record<string, Record<string, unknown>> = {}

      for (const nodeId of instanceIds) {
        const currentNode = nodes[nodeId]
        const masterNode = comp.nodes[
          // Find matching master node — need to reverse the ID mapping
          // For simplicity, we store overrides keyed by instance node IDs
          nodeId
        ]

        if (currentNode) {
          // Capture current styles as overrides (diff against base)
          const overrides: Partial<NodeStyles> = {}
          const currentStyles = currentNode.styles || {}

          // Store all non-default style values
          for (const [key, value] of Object.entries(currentStyles)) {
            if (value !== undefined && value !== null && value !== "") {
              (overrides as Record<string, unknown>)[key] = value
            }
          }

          newStyleOverrides[nodeId] = overrides
          newPropOverrides[nodeId] = {}
        }
      }

      set((state) => {
        const compIdx = state.savedComponents.findIndex((c) => c.id === componentId)
        if (compIdx === -1) return
        const c = state.savedComponents[compIdx]
        if (!c.variants) return
        const varIdx = c.variants.findIndex((v) => v.id === variantId)
        if (varIdx === -1) return
        c.variants[varIdx].styleOverrides = newStyleOverrides
        c.variants[varIdx].propOverrides = newPropOverrides
        c.updatedAt = new Date().toISOString()
      })

      // Persist
      const siteId = get().siteId
      if (siteId) {
        try {
          localStorage.setItem(`ns-components-${siteId}`, JSON.stringify(get().savedComponents))
        } catch { /* ignore */ }
      }
    },

    // ---- Header/Footer Editing ----
    setEditingSection: (section) => {
      const currentSection = get().editingSection
      if (currentSection === section) return

      set((state) => {
        // 1. Stash the current section's nodes
        if (currentSection === "page") {
          // Stash page nodes
          state._stashedPageNodes = JSON.parse(JSON.stringify(state.nodes))
          state._stashedPageRootIds = [...state.rootNodeIds]
        } else if (currentSection === "header") {
          // Save current canvas back to headerDocument
          state.headerDocument = {
            version: 2,
            rootNodeIds: [...state.rootNodeIds],
            nodes: JSON.parse(JSON.stringify(state.nodes)),
          }
        } else if (currentSection === "footer") {
          // Save current canvas back to footerDocument
          state.footerDocument = {
            version: 2,
            rootNodeIds: [...state.rootNodeIds],
            nodes: JSON.parse(JSON.stringify(state.nodes)),
          }
        }

        // 2. Load the target section's nodes into the canvas
        if (section === "page") {
          // Restore page nodes
          state.nodes = state._stashedPageNodes ? JSON.parse(JSON.stringify(state._stashedPageNodes)) : {}
          state.rootNodeIds = state._stashedPageRootIds ? [...state._stashedPageRootIds] : []
          state._stashedPageNodes = null
          state._stashedPageRootIds = null
        } else if (section === "header") {
          const doc = state.headerDocument
          state.nodes = doc ? JSON.parse(JSON.stringify(doc.nodes)) : {}
          state.rootNodeIds = doc ? [...doc.rootNodeIds] : []
        } else if (section === "footer") {
          const doc = state.footerDocument
          state.nodes = doc ? JSON.parse(JSON.stringify(doc.nodes)) : {}
          state.rootNodeIds = doc ? [...doc.rootNodeIds] : []
        }

        // 3. Reset selection and history for the new section
        state.editingSection = section
        state.selectedNodeId = null
        state.selectedNodeIds = []
        state.hoveredNodeId = null
        state.editingNodeId = null
        state.saveStatus = section === "page" ? state.saveStatus : "saved"
        state.history = [{
          nodes: JSON.parse(JSON.stringify(state.nodes)),
          rootNodeIds: [...state.rootNodeIds],
          selectedNodeId: null,
        }]
        state.historyIndex = 0
      })
    },

    loadHeaderFooter: async () => {
      const siteId = get().siteId
      if (!siteId) return

      try {
        const res = await fetch(`/api/sites/${siteId}/header-footer`)
        if (!res.ok) return
        const data = await res.json()

        set((state) => {
          if (data.headerDocument && data.headerDocument.version === 2) {
            state.headerDocument = data.headerDocument
          }
          if (data.footerDocument && data.footerDocument.version === 2) {
            state.footerDocument = data.footerDocument
          }
        })
      } catch (err) {
        console.error("[editor-store] Failed to load header/footer:", err)
      }
    },

    saveHeaderFooter: async (type) => {
      const siteId = get().siteId
      if (!siteId) return

      const { editingSection, nodes, rootNodeIds, headerDocument, footerDocument } = get()

      // Determine which document to save
      let doc: PageDocument
      if (editingSection === type) {
        // Currently editing this section, build doc from canvas
        doc = {
          version: 2,
          rootNodeIds: [...rootNodeIds],
          nodes: JSON.parse(JSON.stringify(nodes)),
        }
      } else {
        // Not currently editing, use stored document
        const stored = type === "header" ? headerDocument : footerDocument
        if (!stored) return
        doc = stored
      }

      try {
        const res = await fetch(`/api/sites/${siteId}/header-footer?type=${type}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(doc),
        })

        if (!res.ok) {
          console.error(`[editor-store] Failed to save ${type}:`, res.status)
        }
      } catch (err) {
        console.error(`[editor-store] Failed to save ${type}:`, err)
      }
    },

    setHeaderDocument: (doc) => {
      set((state) => {
        state.headerDocument = doc
      })
    },

    setFooterDocument: (doc) => {
      set((state) => {
        state.footerDocument = doc
      })
    },
  }))
)
