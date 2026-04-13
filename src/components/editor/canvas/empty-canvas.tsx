"use client"

import { useState } from "react"
import { LayoutGrid, Plus, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { AiPageGenerator } from "@/components/editor/ai-page-generator"

interface EmptyCanvasProps {
  isOver?: boolean
}

export function EmptyCanvas({ isOver }: EmptyCanvasProps) {
  const [aiDialogOpen, setAiDialogOpen] = useState(false)

  return (
    <>
      <div
        className={cn(
          "flex min-h-[60vh] flex-col items-center justify-center gap-6 border-2 border-dashed p-12 transition-colors",
          isOver
            ? "border-blue-400 bg-blue-50"
            : "border-gray-200 bg-gray-50/50"
        )}
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100">
          <LayoutGrid className="h-8 w-8 text-gray-400" />
        </div>
        <div className="text-center">
          <h3 className="text-lg font-medium text-gray-700">
            Start building your page
          </h3>
          <p className="mt-1 text-sm text-gray-500 max-w-md">
            Drag elements from the left panel, choose a template,
            or let AI generate a complete page for you.
          </p>
        </div>

        {/* AI Generate button */}
        <button
          onClick={() => setAiDialogOpen(true)}
          className={cn(
            "flex items-center gap-2 px-5 py-2.5 rounded-full",
            "bg-gradient-to-r from-violet-500 to-purple-600 text-white",
            "hover:from-violet-600 hover:to-purple-700",
            "text-sm font-medium shadow-md shadow-violet-500/20",
            "transition-all hover:shadow-lg hover:shadow-violet-500/30",
            "active:scale-[0.98]"
          )}
        >
          <Sparkles className="h-4 w-4" />
          Generate with AI
        </button>

        <div className="flex items-center gap-2 text-xs text-gray-400">
          <Plus className="h-3.5 w-3.5" />
          <span>Or drop an element here to get started</span>
        </div>
      </div>

      <AiPageGenerator open={aiDialogOpen} onOpenChange={setAiDialogOpen} />
    </>
  )
}
