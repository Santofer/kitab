"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import { useEditorStore } from "@/stores/editor-store"
import { CollapsibleSection } from "./style-panel/shared"
import { Database, Link2, Unlink, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

// ─── CMS Collections ────────────────────────────────────────────────

interface CmsField {
  key: string
  label: string
  type: "text" | "richtext" | "image" | "date" | "number" | "url" | "boolean" | "select" | "color"
}

interface CmsCollection {
  label: string
  fields: CmsField[]
  isCustom?: boolean
  customId?: string
}

const BUILTIN_CMS_COLLECTIONS: Record<string, CmsCollection> = {
  blog: {
    label: "Blog",
    fields: [
      { key: "title", label: "Title", type: "text" },
      { key: "slug", label: "Slug", type: "text" },
      { key: "excerpt", label: "Excerpt", type: "text" },
      { key: "content", label: "Content", type: "richtext" },
      { key: "featuredImage", label: "Image", type: "image" },
      { key: "publishedAt", label: "Date", type: "date" },
      { key: "category", label: "Categorie", type: "text" },
      { key: "tags", label: "Tags", type: "text" },
      { key: "author", label: "Auteur", type: "text" },
    ],
  },
  portfolio: {
    label: "Portfolio",
    fields: [
      { key: "title", label: "Title", type: "text" },
      { key: "slug", label: "Slug", type: "text" },
      { key: "description", label: "Description", type: "text" },
      { key: "featuredImage", label: "Image", type: "image" },
      { key: "client", label: "Client", type: "text" },
      { key: "category", label: "Categorie", type: "text" },
      { key: "url", label: "URL", type: "text" },
    ],
  },
  services: {
    label: "Services",
    fields: [
      { key: "title", label: "Title", type: "text" },
      { key: "description", label: "Description", type: "text" },
      { key: "iconName", label: "Icone", type: "text" },
      { key: "featuredImage", label: "Image", type: "image" },
      { key: "price", label: "Prix", type: "text" },
    ],
  },
  testimonials: {
    label: "Temoignages",
    fields: [
      { key: "name", label: "Nom", type: "text" },
      { key: "company", label: "Entreprise", type: "text" },
      { key: "content", label: "Temoignage", type: "text" },
      { key: "rating", label: "Note", type: "number" },
      { key: "photo", label: "Photo", type: "image" },
    ],
  },
  faq: {
    label: "FAQ",
    fields: [
      { key: "question", label: "Question", type: "text" },
      { key: "answer", label: "Reponse", type: "richtext" },
    ],
  },
}

// ─── Bindable Props ─────────────────────────────────────────────────

interface BindableProp {
  key: string
  label: string
  accepts: string[]
}

function getBindableProps(type: string): BindableProp[] {
  switch (type) {
    case "heading":
    case "text":
      return [{ key: "text", label: "Texte", accepts: ["text", "richtext"] }]
    case "image":
      return [
        { key: "src", label: "Source", accepts: ["image", "url"] },
        { key: "alt", label: "Alt", accepts: ["text"] },
      ]
    case "button":
      return [
        { key: "text", label: "Texte", accepts: ["text"] },
        { key: "href", label: "Lien", accepts: ["text", "url"] },
      ]
    case "link-block":
      return [{ key: "href", label: "Lien", accepts: ["text", "url"] }]
    default:
      return []
  }
}

// ─── Helpers ────────────────────────────────────────────────────────

/** Parse the JSON variableBinding prop into a record */
function parseBindings(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== "string") return {}
  try {
    const parsed = JSON.parse(raw)
    if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
      return parsed as Record<string, string>
    }
  } catch {
    // Legacy format: bare string like "title" — treat as text binding
    if (typeof raw === "string" && raw.length > 0 && !raw.startsWith("{")) {
      return { text: raw }
    }
  }
  return {}
}

/** Serialize bindings record back to JSON string */
function serializeBindings(bindings: Record<string, string>): string | undefined {
  const entries = Object.entries(bindings).filter(([, v]) => v)
  if (entries.length === 0) return undefined
  return JSON.stringify(Object.fromEntries(entries))
}

/** Parse "collection.field" into parts */
function parseBindingPath(path: string): { collection: string; field: string } | null {
  const dot = path.indexOf(".")
  if (dot === -1) return null
  return { collection: path.slice(0, dot), field: path.slice(dot + 1) }
}

