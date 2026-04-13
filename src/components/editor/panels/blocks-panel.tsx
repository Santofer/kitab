"use client"

import { useState, useCallback, useRef, useMemo } from "react"
import { useEditorStore } from "@/stores/editor-store"
import {
  COMPONENT_LIBRARY,
  COMPONENT_CATEGORIES,
  buildComponentNodes,
  type ComponentCategory,
} from "@/lib/component-library"
import { makeDarkNodes } from "@/lib/components"
import {
  STARTER_TEMPLATES,
  TEMPLATE_CATEGORIES,
  buildTemplateNodes,
  type TemplateCategory,
  type TemplateVariant,
} from "@/lib/starter-templates"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import {
  Search,
  X,
  Trash2,
  Component,
  Sun,
  Moon,
  ArrowRight,
  Sparkles,
} from "lucide-react"
import { toast } from "sonner"
import type { EditorNode, PageDocument } from "@/types/editor-nodes"
import { AiPageGenerator } from "@/components/editor/ai-page-generator"

// ---- Unified Block type ----

interface UnifiedBlock {
  id: string
  name: string
  description: string
  category: string
  source: "component" | "template"
  wireframe?: React.ReactNode // SVG wireframe for components
}

// ---- Inline SVG wireframe previews (from components-panel) ----

