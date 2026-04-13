"use client"

import { useState, useMemo, useCallback } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import * as LucideIcons from "lucide-react"
import { Search, Gem } from "lucide-react"

// Curated list of ~200 most commonly used Lucide icons, organized by category
const ICON_CATEGORIES: Record<string, string[]> = {
  "Populaires": [
    "Star", "Heart", "Check", "X", "Plus", "Minus", "ArrowRight", "ArrowLeft",
    "ChevronRight", "ChevronDown", "Search", "Settings", "Home", "User",
    "Mail", "Phone", "MapPin", "Clock", "Calendar", "Bell", "Eye", "Edit",
    "Trash2", "Download", "Upload", "Share2", "ExternalLink", "Link2",
  ],
  "Communication": [
    "Mail", "MessageSquare", "MessageCircle", "Send", "Inbox", "AtSign",
    "Phone", "PhoneCall", "Video", "Megaphone", "Bell", "BellRing",
    "MessagesSquare", "Headphones", "Mic", "Radio",
  ],
  "Business": [
    "Briefcase", "Building2", "TrendingUp", "TrendingDown", "BarChart3",
    "PieChart", "DollarSign", "CreditCard", "Wallet", "Receipt", "Target",
    "Award", "Trophy", "Medal", "Crown", "Gem", "HandShake", "Users",
    "UserPlus", "UserCheck", "BadgeCheck", "Banknote",
  ],
  "Tech & Web": [
    "Globe", "Code", "Terminal", "Database", "Server", "Cloud", "Wifi",
    "Smartphone", "Monitor", "Laptop", "Cpu", "HardDrive", "Layers",
    "GitBranch", "Github", "Braces", "FileCode", "Bug", "Rocket",
    "Zap", "Bolt", "CircuitBoard", "Binary",
  ],
  "Design": [
    "Palette", "Paintbrush", "Pen", "PenTool", "Figma", "Image", "Camera",
    "Film", "Scissors", "Crop", "Move", "RotateCw", "Wand2", "Sparkles",
    "Brush", "Pipette", "Ruler", "Grid3X3", "Layout",
  ],
  "Navigation": [
    "Home", "Menu", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
    "ChevronUp", "ChevronDown", "ChevronLeft", "ChevronRight",
    "ChevronsUp", "ChevronsDown", "CornerDownRight", "ExternalLink",
    "Navigation", "Compass", "Map", "MapPin", "Route", "Signpost",
  ],
  "Media": [
    "Play", "Pause", "SkipForward", "SkipBack", "Volume2", "VolumeX",
    "Music", "Headphones", "Mic", "Camera", "Film", "Video", "Image",
    "ImagePlus", "Youtube", "Tv", "Radio", "Podcast",
  ],
  "Fichiers": [
    "File", "FileText", "FileImage", "FilePlus", "FolderOpen", "Folder",
    "Archive", "Clipboard", "ClipboardList", "BookOpen", "Book",
    "Newspaper", "ScrollText", "FileCheck", "FileSearch",
  ],
  "Security": [
    "Shield", "ShieldCheck", "Lock", "Unlock", "Key", "Fingerprint",
    "Eye", "EyeOff", "AlertTriangle", "AlertCircle", "Info",
    "ShieldAlert", "ScanFace", "KeyRound",
  ],
  "Shopping": [
    "ShoppingCart", "ShoppingBag", "Package", "Gift", "Tag", "Tags",
    "CreditCard", "Store", "Truck", "PackageCheck", "Barcode",
    "QrCode", "Receipt", "Percent",
  ],
  "Nature": [
    "Sun", "Moon", "Cloud", "CloudRain", "Snowflake", "Wind",
    "Droplets", "Flame", "Leaf", "TreePine", "Mountain", "Waves",
    "Sunrise", "Rainbow", "ThermometerSun",
  ],
  "Social": [
    "Heart", "ThumbsUp", "ThumbsDown", "MessageSquare", "Share2",
    "Bookmark", "Flag", "UserPlus", "Users", "SmilePlus", "Laugh",
    "PartyPopper", "Handshake", "HeartHandshake",
  ],
  "Formes & UI": [
    "Circle", "Square", "Triangle", "Hexagon", "Pentagon", "Octagon",
    "CheckCircle", "XCircle", "PlusCircle", "MinusCircle",
    "CheckSquare", "XSquare", "Loader2", "RefreshCw", "RotateCcw",
  ],
}