/** Get compatible fields for a bindable prop from all collections */
function getCompatibleFields(
  accepts: string[],
  allCollections: Record<string, CmsCollection>
): { collection: string; collectionLabel: string; field: CmsField }[] {
  const results: { collection: string; collectionLabel: string; field: CmsField }[] = []
  for (const [collectionKey, collection] of Object.entries(allCollections)) {
    for (const field of collection.fields) {
      if (accepts.includes(field.type)) {
        results.push({ collection: collectionKey, collectionLabel: collection.label, field })
      }
    }
  }
  return results
}

// ─── BindingRow Component ───────────────────────────────────────────

interface BindingRowProps {
  propDef: BindableProp
  currentBinding: string | undefined
  allCollections: Record<string, CmsCollection>
  onBind: (propKey: string, bindingPath: string) => void
  onUnbind: (propKey: string) => void
}

function BindingRow({ propDef, currentBinding, allCollections, onBind, onUnbind }: BindingRowProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const isBound = !!currentBinding
  const parsed = currentBinding ? parseBindingPath(currentBinding) : null

  const compatibleFields = useMemo(
    () => getCompatibleFields(propDef.accepts, allCollections),
    [propDef.accepts, allCollections]
  )

  // Group compatible fields by collection
  const groupedFields = useMemo(() => {
    const groups: Record<string, { label: string; fields: CmsField[]; isCustom?: boolean }> = {}
    for (const item of compatibleFields) {
      if (!groups[item.collection]) {
        const col = allCollections[item.collection]
        groups[item.collection] = { label: item.collectionLabel, fields: [], isCustom: col?.isCustom }
      }
      groups[item.collection].fields.push(item.field)
    }
    return groups
  }, [compatibleFields, allCollections])

  const handleSelect = useCallback(
    (collection: string, fieldKey: string) => {
      onBind(propDef.key, `${collection}.${fieldKey}`)
      setDropdownOpen(false)
    },
    [onBind, propDef.key]
  )

  // Display label for the bound field
  const boundLabel = useMemo(() => {
    if (!parsed) return null
    const collection = allCollections[parsed.collection]
    if (!collection) return currentBinding
    const field = collection.fields.find((f) => f.key === parsed.field)
    if (!field) return currentBinding
    return `${collection.label} → ${field.label}`
  }, [parsed, currentBinding, allCollections])

  return (
    <div className="flex flex-col gap-1.5 py-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-muted-foreground font-medium">{propDef.label}</span>
        {isBound && (
          <button
            type="button"
            onClick={() => onUnbind(propDef.key)}
            className="flex items-center gap-1 text-[10px] text-red-400 hover:text-red-500 transition-colors"
            title="Supprimer le binding"
          >
            <Unlink className="h-3 w-3" />
          </button>
        )}
      </div>

      {isBound ? (
        /* Bound state: show the bound field with badge */
        <div className="flex items-center gap-2">
          <div className="flex-1 flex items-center gap-1.5 rounded-md border border-blue-500/30 bg-blue-500/5 px-2.5 py-1.5">
            <Link2 className="h-3 w-3 text-blue-500 shrink-0" />
            <span className="text-[11px] text-blue-400 font-medium truncate">
              {boundLabel}
            </span>
          </div>
          {/* Re-select dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="h-7 w-7 flex items-center justify-center rounded-md border border-border/50 bg-muted/50 hover:bg-muted transition-colors"
              title="Changer le binding"
            >
              <ChevronDown className={cn("h-3 w-3 text-muted-foreground transition-transform", dropdownOpen && "rotate-180")} />
            </button>
            {dropdownOpen && (
              <FieldDropdown
                groupedFields={groupedFields}
                currentBinding={currentBinding}
                onSelect={handleSelect}
                onClose={() => setDropdownOpen(false)}
              />
            )}
          </div>
        </div>
      ) : (
        /* Unbound state: show dropdown selector */
        <div className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className={cn(
              "w-full flex items-center justify-between gap-2 rounded-md border border-border/50 bg-muted/50 px-2.5 py-1.5",
              "hover:bg-muted transition-colors text-left",
              dropdownOpen && "ring-1 ring-ring/30 border-ring"
            )}
          >
            <span className="text-[11px] text-muted-foreground">
              Selectionner un champ...
            </span>
            <ChevronDown className={cn("h-3 w-3 text-muted-foreground transition-transform", dropdownOpen && "rotate-180")} />
          </button>
          {dropdownOpen && (
            <FieldDropdown
              groupedFields={groupedFields}
              currentBinding={currentBinding}
              onSelect={handleSelect}
              onClose={() => setDropdownOpen(false)}
            />
          )}
        </div>
      )}

      {/* Show the mustache syntax preview when bound */}
      {isBound && currentBinding && (
        <div className="flex items-center gap-1 px-1">
          <span className="text-[10px] text-muted-foreground/60 font-mono">
            {`{{${currentBinding}}}`}
          </span>
        </div>
      )}
    </div>
  )
}

// ─── FieldDropdown ──────────────────────────────────────────────────

interface FieldDropdownProps {
  groupedFields: Record<string, { label: string; fields: CmsField[]; isCustom?: boolean }>
  currentBinding: string | undefined
  onSelect: (collection: string, fieldKey: string) => void
  onClose: () => void
}

function FieldDropdown({ groupedFields, currentBinding, onSelect, onClose }: FieldDropdownProps) {
  // Split into builtin and custom groups
  const builtinEntries = Object.entries(groupedFields).filter(([, g]) => !g.isCustom)
  const customEntries = Object.entries(groupedFields).filter(([, g]) => g.isCustom)

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40" onClick={onClose} />
      {/* Dropdown */}
      <div className="absolute right-0 top-full mt-1 z-50 w-56 max-h-64 overflow-y-auto rounded-lg border border-border bg-popover shadow-lg">
        {/* Builtin collections */}
        {builtinEntries.map(([collectionKey, group]) => (
          <FieldGroup
            key={collectionKey}
            collectionKey={collectionKey}
            group={group}
            currentBinding={currentBinding}
            onSelect={onSelect}
          />
        ))}

        {/* Custom collections separator */}
        {customEntries.length > 0 && builtinEntries.length > 0 && (
          <div className="px-3 py-1">
            <div className="border-t border-border/30" />
          </div>
        )}

        {/* Custom collections */}
        {customEntries.map(([collectionKey, group]) => (
          <FieldGroup
            key={collectionKey}
            collectionKey={collectionKey}
            group={group}
            currentBinding={currentBinding}
            onSelect={onSelect}
            isCustom
          />
        ))}

        {Object.keys(groupedFields).length === 0 && (
          <div className="px-3 py-4 text-center">
            <span className="text-[11px] text-muted-foreground">
              No champ compatible
            </span>
          </div>
        )}
      </div>
    </>
  )
}