const WIREFRAMES: Record<string, React.ReactNode> = {
  "comp-navbar": (
    <svg viewBox="0 0 200 40" className="w-full h-full">
      <rect x="10" y="14" width="30" height="12" rx="2" fill="currentColor" opacity="0.6" />
      <rect x="60" y="17" width="16" height="6" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="80" y="17" width="16" height="6" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="100" y="17" width="16" height="6" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="155" y="13" width="35" height="14" rx="4" fill="currentColor" opacity="0.5" />
    </svg>
  ),
  "comp-navbar-centered": (
    <svg viewBox="0 0 200 40" className="w-full h-full">
      <rect x="20" y="17" width="16" height="6" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="40" y="17" width="16" height="6" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="82" y="13" width="36" height="14" rx="2" fill="currentColor" opacity="0.5" />
      <rect x="144" y="17" width="16" height="6" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="164" y="17" width="16" height="6" rx="1" fill="currentColor" opacity="0.2" />
    </svg>
  ),
  "comp-navbar-cta": (
    <svg viewBox="0 0 200 40" className="w-full h-full">
      <rect x="10" y="14" width="28" height="12" rx="2" fill="currentColor" opacity="0.5" />
      <rect x="46" y="17" width="14" height="6" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="64" y="17" width="14" height="6" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="82" y="17" width="14" height="6" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="100" y="17" width="14" height="6" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="130" y="13" width="28" height="14" rx="4" fill="currentColor" opacity="0.15" />
      <rect x="162" y="13" width="28" height="14" rx="4" fill="currentColor" opacity="0.5" />
    </svg>
  ),
  "comp-mega-menu": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="10" y="4" width="25" height="10" rx="2" fill="currentColor" opacity="0.5" />
      <rect x="55" y="7" width="18" height="5" rx="1" fill="currentColor" opacity="0.3" />
      <rect x="77" y="7" width="18" height="5" rx="1" fill="currentColor" opacity="0.3" />
      <rect x="99" y="7" width="14" height="5" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="160" y="4" width="30" height="10" rx="3" fill="currentColor" opacity="0.4" />
      <rect x="45" y="16" width="70" height="32" rx="3" fill="currentColor" opacity="0.08" />
      <rect x="50" y="20" width="8" height="8" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="61" y="21" width="25" height="3" rx="1" fill="currentColor" opacity="0.25" />
      <rect x="61" y="26" width="35" height="2" rx="1" fill="currentColor" opacity="0.1" />
      <rect x="50" y="32" width="8" height="8" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="61" y="33" width="25" height="3" rx="1" fill="currentColor" opacity="0.25" />
      <rect x="61" y="38" width="35" height="2" rx="1" fill="currentColor" opacity="0.1" />
    </svg>
  ),
  "comp-navbar-dark": (
    <svg viewBox="0 0 200 40" className="w-full h-full">
      <rect x="0" y="0" width="200" height="40" fill="currentColor" opacity="0.08" />
      <rect x="10" y="14" width="30" height="12" rx="2" fill="currentColor" opacity="0.5" />
      <rect x="60" y="17" width="16" height="6" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="80" y="17" width="16" height="6" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="100" y="17" width="16" height="6" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="155" y="13" width="35" height="14" rx="4" fill="currentColor" opacity="0.4" />
    </svg>
  ),
  "comp-logo-ticker": (
    <svg viewBox="0 0 200 40" className="w-full h-full">
      <rect x="10" y="6" width="180" height="6" rx="1" fill="currentColor" opacity="0.15" />
      {[20, 55, 90, 125, 160].map((x) => (
        <rect key={x} x={x} y="18" width="24" height="16" rx="2" fill="currentColor" opacity="0.2" />
      ))}
    </svg>
  ),
  "comp-stats-bar": (
    <svg viewBox="0 0 200 40" className="w-full h-full">
      {[20, 65, 110, 155].map((x) => (
        <g key={x}>
          <rect x={x} y="8" width="25" height="10" rx="1" fill="currentColor" opacity="0.5" />
          <rect x={x} y="22" width="20" height="6" rx="1" fill="currentColor" opacity="0.2" />
        </g>
      ))}
    </svg>
  ),
  "comp-feature-cards": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="20" y="4" width="60" height="8" rx="1" fill="currentColor" opacity="0.3" />
      {[10, 72, 134].map((x) => (
        <rect key={x} x={x} y="16" width="56" height="30" rx="3" fill="currentColor" opacity="0.15" />
      ))}
    </svg>
  ),
  "comp-testimonial": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="30" y="4" width="140" height="30" rx="4" fill="currentColor" opacity="0.1" />
      <rect x="50" y="10" width="100" height="4" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="60" y="17" width="80" height="4" rx="1" fill="currentColor" opacity="0.15" />
      <circle cx="85" cy="40" r="5" fill="currentColor" opacity="0.25" />
      <rect x="93" y="38" width="30" height="4" rx="1" fill="currentColor" opacity="0.2" />
    </svg>
  ),
  "comp-cta-banner": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="0" y="0" width="200" height="50" fill="currentColor" opacity="0.08" />
      <rect x="50" y="10" width="100" height="10" rx="2" fill="currentColor" opacity="0.4" />
      <rect x="60" y="24" width="80" height="6" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="70" y="36" width="28" height="10" rx="3" fill="currentColor" opacity="0.4" />
      <rect x="102" y="36" width="28" height="10" rx="3" fill="currentColor" opacity="0.15" />
    </svg>
  ),
  "comp-image-text": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="10" y="10" width="70" height="8" rx="1" fill="currentColor" opacity="0.3" />
      <rect x="10" y="22" width="60" height="4" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="10" y="28" width="55" height="4" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="10" y="38" width="30" height="8" rx="3" fill="currentColor" opacity="0.3" />
      <rect x="105" y="5" width="85" height="40" rx="4" fill="currentColor" opacity="0.12" />
    </svg>
  ),
  "comp-gallery": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="50" y="2" width="100" height="8" rx="1" fill="currentColor" opacity="0.3" />
      {[10, 72, 134].map((x, i) =>
        [14, 32].map((y) => (
          <rect key={`${i}-${y}`} x={x} y={y} width="56" height="15" rx="2" fill="currentColor" opacity="0.12" />
        ))
      )}
    </svg>
  ),
  "comp-gallery-grid": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="50" y="2" width="100" height="7" rx="1" fill="currentColor" opacity="0.3" />
      {[10, 72, 134].map((x, i) =>
        [13, 31].map((y) => (
          <rect key={`${i}-${y}`} x={x} y={y} width="56" height="15" rx="2" fill="currentColor" opacity="0.12" />
        ))
      )}
    </svg>
  ),
  "comp-gallery-carousel": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="50" y="2" width="100" height="7" rx="1" fill="currentColor" opacity="0.3" />
      {[5, 50, 95, 140].map((x) => (
        <rect key={x} x={x} y="14" width="52" height="32" rx="3" fill="currentColor" opacity="0.12" />
      ))}
    </svg>
  ),
  "comp-gallery-slider": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="50" y="2" width="100" height="7" rx="1" fill="currentColor" opacity="0.3" />
      <rect x="10" y="12" width="180" height="24" rx="3" fill="currentColor" opacity="0.1" />
      <polygon points="18,24 26,20 26,28" fill="currentColor" opacity="0.2" />
      <polygon points="182,24 174,20 174,28" fill="currentColor" opacity="0.2" />
      {[50, 75, 100, 125, 150].map((x) => (
        <rect key={x} x={x-8} y="39" width="16" height="8" rx="1" fill="currentColor" opacity="0.12" />
      ))}
    </svg>
  ),
  "comp-gallery-masonry": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="50" y="2" width="100" height="7" rx="1" fill="currentColor" opacity="0.3" />
      <rect x="10" y="13" width="56" height="20" rx="2" fill="currentColor" opacity="0.12" />
      <rect x="10" y="35" width="56" height="12" rx="2" fill="currentColor" opacity="0.12" />
      <rect x="72" y="13" width="56" height="12" rx="2" fill="currentColor" opacity="0.12" />
      <rect x="72" y="27" width="56" height="20" rx="2" fill="currentColor" opacity="0.12" />
      <rect x="134" y="13" width="56" height="16" rx="2" fill="currentColor" opacity="0.12" />
      <rect x="134" y="31" width="56" height="16" rx="2" fill="currentColor" opacity="0.12" />
    </svg>
  ),
  "comp-faq-simple": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="50" y="2" width="100" height="7" rx="1" fill="currentColor" opacity="0.3" />
      {[14, 26, 38].map((y) => (
        <g key={y}>
          <rect x="20" y={y} width="160" height="9" rx="2" fill="currentColor" opacity="0.08" />
          <rect x="26" y={y + 2.5} width="80" height="4" rx="1" fill="currentColor" opacity="0.2" />
          <rect x="166" y={y + 2} width="8" height="5" rx="1" fill="currentColor" opacity="0.15" />
        </g>
      ))}
    </svg>
  ),
  "comp-faq-two-column": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="10" y="8" width="60" height="7" rx="1" fill="currentColor" opacity="0.3" />
      <rect x="10" y="18" width="55" height="4" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="10" y="28" width="30" height="8" rx="3" fill="currentColor" opacity="0.3" />
      {[14, 26, 38].map((y) => (
        <g key={y}>
          <rect x="90" y={y} width="100" height="9" rx="2" fill="currentColor" opacity="0.08" />
          <rect x="96" y={y + 2.5} width="60" height="4" rx="1" fill="currentColor" opacity="0.2" />
          <rect x="178" y={y + 2} width="6" height="5" rx="1" fill="currentColor" opacity="0.15" />
        </g>
      ))}
    </svg>
  ),
  "comp-faq-categories": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="50" y="2" width="100" height="7" rx="1" fill="currentColor" opacity="0.3" />
      {[50, 80, 110, 140].map((x) => (
        <rect key={x} x={x-15} y="11" width="25" height="6" rx="3" fill="currentColor" opacity="0.15" />
      ))}
      {[22, 32, 42].map((y) => (
        <g key={y}>
          <rect x="20" y={y} width="160" height="8" rx="2" fill="currentColor" opacity="0.08" />
          <rect x="26" y={y + 2} width="70" height="4" rx="1" fill="currentColor" opacity="0.2" />
          <rect x="166" y={y + 1.5} width="8" height="5" rx="1" fill="currentColor" opacity="0.15" />
        </g>
      ))}
    </svg>
  ),
  "comp-footer": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="0" y="0" width="200" height="50" fill="currentColor" opacity="0.06" />
      {[10, 55, 100, 145].map((x) => (
        <g key={x}>
          <rect x={x} y="6" width="30" height="6" rx="1" fill="currentColor" opacity="0.3" />
          {[16, 22, 28].map((y) => (
            <rect key={y} x={x} y={y} width="25" height="4" rx="1" fill="currentColor" opacity="0.12" />
          ))}
        </g>
      ))}
      <rect x="10" y="40" width="180" height="1" fill="currentColor" opacity="0.1" />
      <rect x="10" y="44" width="60" height="4" rx="1" fill="currentColor" opacity="0.1" />
    </svg>
  ),
  "comp-newsletter": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="0" y="0" width="200" height="50" fill="currentColor" opacity="0.06" />
      <rect x="90" y="4" width="20" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
      <line x1="90" y1="4" x2="100" y2="12" stroke="currentColor" strokeWidth="1" opacity="0.3" />
      <line x1="110" y1="4" x2="100" y2="12" stroke="currentColor" strokeWidth="1" opacity="0.3" />
      <rect x="55" y="22" width="90" height="8" rx="1" fill="currentColor" opacity="0.4" />
      <rect x="45" y="33" width="110" height="4" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="40" y="41" width="85" height="8" rx="3" fill="currentColor" opacity="0.1" />
      <rect x="128" y="41" width="32" height="8" rx="3" fill="currentColor" opacity="0.4" />
    </svg>
  ),
  "comp-comparison-table": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      {[0, 1, 2].map((col) => (
        <g key={col}>
          <rect x={10 + col * 63} y="4" width="55" height="8" rx="1" fill="currentColor" opacity={col === 0 ? 0.1 : 0.3} />
          {[16, 24, 32, 40].map((y) => (
            <rect key={y} x={10 + col * 63} y={y} width="55" height="5" rx="1" fill="currentColor" opacity="0.1" />
          ))}
        </g>
      ))}
    </svg>
  ),
  "comp-timeline": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <line x1="100" y1="4" x2="100" y2="46" stroke="currentColor" strokeWidth="1" opacity="0.2" />
      {[10, 24, 38].map((y, i) => (
        <g key={y}>
          <circle cx="100" cy={y + 2} r="3" fill="currentColor" opacity="0.4" />
          <rect x={i % 2 === 0 ? 110 : 40} y={y} width="50" height="8" rx="2" fill="currentColor" opacity="0.12" />
        </g>
      ))}
    </svg>
  ),
  "comp-accordion-faq": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="50" y="2" width="100" height="7" rx="1" fill="currentColor" opacity="0.3" />
      {[14, 26, 38].map((y) => (
        <g key={y}>
          <rect x="20" y={y} width="160" height="9" rx="2" fill="currentColor" opacity="0.08" />
          <rect x="26" y={y + 2.5} width="80" height="4" rx="1" fill="currentColor" opacity="0.2" />
          <rect x="166" y={y + 2} width="8" height="5" rx="1" fill="currentColor" opacity="0.15" />
        </g>
      ))}
    </svg>
  ),
  "comp-number-stats": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      {[20, 75, 130].map((x) => (
        <g key={x}>
          <rect x={x} y="10" width="40" height="14" rx="1" fill="currentColor" opacity="0.4" />
          <rect x={x + 5} y="28" width="30" height="5" rx="1" fill="currentColor" opacity="0.15" />
        </g>
      ))}
    </svg>
  ),
  "comp-text-video-split": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="10" y="8" width="70" height="8" rx="1" fill="currentColor" opacity="0.3" />
      <rect x="10" y="20" width="60" height="4" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="10" y="26" width="55" height="4" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="10" y="36" width="30" height="8" rx="3" fill="currentColor" opacity="0.3" />
      <rect x="105" y="5" width="85" height="40" rx="4" fill="currentColor" opacity="0.1" />
      <polygon points="140,20 140,35 155,27.5" fill="currentColor" opacity="0.2" />
    </svg>
  ),
  "comp-logo-grid": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="55" y="3" width="90" height="7" rx="1" fill="currentColor" opacity="0.25" />
      {[20, 60, 100, 140].map((x) => (
        <g key={x}>
          <rect x={x} y="16" width="32" height="12" rx="2" fill="currentColor" opacity="0.12" />
          <rect x={x} y="32" width="32" height="12" rx="2" fill="currentColor" opacity="0.12" />
        </g>
      ))}
    </svg>
  ),
  "comp-cta-stats": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="0" y="0" width="200" height="50" fill="currentColor" opacity="0.06" />
      <rect x="50" y="6" width="100" height="9" rx="2" fill="currentColor" opacity="0.4" />
      <rect x="60" y="18" width="80" height="5" rx="1" fill="currentColor" opacity="0.15" />
      {[30, 75, 120].map((x) => (
        <g key={x}>
          <rect x={x} y="28" width="35" height="8" rx="1" fill="currentColor" opacity="0.3" />
          <rect x={x + 5} y="38" width="25" height="4" rx="1" fill="currentColor" opacity="0.12" />
        </g>
      ))}
    </svg>
  ),
  "comp-cta-download": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="50" y="6" width="100" height="9" rx="2" fill="currentColor" opacity="0.4" />
      <rect x="55" y="18" width="90" height="5" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="50" y="30" width="45" height="14" rx="4" fill="currentColor" opacity="0.3" />
      <rect x="100" y="30" width="45" height="14" rx="4" fill="currentColor" opacity="0.3" />
    </svg>
  ),
  "comp-testimonial-large": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="15" y="4" width="20" height="14" rx="2" fill="currentColor" opacity="0.15" />
      <rect x="30" y="20" width="140" height="5" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="40" y="28" width="120" height="5" rx="1" fill="currentColor" opacity="0.15" />
      <circle cx="90" cy="42" r="4" fill="currentColor" opacity="0.25" />
      <rect x="97" y="40" width="30" height="4" rx="1" fill="currentColor" opacity="0.2" />
    </svg>
  ),
  "comp-rating-display": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="60" y="8" width="80" height="10" rx="1" fill="currentColor" opacity="0.35" />
      {[65, 80, 95, 110, 125].map((x) => (
        <polygon key={x} points={`${x},26 ${x + 3},32 ${x + 8},32 ${x + 4},36 ${x + 5},42 ${x},38 ${x - 5},42 ${x - 4},36 ${x - 8},32 ${x - 3},32`} fill="currentColor" opacity="0.3" />
      ))}
    </svg>
  ),
  "comp-bento-grid": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="10" y="4" width="86" height="20" rx="3" fill="currentColor" opacity="0.12" />
      <rect x="100" y="4" width="42" height="20" rx="3" fill="currentColor" opacity="0.12" />
      <rect x="146" y="4" width="44" height="42" rx="3" fill="currentColor" opacity="0.12" />
      <rect x="10" y="28" width="42" height="18" rx="3" fill="currentColor" opacity="0.12" />
      <rect x="56" y="28" width="86" height="18" rx="3" fill="currentColor" opacity="0.12" />
    </svg>
  ),
  "comp-banner-bar": (
    <svg viewBox="0 0 200 30" className="w-full h-full">
      <rect x="0" y="0" width="200" height="30" fill="currentColor" opacity="0.08" />
      <rect x="40" y="10" width="90" height="5" rx="1" fill="currentColor" opacity="0.3" />
      <rect x="135" y="9" width="30" height="12" rx="4" fill="currentColor" opacity="0.4" />
    </svg>
  ),
  "comp-hero-image-banner": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="0" y="0" width="200" height="50" fill="currentColor" opacity="0.08" />
      <rect x="40" y="8" width="120" height="10" rx="2" fill="currentColor" opacity="0.35" />
      <rect x="55" y="22" width="90" height="5" rx="1" fill="currentColor" opacity="0.15" />
      <rect x="75" y="34" width="50" height="10" rx="4" fill="currentColor" opacity="0.4" />
    </svg>
  ),
  "comp-fullscreen-video": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="0" y="0" width="200" height="50" rx="2" fill="currentColor" opacity="0.1" />
      <polygon points="90,18 90,32 108,25" fill="currentColor" opacity="0.35" />
    </svg>
  ),
  "comp-fullscreen-image": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="0" y="0" width="200" height="50" rx="2" fill="currentColor" opacity="0.12" />
      <rect x="60" y="40" width="80" height="4" rx="1" fill="currentColor" opacity="0.2" />
    </svg>
  ),
  "comp-single-blog": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="50" y="4" width="100" height="8" rx="1" fill="currentColor" opacity="0.35" />
      <rect x="40" y="16" width="120" height="30" rx="3" fill="currentColor" opacity="0.12" />
      <rect x="48" y="20" width="50" height="12" rx="2" fill="currentColor" opacity="0.15" />
      <rect x="48" y="35" width="70" height="4" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="48" y="41" width="40" height="3" rx="1" fill="currentColor" opacity="0.12" />
    </svg>
  ),
  "comp-single-portfolio": (
    <svg viewBox="0 0 200 50" className="w-full h-full">
      <rect x="50" y="4" width="100" height="8" rx="1" fill="currentColor" opacity="0.35" />
      <rect x="30" y="16" width="140" height="30" rx="3" fill="currentColor" opacity="0.12" />
      <rect x="36" y="20" width="60" height="22" rx="2" fill="currentColor" opacity="0.15" />
      <rect x="102" y="22" width="50" height="5" rx="1" fill="currentColor" opacity="0.25" />
      <rect x="102" y="30" width="60" height="3" rx="1" fill="currentColor" opacity="0.12" />
    </svg>
  ),
}