// Flatten all icon names for search
const ALL_ICONS = Array.from(
  new Set(Object.values(ICON_CATEGORIES).flat())
)

interface IconPickerFieldProps {
  value: string
  onChange: (iconName: string) => void
  onBlur?: () => void
  className?: string
}

export function IconPickerField({
  value,
  onChange,
  onBlur,
  className,
}: IconPickerFieldProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  const icons = LucideIcons as unknown as Record<
    string,
    React.ComponentType<{ className?: string }>
  >

  const CurrentIcon = value
    ? icons[value] || icons[value.charAt(0).toUpperCase() + value.slice(1)]
    : null

  const filteredIcons = useMemo(() => {
    if (!search.trim()) {
      if (activeCategory) {
        return ICON_CATEGORIES[activeCategory] || []
      }
      return ALL_ICONS
    }
    const q = search.toLowerCase()
    return ALL_ICONS.filter((name) => name.toLowerCase().includes(q))
  }, [search, activeCategory])

  const handleSelect = useCallback(
    (iconName: string) => {
      onChange(iconName)
      onBlur?.()
      setOpen(false)
      setSearch("")
    },
    [onChange, onBlur]
  )

  const categories = Object.keys(ICON_CATEGORIES)

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center gap-1.5">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 flex-shrink-0"
              title="Choose an icon"
            >
              {CurrentIcon ? (
                <CurrentIcon className="h-4 w-4" />
              ) : (
                <Gem className="h-3.5 w-3.5 text-muted-foreground" />
              )}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
            <DialogHeader>
              <DialogTitle className="text-sm">
                Choose an icon
              </DialogTitle>
            </DialogHeader>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  if (e.target.value) setActiveCategory(null)
                }}
                placeholder="Rechercher an icon..."
                className="h-9 text-xs pl-8"
                autoFocus
              />
            </div>

            {/* Category pills */}
            {!search && (
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setActiveCategory(null)}
                  className={cn(
                    "px-2.5 py-1 text-[10px] rounded-full transition-colors",
                    !activeCategory
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  )}
                >
                  Toutes
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={cn(
                      "px-2.5 py-1 text-[10px] rounded-full transition-colors",
                      activeCategory === cat
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {/* Icon grid */}
            <ScrollArea className="flex-1 min-h-0 max-h-[50vh]">
              <div className="grid grid-cols-8 sm:grid-cols-10 gap-1 pr-3">
                {filteredIcons.map((iconName) => {
                  const Icon = icons[iconName]
                  if (!Icon) return null
                  return (
                    <button
                      key={iconName}
                      onClick={() => handleSelect(iconName)}
                      title={iconName}
                      className={cn(
                        "flex flex-col items-center justify-center p-2 rounded-lg transition-all hover:bg-primary/10 hover:scale-105",
                        value === iconName
                          ? "bg-primary/15 ring-2 ring-primary"
                          : "hover:bg-muted"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="text-[8px] mt-1 text-muted-foreground truncate w-full text-center">
                        {iconName}
                      </span>
                    </button>
                  )
                })}
              </div>
              {filteredIcons.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Search className="h-8 w-8 mb-2 opacity-40" />
                  <p className="text-sm">No icon found</p>
                  <p className="text-xs mt-1">
                    Essayez un autre terme de recherche
                  </p>
                </div>
              )}
            </ScrollArea>
          </DialogContent>
        </Dialog>

        <Input
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className="h-8 text-xs flex-1"
          placeholder="Nom de l'icon (ex: Globe)"
        />
      </div>

      {/* Preview */}
      {CurrentIcon && (
        <div className="flex items-center gap-2 px-2 py-1.5 rounded-md bg-muted/50 text-xs">
          <CurrentIcon className="h-4 w-4" />
          <span className="text-muted-foreground">{value}</span>
        </div>
      )}
    </div>
  )
}