function FieldGroup({
  collectionKey,
  group,
  currentBinding,
  onSelect,
  isCustom,
}: {
  collectionKey: string
  group: { label: string; fields: CmsField[] }
  currentBinding: string | undefined
  onSelect: (collection: string, fieldKey: string) => void
  isCustom?: boolean
}) {
  return (
    <div>
      {/* Collection header */}
      <div className="sticky top-0 bg-popover px-3 py-1.5 border-b border-border/30">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {group.label}
          {isCustom && (
            <span className="ml-1 text-[9px] font-normal text-muted-foreground/50 normal-case">custom</span>
          )}
        </span>
      </div>
      {/* Fields */}
      {group.fields.map((field) => {
        const bindingPath = `${collectionKey}.${field.key}`
        const isSelected = currentBinding === bindingPath
        return (
          <button
            key={bindingPath}
            type="button"
            onClick={() => onSelect(collectionKey, field.key)}
            className={cn(
              "w-full flex items-center justify-between px-3 py-1.5 text-left transition-colors",
              isSelected
                ? "bg-blue-500/10 text-blue-400"
                : "hover:bg-muted/60 text-foreground"
            )}
          >
            <span className="text-[11px]">{field.label}</span>
            <span className="text-[10px] text-muted-foreground/60 font-mono">
              {field.type}
            </span>
          </button>
        )
      })}
    </div>
  )
}

// ─── DataBindingSection (exported) ──────────────────────────────────