// ---- Template SVG Preview (from templates-panel) ----

function TemplatePreview({
  template,
  variant,
}: {
  template: (typeof STARTER_TEMPLATES)[number]
  variant: TemplateVariant
}) {
  const isDark = variant === "dark"
  const fg = isDark ? "#f9fafb" : "#111827"
  const fgMuted = isDark ? "#6b7280" : "#9ca3af"
  const cardBg = isDark ? "#18181b" : "#ffffff"
  const border = isDark ? "#27272a" : "#e5e7eb"
  const accent = "#3b82f6"

  const width = 200
  const height = 90

  switch (template.category) {
    case "hero":
      if (template.id === "hero-split") {
        return (
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
            <rect x="16" y="18" width="70" height="6" rx="2" fill={fg} />
            <rect x="16" y="28" width="55" height="4" rx="1.5" fill={fgMuted} />
            <rect x="16" y="36" width="60" height="4" rx="1.5" fill={fgMuted} />
            <rect x="16" y="48" width="36" height="10" rx="3" fill={fg} />
            <rect x="110" y="12" width="74" height="65" rx="6" fill={cardBg} stroke={border} strokeWidth="1" />
            <circle cx="147" cy="38" r="8" fill={fgMuted} opacity="0.3" />
            <rect x="130" y="52" width="34" height="3" rx="1" fill={fgMuted} opacity="0.3" />
          </svg>
        )
      }
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect x="40" y="14" width="120" height="8" rx="3" fill={fg} />
          <rect x="50" y="28" width="100" height="4" rx="1.5" fill={fgMuted} />
          <rect x="55" y="36" width="90" height="4" rx="1.5" fill={fgMuted} />
          <rect x="60" y="50" width="34" height="12" rx="4" fill={fg} />
          <rect x="98" y="50" width="42" height="12" rx="4" fill="transparent" stroke={border} strokeWidth="1" />
        </svg>
      )

    case "features":
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect x="60" y="8" width="80" height="6" rx="2" fill={fg} />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={14 + i * 62} y="24" width="54" height="54" rx="4" fill={cardBg} stroke={border} strokeWidth="0.5" />
              <circle cx={28 + i * 62} cy="36" r="4" fill={accent} />
              <rect x={20 + i * 62} y="46" width="36" height="4" rx="1" fill={fg} />
              <rect x={20 + i * 62} y="54" width="42" height="3" rx="1" fill={fgMuted} />
              <rect x={20 + i * 62} y="60" width="38" height="3" rx="1" fill={fgMuted} />
            </g>
          ))}
        </svg>
      )

    case "testimonials":
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect x="55" y="6" width="90" height="6" rx="2" fill={fg} />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={14 + i * 62} y="22" width="54" height="56" rx="4" fill={cardBg} stroke={border} strokeWidth="0.5" />
              <rect x={20 + i * 62} y="28" width="42" height="3" rx="1" fill={fgMuted} />
              <rect x={20 + i * 62} y="34" width="38" height="3" rx="1" fill={fgMuted} />
              <rect x={20 + i * 62} y="40" width="30" height="3" rx="1" fill={fgMuted} />
              <circle cx={26 + i * 62} cy="58" r="5" fill={fgMuted} opacity="0.3" />
              <rect x={34 + i * 62} y="55" width="24" height="3" rx="1" fill={fg} />
              <rect x={34 + i * 62} y="61" width="18" height="2.5" rx="1" fill={fgMuted} />
            </g>
          ))}
        </svg>
      )

    case "cta":
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect x="0" y="0" width={width} height={height} fill={isDark ? "#ffffff" : "#111827"} rx="0" />
          <rect x="45" y="22" width="110" height="8" rx="3" fill={isDark ? "#111827" : "#ffffff"} />
          <rect x="50" y="36" width="100" height="4" rx="1.5" fill={isDark ? "#6b7280" : "#9ca3af"} />
          <rect x="55" y="44" width="90" height="4" rx="1.5" fill={isDark ? "#6b7280" : "#9ca3af"} />
          <rect x="70" y="56" width="60" height="14" rx="5" fill={isDark ? "#111827" : "#ffffff"} />
        </svg>
      )

    case "pricing":
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect x="55" y="4" width="90" height="6" rx="2" fill={fg} />
          {[0, 1, 2].map((i) => {
            const isMiddle = i === 1
            return (
              <g key={i}>
                <rect
                  x={14 + i * 62}
                  y="18"
                  width="54"
                  height="64"
                  rx="4"
                  fill={isMiddle ? fg : cardBg}
                  stroke={isMiddle ? "none" : border}
                  strokeWidth="0.5"
                />
                <rect x={20 + i * 62} y="24" width="20" height="3" rx="1" fill={isMiddle ? (isDark ? "#27272a" : "#d1d5db") : fgMuted} />
                <rect x={20 + i * 62} y="32" width="26" height="7" rx="2" fill={isMiddle ? (isDark ? "#0a0a0a" : "#ffffff") : fg} />
                <rect x={20 + i * 62} y="46" width="42" height="2.5" rx="1" fill={isMiddle ? (isDark ? "#374151" : "#d1d5db") : fgMuted} />
                <rect x={20 + i * 62} y="51" width="36" height="2.5" rx="1" fill={isMiddle ? (isDark ? "#374151" : "#d1d5db") : fgMuted} />
                <rect x={20 + i * 62} y="56" width="40" height="2.5" rx="1" fill={isMiddle ? (isDark ? "#374151" : "#d1d5db") : fgMuted} />
                <rect
                  x={20 + i * 62}
                  y="64"
                  width="42"
                  height="10"
                  rx="3"
                  fill={isMiddle ? (isDark ? "#0a0a0a" : "#ffffff") : "transparent"}
                  stroke={isMiddle ? "none" : border}
                  strokeWidth="0.5"
                />
              </g>
            )
          })}
        </svg>
      )

    case "footer":
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect x="14" y="12" width="36" height="5" rx="2" fill={fg} />
          <rect x="14" y="20" width="50" height="3" rx="1" fill={fgMuted} />
          <rect x="14" y="26" width="44" height="3" rx="1" fill={fgMuted} />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={84 + i * 38} y="12" width="28" height="3" rx="1" fill={fg} />
              {[0, 1, 2, 3].map((j) => (
                <rect key={j} x={84 + i * 38} y={20 + j * 8} width="24" height="2.5" rx="1" fill={fgMuted} />
              ))}
            </g>
          ))}
          <line x1="14" y1="58" x2="186" y2="58" stroke={border} strokeWidth="0.5" />
          <rect x="60" y="64" width="80" height="3" rx="1" fill={fgMuted} />
        </svg>
      )

    case "faq":
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect x="45" y="6" width="110" height="6" rx="2" fill={fg} />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x="30" y={22 + i * 17} width="80" height="4" rx="1.5" fill={fg} />
              <rect x="30" y={28 + i * 17} width="140" height="3" rx="1" fill={fgMuted} />
              {i < 3 && <line x1="30" y1={35 + i * 17} x2="170" y2={35 + i * 17} stroke={border} strokeWidth="0.5" />}
            </g>
          ))}
        </svg>
      )

    case "about":
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect x="14" y="10" width="70" height="6" rx="2" fill={fg} />
          <rect x="14" y="20" width="80" height="3" rx="1" fill={fgMuted} />
          <rect x="14" y="26" width="75" height="3" rx="1" fill={fgMuted} />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={110 + i * 28} y="10" width="22" height="28" rx="3" fill={cardBg} stroke={border} strokeWidth="0.5" />
              <circle cx={121 + i * 28} cy="20" r="5" fill={fgMuted} opacity="0.3" />
              <rect x={113 + i * 28} y="30" width="16" height="2.5" rx="1" fill={fg} />
            </g>
          ))}
          <rect x="14" y="46" width="40" height="3" rx="1" fill={fg} />
          <rect x="14" y="52" width="80" height="3" rx="1" fill={fgMuted} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={110 + i * 28} y="46" width="22" height="14" rx="2" fill={cardBg} stroke={border} strokeWidth="0.5" />
          ))}
        </svg>
      )

    case "content":
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect x="50" y="8" width="100" height="7" rx="2" fill={fg} />
          <rect x="30" y="20" width="60" height="50" rx="4" fill={cardBg} stroke={border} strokeWidth="0.5" />
          <rect x="36" y="26" width="48" height="3" rx="1" fill={fg} />
          <rect x="36" y="32" width="42" height="2.5" rx="1" fill={fgMuted} />
          <rect x="36" y="38" width="45" height="2.5" rx="1" fill={fgMuted} />
          <rect x="110" y="20" width="60" height="50" rx="4" fill={cardBg} stroke={border} strokeWidth="0.5" />
          <rect x="116" y="26" width="48" height="3" rx="1" fill={fg} />
          <rect x="116" y="32" width="42" height="2.5" rx="1" fill={fgMuted} />
          <rect x="116" y="38" width="45" height="2.5" rx="1" fill={fgMuted} />
        </svg>
      )

    case "contact":
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect x="55" y="8" width="90" height="6" rx="2" fill={fg} />
          <rect x="30" y="22" width="60" height="50" rx="4" fill={cardBg} stroke={border} strokeWidth="0.5" />
          <rect x="36" y="28" width="48" height="6" rx="2" fill={fgMuted} opacity="0.2" />
          <rect x="36" y="38" width="48" height="6" rx="2" fill={fgMuted} opacity="0.2" />
          <rect x="36" y="48" width="48" height="14" rx="2" fill={fgMuted} opacity="0.2" />
          <rect x="36" y="66" width="20" height="6" rx="2" fill={fg} opacity="0.6" />
          <rect x="110" y="28" width="60" height="3" rx="1" fill={fg} />
          <rect x="110" y="36" width="50" height="2.5" rx="1" fill={fgMuted} />
          <rect x="110" y="46" width="55" height="2.5" rx="1" fill={fgMuted} />
        </svg>
      )

    default:
      return (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect x="60" y="30" width="80" height="8" rx="3" fill={fg} />
          <rect x="65" y="44" width="70" height="4" rx="1.5" fill={fgMuted} />
        </svg>
      )
  }
}

