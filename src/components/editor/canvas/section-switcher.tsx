"use client"

import { useEditorStore, type EditingSection } from "@/stores/editor-store"
import { cn } from "@/lib/utils"
import { PanelTop, FileText, PanelBottom, Save } from "lucide-react"
import { toast } from "sonner"

const SECTIONS: { key: EditingSection; label: string; icon: typeof FileText }[] = [
  { key: "header", label: "Header", icon: PanelTop },
  { key: "page", label: "Page", icon: FileText },
  { key: "footer", label: "Footer", icon: PanelBottom },
]

export function SectionSwitcher() {
  const editingSection = useEditorStore((s) => s.editingSection)
  const setEditingSection = useEditorStore((s) => s.setEditingSection)
  const saveHeaderFooter = useEditorStore((s) => s.saveHeaderFooter)
  const saveStatus = useEditorStore((s) => s.saveStatus)

  const handleSectionClick = (section: EditingSection) => {
    if (section === editingSection) return
    setEditingSection(section)
  }

  const handleSave = async () => {
    if (editingSection === "page") return
    try {
      await saveHeaderFooter(editingSection)
      toast.success(
        editingSection === "header"
          ? "Header save"
          : "Footer save"
      )
    } catch {
      toast.error("Save error")
    }
  }

  return (
    <div className="flex items-center justify-center gap-1 px-4 py-1.5 border-b border-border/30 bg-background/80 backdrop-blur-sm">
      <div className="flex items-center gap-0.5 rounded-lg bg-muted/50 p-0.5">
        {SECTIONS.map(({ key, label, icon: Icon }) => {
          const isActive = editingSection === key
          return (
            <button
              key={key}
              onClick={() => handleSectionClick(key)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                isActive
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-background/50"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          )
        })}
      </div>

      {/* Save button for header/footer */}
      {editingSection !== "page" && (
        <button
          onClick={handleSave}
          disabled={saveStatus === "saving"}
          className={cn(
            "ml-2 flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
            "bg-primary/10 text-primary hover:bg-primary/20",
            saveStatus === "saving" && "opacity-50 cursor-not-allowed"
          )}
        >
          <Save className="h-3.5 w-3.5" />
          {saveStatus === "saving" ? "Save..." : "Saver"}
        </button>
      )}
    </div>
  )
}