export function DataBindingSection() {
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId)
  const node = useEditorStore((s) =>
    s.selectedNodeId ? s.nodes[s.selectedNodeId] : undefined
  )
  const updateNodeProps = useEditorStore((s) => s.updateNodeProps)
  const pushHistory = useEditorStore((s) => s.pushHistory)
  const siteId = useEditorStore((s) => s.siteId)

  // Fetch custom collections for this site
  const [customCollections, setCustomCollections] = useState<Record<string, CmsCollection>>({})

  useEffect(() => {
    if (!siteId) return
    fetch(`/api/collections?siteId=${siteId}`)
      .then((r) => r.json())
      .then((data: { id: string; name: string; slug: string; fields: { key: string; name: string; type: string }[] }[]) => {
        const customs: Record<string, CmsCollection> = {}
        for (const col of data) {
          // Use slug as key for binding paths (e.g., "employees.name")
          customs[col.slug] = {
            label: col.name,
            isCustom: true,
            customId: col.id,
            fields: col.fields.map((f) => ({
              key: f.key,
              label: f.name,
              type: f.type as CmsField["type"],
            })),
          }
        }
        setCustomCollections(customs)
      })
      .catch(() => {
        // ignore
      })
  }, [siteId])

  // Merge builtin + custom
  const allCollections = useMemo(
    () => ({ ...BUILTIN_CMS_COLLECTIONS, ...customCollections }),
    [customCollections]
  )

  // Determine bindable props for this element type
  const bindableProps = useMemo(
    () => (node ? getBindableProps(node.type) : []),
    [node?.type]
  )

  // Parse current bindings from the node's variableBinding prop
  const bindings = useMemo(
    () => parseBindings(node?.props?.variableBinding),
    [node?.props?.variableBinding]
  )

  const hasSomeBinding = Object.values(bindings).some(Boolean)

  const handleBind = useCallback(
    (propKey: string, bindingPath: string) => {
      if (!selectedNodeId) return
      pushHistory()
      const updated = { ...bindings, [propKey]: bindingPath }
      updateNodeProps(selectedNodeId, { variableBinding: serializeBindings(updated) })
    },
    [selectedNodeId, bindings, pushHistory, updateNodeProps]
  )

  const handleUnbind = useCallback(
    (propKey: string) => {
      if (!selectedNodeId) return
      pushHistory()
      const updated = { ...bindings }
      delete updated[propKey]
      updateNodeProps(selectedNodeId, { variableBinding: serializeBindings(updated) })
    },
    [selectedNodeId, bindings, pushHistory, updateNodeProps]
  )

  // Don't render if no element is selected or no bindable props
  if (!node || !selectedNodeId || bindableProps.length === 0) return null

  return (
    <CollapsibleSection
      title="Data Binding"
      icon={Database}
      defaultOpen={hasSomeBinding}
    >
      {/* Info text */}
      <p className="text-[10px] text-muted-foreground mb-3 leading-relaxed">
        Liez les proprietes de cet element aux champs CMS pour un contenu dynamique.
      </p>

      {/* Binding rows */}
      <div className="space-y-1 divide-y divide-border/20">
        {bindableProps.map((propDef) => (
          <BindingRow
            key={propDef.key}
            propDef={propDef}
            currentBinding={bindings[propDef.key]}
            allCollections={allCollections}
            onBind={handleBind}
            onUnbind={handleUnbind}
          />
        ))}
      </div>

      {/* Summary when bindings exist */}
      {hasSomeBinding && (
        <div className="mt-3 rounded-md border border-border/30 bg-muted/30 px-2.5 py-2">
          <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
            Bindings actifs
          </span>
          <div className="mt-1 space-y-0.5">
            {Object.entries(bindings)
              .filter(([, v]) => v)
              .map(([propKey, path]) => {
                const parsed = parseBindingPath(path)
                const collection = parsed ? allCollections[parsed.collection] : null
                const field = collection?.fields.find((f) => f.key === parsed?.field)
                return (
                  <div key={propKey} className="flex items-center gap-1.5 text-[10px]">
                    <span className="text-muted-foreground">{propKey}</span>
                    <span className="text-muted-foreground/40">&rarr;</span>
                    <span className="text-blue-400 font-mono">
                      {collection && field
                        ? `${collection.label}.${field.label}`
                        : path}
                    </span>
                  </div>
                )
              })}
          </div>
        </div>
      )}
    </CollapsibleSection>
  )
}