// ---- Build merged category list ----

type MergedCategory = ComponentCategory | TemplateCategory | "all"

function buildMergedCategories(): { key: MergedCategory; label: string }[] {
  // Start with "all", then merge unique categories from both sources
  const catMap = new Map<string, string>()
  catMap.set("all", "All")

  for (const cat of COMPONENT_CATEGORIES) {
    if (cat.key !== "all") catMap.set(cat.key, cat.label)
  }
  for (const cat of TEMPLATE_CATEGORIES) {
    if (cat.key !== "all" && !catMap.has(cat.key)) {
      catMap.set(cat.key, cat.label)
    }
  }

  return Array.from(catMap.entries()).map(([key, label]) => ({
    key: key as MergedCategory,
    label,
  }))
}

const MERGED_CATEGORIES = buildMergedCategories()

// ---- Build unified block list ----

function buildUnifiedBlocks(): UnifiedBlock[] {
  const blocks: UnifiedBlock[] = []

  // Add components
  for (const comp of COMPONENT_LIBRARY) {
    blocks.push({
      id: comp.id,
      name: comp.name,
      description: comp.description,
      category: comp.category,
      source: "component",
      wireframe: WIREFRAMES[comp.id],
    })
  }

  // Add templates
  for (const tmpl of STARTER_TEMPLATES) {
    blocks.push({
      id: tmpl.id,
      name: tmpl.name,
      description: tmpl.description,
      category: tmpl.category,
      source: "template",
    })
  }

  return blocks
}

