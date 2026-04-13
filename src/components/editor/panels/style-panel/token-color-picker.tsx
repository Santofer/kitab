"use client"

import { useState } from "react"
import { useEditorStore } from "@/stores/editor-store"
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { Variable } from "lucide-react"
import type { DesignToken } from "@/types/design-tokens"

interface TokenColorPickerProps {
  /** Called when the user picks a color token */
  onSelect: (value: string) => void
  /** Current value to highlight matching token */
  currentValue?: string
}

/**
 * A small button + popover that shows color tokens from the design tokens system.
 * Place this next to any color input (fill, typography color, border color) to let
 * users quickly pick from their defined color tokens.
 */
export function TokenColorPicker({ onSelect, currentValue }: TokenColorPickerProps) {
  const [open, setOpen] = useState(false)
  const designTokens = useEditorStore((s) => s.designTokens)

  // Only color tokens
  const colorTokens = designTokens.filter((t) => t.category === "color")

  if (colorTokens.length === 0) return null

  // Check if current value matches any token
  const matchingToken = colorTokens.find(
    (t) => t.value.toLowerCase() === (currentValue || "").toLowerCase()
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "size-7 shrink-0 rounded-md flex items-center justify-center transition-colors",
            "border border-border/50 hover:border-border hover:bg-muted/50",
            matchingToken && "border-primary/40 bg-primary/5"
          )}
          title={matchingToken ? `Token: ${matchingToken.name}` : "Pick from design tokens"}
        >
          <Variable className="size-3.5 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="left"
        align="start"
        className="w-52 p-3"
      >
        <div className="space-y-2">
          <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Color Tokens
          </span>

          <div className="grid grid-cols-5 gap-1.5">
            {colorTokens.map((token) => {
              const isActive = token.value.toLowerCase() === (currentValue || "").toLowerCase()
              return (
                <TokenColorSwatch
                  key={token.id}
                  token={token}
                  isActive={isActive}
                  onClick={() => {
                    onSelect(token.value)
                    setOpen(false)
                  }}
                />
              )
            })}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

function TokenColorSwatch({
  token,
  isActive,
  onClick,
}: {
  token: DesignToken
  isActive: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative flex flex-col items-center gap-0.5",
      )}
      title={`${token.name}: ${token.value}`}
    >
      <div
        className={cn(
          "size-7 rounded-lg border shadow-sm transition-transform hover:scale-110",
          isActive
            ? "ring-2 ring-primary ring-offset-1 ring-offset-background border-primary/40"
            : "border-border/50"
        )}
        style={{ backgroundColor: token.value }}
      />
      <span className="text-[8px] text-muted-foreground truncate max-w-[36px] leading-tight">
        {token.name}
      </span>
    </button>
  )
}
