"use client"

import { Fragment, useEffect, useCallback } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"

interface ShortcutEntry {
  keys: string[]
  description: string
}

interface ShortcutCategory {
  title: string
  shortcuts: ShortcutEntry[]
}

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent)
const modKey = isMac ? "\u2318" : "Ctrl"

const shortcutCategories: ShortcutCategory[] = [
  {
    title: "General",
    shortcuts: [
      { keys: [modKey, "Z"], description: "Undo" },
      { keys: [modKey, "Y"], description: "Redo" },
      { keys: [modKey, "Shift", "Z"], description: "Redo (alt)" },
      { keys: [modKey, "S"], description: "Save" },
      { keys: ["Delete"], description: "Delete element" },
      { keys: ["Backspace"], description: "Delete element" },
      { keys: ["Escape"], description: "Deselect / Select parent" },
    ],
  },
  {
    title: "Selection & Navigation",
    shortcuts: [
      { keys: ["\u2191"], description: "Select previous sibling" },
      { keys: ["\u2193"], description: "Select next sibling" },
      { keys: ["Enter"], description: "Select first child" },
      { keys: ["Escape"], description: "Select parent" },
    ],
  },
  {
    title: "Reorder",
    shortcuts: [
      { keys: ["Alt", "\u2191"], description: "Move element up" },
      { keys: ["Alt", "\u2193"], description: "Move element down" },
    ],
  },
  {
    title: "Clipboard",
    shortcuts: [
      { keys: [modKey, "C"], description: "Copy styles" },
      { keys: [modKey, "V"], description: "Paste styles" },
      { keys: [modKey, "D"], description: "Duplicate element" },
      { keys: [modKey, "Shift", "C"], description: "Copy section" },
      { keys: [modKey, "Shift", "V"], description: "Paste section" },
    ],
  },
  {
    title: "Grouping",
    shortcuts: [
      { keys: [modKey, "G"], description: "Group into container" },
      { keys: [modKey, "Shift", "G"], description: "Ungroup container" },
    ],
  },
  {
    title: "Canvas",
    shortcuts: [
      { keys: ["F"], description: "Toggle draw mode" },
      { keys: ["+"], description: "Zoom in" },
      { keys: ["\u2013"], description: "Zoom out" },
      { keys: ["0"], description: "Reset zoom" },
      { keys: ["?"], description: "Show keyboard shortcuts" },
    ],
  },
]

function KeyCombo({ keys }: { keys: string[] }) {
  return (
    <div className="flex items-center gap-1">
      {keys.map((key, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <span className="text-muted-foreground text-[10px]">+</span>
          )}
          <kbd className="inline-flex items-center justify-center h-6 min-w-[24px] px-1.5 rounded-md bg-muted border border-border/60 text-[11px] font-mono font-medium text-muted-foreground">
            {key}
          </kbd>
        </Fragment>
      ))}
    </div>
  )
}

function ShortcutRow({ shortcut }: { shortcut: ShortcutEntry }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-sm text-foreground/80">{shortcut.description}</span>
      <KeyCombo keys={shortcut.keys} />
    </div>
  )
}

function ShortcutGroup({ category }: { category: ShortcutCategory }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-foreground mb-2">
        {category.title}
      </h3>
      <div className="space-y-0.5">
        {category.shortcuts.map((shortcut, i) => (
          <ShortcutRow key={i} shortcut={shortcut} />
        ))}
      </div>
    </div>
  )
}

interface KeyboardShortcutsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function KeyboardShortcutsDialog({
  open,
  onOpenChange,
}: KeyboardShortcutsDialogProps) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "?" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const target = e.target as HTMLElement
        if (
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable
        ) {
          return
        }
        e.preventDefault()
        onOpenChange(!open)
      }
    },
    [open, onOpenChange]
  )

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [handleKeyDown])

  // Split categories into two columns
  const midpoint = Math.ceil(shortcutCategories.length / 2)
  const leftColumn = shortcutCategories.slice(0, midpoint)
  const rightColumn = shortcutCategories.slice(midpoint)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Keyboard Shortcuts</DialogTitle>
          <DialogDescription>
            Use these shortcuts to work faster in the editor.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
          <div className="space-y-6">
            {leftColumn.map((category) => (
              <ShortcutGroup key={category.title} category={category} />
            ))}
          </div>
          <div className="space-y-6">
            {rightColumn.map((category) => (
              <ShortcutGroup key={category.title} category={category} />
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
