"use client"

import { useState } from "react"
import { useEditorStore } from "@/stores/editor-store"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { Monitor, Tablet, Smartphone, Plus, X, Check } from "lucide-react"
import type { Breakpoint } from "@/types/breakpoints"

function getBreakpointIcon(bp: Breakpoint) {
  if (bp.isBase || bp.width >= 1024) return Monitor
  if (bp.width >= 600) return Tablet
  return Smartphone
}

export function BreakpointSelector() {
  const breakpoints = useEditorStore((s) => s.breakpoints)
  const activeBreakpointId = useEditorStore((s) => s.activeBreakpointId)
  const setActiveBreakpoint = useEditorStore((s) => s.setActiveBreakpoint)
  const addBreakpoint = useEditorStore((s) => s.addBreakpoint)
  const removeBreakpoint = useEditorStore((s) => s.removeBreakpoint)
  const [isOpen, setIsOpen] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [newLabel, setNewLabel] = useState("")
  const [newWidth, setNewWidth] = useState("")

  const activeBp = breakpoints.find((b) => b.id === activeBreakpointId) || breakpoints[0]
  const ActiveIcon = getBreakpointIcon(activeBp)

  const handleAdd = () => {
    const width = parseInt(newWidth)
    if (!newLabel.trim() || isNaN(width) || width < 100) return

    const id = newLabel.toLowerCase().replace(/\s+/g, "-")
    addBreakpoint({ id, label: newLabel.trim(), width })
    setNewLabel("")
    setNewWidth("")
    setIsAdding(false)
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <button
          className="flex items-center gap-1.5 h-7 px-2 rounded-full text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ActiveIcon className="h-3.5 w-3.5" />
          <span>{activeBp.width}px</span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-1.5" align="center" side="top" sideOffset={8}>
        <div className="space-y-0.5">
          {breakpoints.map((bp) => {
            const Icon = getBreakpointIcon(bp)
            const isActive = bp.id === activeBreakpointId
            return (
              <div
                key={bp.id}
                className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-xs cursor-pointer transition-colors group ${
                  isActive ? "bg-foreground/10 text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
                onClick={() => {
                  setActiveBreakpoint(bp.id)
                  setIsOpen(false)
                }}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="flex-1 font-medium">{bp.label}</span>
                <span className="text-[10px] tabular-nums opacity-60">{bp.width}px</span>
                {isActive && <Check className="h-3 w-3 shrink-0" />}
                {!bp.isBase && !isActive && (
                  <button
                    className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-destructive/10 hover:text-destructive transition-all"
                    onClick={(e) => {
                      e.stopPropagation()
                      removeBreakpoint(bp.id)
                    }}
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            )
          })}
        </div>

        <div className="border-t border-border/40 mt-1.5 pt-1.5">
          {isAdding ? (
            <div className="flex items-center gap-1.5 px-1">
              <Input
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="Label"
                className="h-6 text-xs flex-1"
                autoFocus
              />
              <Input
                value={newWidth}
                onChange={(e) => setNewWidth(e.target.value)}
                placeholder="px"
                type="number"
                className="h-6 text-xs w-16"
              />
              <Button size="icon" className="h-6 w-6 shrink-0" onClick={handleAdd}>
                <Check className="h-3 w-3" />
              </Button>
              <Button size="icon" variant="ghost" className="h-6 w-6 shrink-0" onClick={() => setIsAdding(false)}>
                <X className="h-3 w-3" />
              </Button>
            </div>
          ) : (
            <button
              className="flex items-center gap-2 w-full px-2 py-1.5 rounded-md text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              onClick={() => setIsAdding(true)}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add breakpoint</span>
            </button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