const UNIFIED_BLOCKS = buildUnifiedBlocks()

// ---- Category counts ----

function getCategoryCounts(): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const b of UNIFIED_BLOCKS) {
    counts[b.category] = (counts[b.category] || 0) + 1
  }
  return counts
}

// ============================================================
// BlocksPanel Component
// ============================================================

export function BlocksPanel() {
  const { pushHistory, applyTemplate, insertComponentInstance, deleteComponent } = useEditorStore()
  const savedComponents = useEditorStore((s) => s.savedComponents)
  const [activeCategory, setActiveCategory] = useState<MergedCategory>("all")
  const [activeTab, setActiveTab] = useState<"library" | "saved">("library")
  const [searchQuery, setSearchQuery] = useState("")
  const [variant, setVariant] = useState<TemplateVariant>("light")
  const [aiDialogOpen, setAiDialogOpen] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const categoryCounts = useMemo(getCategoryCounts, [])

  const filtered = useMemo(() => {
    let list = UNIFIED_BLOCKS

    // Category filter
    if (activeCategory !== "all") {
      list = list.filter((b) => b.category === activeCategory)
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.description.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q)
      )
    }

    return list
  }, [activeCategory, searchQuery])

  // ---- Insert handlers ----

  const handleInsertComponent = useCallback(
    (componentId: string) => {
      const component = COMPONENT_LIBRARY.find((c) => c.id === componentId)
      if (!component) return

      let { nodes: newNodes, rootNodeIds: newRootIds } = buildComponentNodes(component)

      // Apply dark palette transformation if dark variant selected
      if (variant === "dark") {
        newNodes = makeDarkNodes(newNodes)
      }

      pushHistory()

      const store = useEditorStore.getState()
      const mergedNodes: Record<string, EditorNode> = { ...store.nodes, ...newNodes }
      const mergedRootIds = [...store.rootNodeIds, ...newRootIds]

      const doc: PageDocument = {
        version: 2,
        rootNodeIds: mergedRootIds,
        nodes: mergedNodes,
      }
      applyTemplate(doc)
    },
    [variant, pushHistory, applyTemplate]
  )

  const handleInsertTemplate = useCallback(
    (templateId: string) => {
      const template = STARTER_TEMPLATES.find((t) => t.id === templateId)
      if (!template) return

      const { nodes: newNodes, rootNodeIds: newRootIds } = buildTemplateNodes(template, variant)

      pushHistory()

      const store = useEditorStore.getState()
      const mergedNodes: Record<string, EditorNode> = { ...store.nodes, ...newNodes }
      const mergedRootIds = [...store.rootNodeIds, ...newRootIds]

      const doc: PageDocument = {
        version: 2,
        rootNodeIds: mergedRootIds,
        nodes: mergedNodes,
      }
      applyTemplate(doc)
    },
    [variant, pushHistory, applyTemplate]
  )

  const handleInsertBlock = useCallback(
    (block: UnifiedBlock) => {
      if (block.source === "component") {
        handleInsertComponent(block.id)
      } else {
        handleInsertTemplate(block.id)
      }
    },
    [handleInsertComponent, handleInsertTemplate]
  )

  return (
    <div className="flex h-full flex-col">
      {/* Header + AI Generate */}
      <div className="border-b border-border/30 p-2 space-y-2">
        {/* AI Page Generator button */}
        <button
          onClick={() => setAiDialogOpen(true)}
          className={cn(
            "w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg",
            "bg-gradient-to-r from-violet-500 to-purple-600 text-white",
            "hover:from-violet-600 hover:to-purple-700",
            "text-[11px] font-medium shadow-sm",
            "transition-all active:scale-[0.98]"
          )}
        >
          <Sparkles className="h-3.5 w-3.5" />
          Generate with AI
        </button>

        {/* Sub-tabs: Library / Saved / Import */}
        <div className="flex gap-1">
          <button
            onClick={() => setActiveTab("library")}
            className={cn(
              "px-3 py-1.5 rounded-md text-[11px] font-medium transition-colors",
              activeTab === "library"
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            )}
          >
            Library
            <span className="ml-1 text-[9px] opacity-60">{UNIFIED_BLOCKS.length}</span>
          </button>
          <button
            onClick={() => setActiveTab("saved")}
            className={cn(
              "px-3 py-1.5 rounded-md text-[11px] font-medium transition-colors",
              activeTab === "saved"
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            )}
          >
            Saved
            {savedComponents.length > 0 && (
              <span className="ml-1 text-[9px] opacity-60">{savedComponents.length}</span>
            )}
          </button>
        </div>

        {/* Library tab controls: search, variant toggle, category pills */}
        {activeTab === "library" && (
          <>
            {/* Search input */}
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground/50" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search blocks..."
                className="w-full h-7 pl-7 pr-7 rounded-md border border-border/40 bg-background text-[11px] placeholder:text-muted-foreground/40 focus:border-primary/50 focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => { setSearchQuery(""); searchInputRef.current?.focus() }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground/50 hover:text-foreground"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {/* Light / Dark toggle */}
            <div className="flex items-center gap-1 bg-muted/50 rounded-md p-0.5">
              <button
                onClick={() => setVariant("light")}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded text-xs font-medium transition-colors",
                  variant === "light"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Sun className="h-3 w-3" />
                Light
              </button>
              <button
                onClick={() => setVariant("dark")}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded text-xs font-medium transition-colors",
                  variant === "dark"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Moon className="h-3 w-3" />
                Dark
              </button>
            </div>

            {/* Category pills with counts */}
            <div className="flex flex-wrap gap-1">
              {MERGED_CATEGORIES.map((cat) => {
                const count = cat.key === "all" ? UNIFIED_BLOCKS.length : (categoryCounts[cat.key] || 0)
                if (cat.key !== "all" && count === 0) return null
                return (
                  <button
                    key={cat.key}
                    onClick={() => setActiveCategory(cat.key)}
                    className={cn(
                      "px-2 py-0.5 rounded-md text-[10px] font-medium transition-colors inline-flex items-center gap-1",
                      activeCategory === cat.key
                        ? "bg-foreground text-background"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    )}
                  >
                    {cat.label}
                    <span className={cn(
                      "text-[8px]",
                      activeCategory === cat.key ? "opacity-60" : "opacity-40"
                    )}>
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>
          </>
        )}
      </div>

      <AiPageGenerator open={aiDialogOpen} onOpenChange={setAiDialogOpen} />

      {activeTab === "library" ? (
        /* Unified block grid */
        <ScrollArea className="flex-1">
          <div className="p-3 grid grid-cols-1 gap-2">
            {filtered.length === 0 ? (
              <div className="py-8 text-center text-[11px] text-muted-foreground/60">
                No blocks match &ldquo;{searchQuery}&rdquo;
              </div>
            ) : (
              filtered.map((block) => (
                <BlockCard
                  key={block.id}
                  block={block}
                  variant={variant}
                  onInsert={() => handleInsertBlock(block)}
                />
              ))
            )}
          </div>
        </ScrollArea>
      ) : (
        /* Saved components */
        <ScrollArea className="flex-1">
          <div className="p-3 space-y-2">
            {savedComponents.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <Component className="h-8 w-8 mx-auto text-muted-foreground/30" />
                <div className="text-[11px] text-muted-foreground/60">
                  No saved components yet
                </div>
                <div className="text-[9px] text-muted-foreground/40 max-w-[180px] mx-auto">
                  Save your own components by right-clicking an element and selecting &ldquo;Save as Component&rdquo;
                </div>
              </div>
            ) : (
              savedComponents.map((comp) => (
                <div
                  key={comp.id}
                  className={cn(
                    "group flex items-center gap-2.5 rounded-lg border border-border/40 bg-card/50 px-3 py-2.5 transition-all",
                    "hover:border-border hover:bg-card hover:shadow-sm"
                  )}
                >
                  <div className="flex-shrink-0 h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center">
                    <Component className="h-4 w-4 text-primary/70" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-medium text-foreground/90 truncate">
                        {comp.name}
                      </span>
                      {comp.category && (
                        <span className="text-[8px] px-1.5 py-0.5 rounded bg-muted/50 text-muted-foreground/60 capitalize flex-shrink-0">
                          {comp.category}
                        </span>
                      )}
                    </div>
                    {comp.description && (
                      <div className="text-[9px] text-muted-foreground/60 mt-0.5 truncate">
                        {comp.description}
                      </div>
                    )}
                    <div className="text-[8px] text-muted-foreground/40 mt-0.5">
                      {Object.keys(comp.nodes).length} node{Object.keys(comp.nodes).length !== 1 ? "s" : ""}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => insertComponentInstance(comp.id, null)}
                      className="px-2 py-1 rounded text-[10px] font-medium bg-foreground text-background hover:bg-foreground/90 transition-colors"
                    >
                      Insert
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete component "${comp.name}"?`)) {
                          deleteComponent(comp.id)
                        }
                      }}
                      className="p-1 rounded text-muted-foreground/50 hover:text-destructive hover:bg-destructive/10 transition-colors"
                      title="Delete component"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      )}
    </div>
  )
}

// ---- Block Card (renders either component wireframe or template SVG) ----

function BlockCard({
  block,
  variant,
  onInsert,
}: {
  block: UnifiedBlock
  variant: TemplateVariant
  onInsert: () => void
}) {
  const isTemplate = block.source === "template"
  const isDark = variant === "dark"
  const template = isTemplate ? STARTER_TEMPLATES.find((t) => t.id === block.id) : null

  return (
    <button
      onClick={onInsert}
      className={cn(
        "w-full rounded-lg border transition-all text-left group",
        "hover:border-foreground/20 hover:shadow-md",
        "active:scale-[0.98]",
        "border-border/40 bg-card/50 overflow-hidden"
      )}
    >
      {/* Preview area — unified height for both components and templates */}
      <div
        className={cn(
          "relative h-20 rounded-t-lg overflow-hidden flex items-center justify-center transition-colors",
          isDark ? "bg-[#0a0a0a]" : "bg-[#f9fafb]",
          !isTemplate && (isDark
            ? "text-gray-300"
            : "text-gray-600")
        )}
      >
        {isTemplate && template ? (
          <TemplatePreview template={template} variant={variant} />
        ) : (
          <div className="w-full h-full px-3 py-2 flex items-center justify-center">
            {block.wireframe || (
              <svg viewBox="0 0 200 50" className="w-full h-full">
                <rect x="10" y="5" width="180" height="40" rx="4" fill="currentColor" opacity="0.06" />
                <rect x="30" y="15" width="60" height="6" rx="1" fill="currentColor" opacity="0.15" />
                <rect x="30" y="25" width="80" height="4" rx="1" fill="currentColor" opacity="0.1" />
                <rect x="30" y="33" width="40" height="8" rx="3" fill="currentColor" opacity="0.2" />
              </svg>
            )}
          </div>
        )}
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/5 transition-colors flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-medium bg-foreground text-background px-3 py-1.5 rounded-full flex items-center gap-1">
            Insert <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="px-3 pb-2.5 pt-1 text-left border-t border-border/30">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-medium text-foreground/90">
            {block.name}
          </span>
          <span className="text-[8px] px-1.5 py-0.5 rounded bg-muted/50 text-muted-foreground/60 capitalize">
            {block.category}
          </span>
          {isTemplate && (
            <span className="text-[7px] px-1 py-0.5 rounded bg-violet-500/10 text-violet-500/70 font-medium">
              TEMPLATE
            </span>
          )}
        </div>
        <div className="text-[9px] text-muted-foreground mt-0.5">
          {block.description}
        </div>
      </div>
    </button>
  )
}
