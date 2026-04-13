"use client"

import { useState, useEffect, useCallback } from "react"
import type { EditorNode, NavMenuItem } from "@/types/editor-nodes"
import { CollapsibleSection, CompactInput, SegmentedControl, SliderInput, StyleRow, ColorSwatch } from "./shared"
import { ImagePickerField } from "@/components/editor/shared/image-picker"
import { LinkPicker } from "@/components/editor/link-picker"
import { useEditorStore } from "@/stores/editor-store"
import { Sparkles, Loader2, Plus, Trash2, GripVertical, ChevronDown, ChevronUp, HelpCircle } from "lucide-react"
import type { FormField, DataSource } from "@/types/editor-nodes"
import { getVariablesForType, type TemplateType, type ElementType } from "@/lib/template-variables"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

interface ElementPropsEditorProps {
  node: EditorNode
  updateProp: (key: string, value: unknown) => void
  pushHistory: () => void
}

function AIGenerateButton({ currentText, onGenerate }: { currentText: string; onGenerate: (text: string) => void }) {
  const [loading, setLoading] = useState(false)
  const [prompt, setPrompt] = useState("")
  const [showPrompt, setShowPrompt] = useState(false)

  const handleGenerate = async () => {
    if (!prompt.trim()) return
    setLoading(true)
    try {
      const languageCode = useEditorStore.getState().languageCode || "en"
      const res = await fetch("/api/ai/generate-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim(), currentText, language: languageCode }),
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      if (data.text) {
        onGenerate(data.text)
        setPrompt("")
        setShowPrompt(false)
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false)
    }
  }

  if (!showPrompt) {
    return (
      <button
        type="button"
        onClick={() => setShowPrompt(true)}
        className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors mt-1"
      >
        <Sparkles className="h-3 w-3" />
        Generate with AI
      </button>
    )
  }

  return (
    <div className="mt-1 space-y-1">
      <div className="flex gap-1">
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
          placeholder="Describe what you want..."
          className="h-6 flex-1 rounded-md border border-border/50 bg-muted/50 px-1.5 text-[10px] focus:outline-none focus:ring-1 focus:ring-ring/30"
          autoFocus
        />
        <button
          onClick={handleGenerate}
          disabled={loading || !prompt.trim()}
          className="h-6 px-2 rounded-md bg-foreground text-background text-[10px] font-medium disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : "Go"}
        </button>
      </div>
      <button
        onClick={() => setShowPrompt(false)}
        className="text-[9px] text-muted-foreground hover:text-foreground"
      >
        Cancel
      </button>
    </div>
  )
}

function getTemplateType(pageId: string | null): TemplateType | null {
  if (!pageId) return null
  const match = pageId.match(/^template-(\w+)$/)
  return match ? (match[1] as TemplateType) : null
}

function VariableBindingPicker({ node, updateProp, pushHistory, elementType }: ElementPropsEditorProps & { elementType: ElementType }) {
  const pageId = useEditorStore((s) => s.pageId)
  const templateType = getTemplateType(pageId)
  if (!templateType) return null

  const variables = getVariablesForType(templateType, elementType)
  if (variables.length === 0) return null

  const currentBinding = (node.props.variableBinding as string) || ""

  return (
    <CollapsibleSection title="Variable Dynamique" defaultOpen={!!currentBinding}>
      <StyleRow label="Binding">
        <select
          value={currentBinding}
          onChange={(e) => { pushHistory(); updateProp("variableBinding", e.target.value || undefined) }}
          className="w-full rounded-md border border-border bg-background px-2 py-1 text-[11px] focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">None (static)</option>
          {variables.map((v) => (
            <option key={v.key} value={v.key}>
              {`{${v.key}}`} — {v.label}
            </option>
          ))}
        </select>
      </StyleRow>
      {currentBinding && (
        <StyleRow label="Format">
          <CompactInput
            value={(node.props.variableFormat as string) || ""}
            onChange={(e) => updateProp("variableFormat", e.target.value || undefined)}
            onBlur={pushHistory}
            placeholder="ex: date:fr, truncate:100"
          />
        </StyleRow>
      )}
      {currentBinding && (
        <p className="text-[10px] text-muted-foreground mt-1 px-1">
          In public mode, content will be replaced with the dynamic value.
        </p>
      )}
    </CollapsibleSection>
  )
}

export function ElementPropsEditor({ node, updateProp, pushHistory }: ElementPropsEditorProps) {
  const type = node.type

  if (type === "heading") {
    return (
      <>
        <CollapsibleSection title="Heading" defaultOpen={true}>
          <StyleRow label="Level">
            <SegmentedControl
              value={(node.props.level as string) || "h2"}
              onChange={(v) => { pushHistory(); updateProp("level", v) }}
              options={[
                { value: "h1", label: "H1" },
                { value: "h2", label: "H2" },
                { value: "h3", label: "H3" },
                { value: "h4", label: "H4" },
                { value: "h5", label: "H5" },
                { value: "h6", label: "H6" },
              ]}
            />
          </StyleRow>
          <StyleRow label="Text">
            <CompactInput
              value={(node.props.text as string) || ""}
              onChange={(e) => updateProp("text", e.target.value)}
              onBlur={pushHistory}
            />
          </StyleRow>
          <AIGenerateButton
            currentText={(node.props.text as string) || ""}
            onGenerate={(text) => { pushHistory(); updateProp("text", text) }}
          />
        </CollapsibleSection>
        <VariableBindingPicker node={node} updateProp={updateProp} pushHistory={pushHistory} elementType="heading" />
      </>
    )
  }

  if (type === "text") {
    const siteId = useEditorStore.getState().siteId
    return (
      <>
        <CollapsibleSection title="Text" defaultOpen={true}>
          <textarea
            value={(node.props.text as string) || ""}
            onChange={(e) => updateProp("text", e.target.value)}
            onBlur={pushHistory}
            className="w-full rounded-md border border-border bg-background px-2 py-1.5 text-[11px] min-h-[60px] resize-y focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="Enter text..."
          />
          <AIGenerateButton
            currentText={(node.props.text as string) || ""}
            onGenerate={(text) => { pushHistory(); updateProp("text", text) }}
          />
          <StyleRow label="Link">
            <LinkPicker
              value={(node.props.href as string) || ""}
              onChange={(href) => { pushHistory(); updateProp("href", href) }}
              siteId={siteId || undefined}
              showPagePicker={!!siteId}
            />
          </StyleRow>
          {node.props.href && (
            <StyleRow label="Target">
              <SegmentedControl
                value={(node.props.target as string) || "_self"}
                onChange={(v) => { pushHistory(); updateProp("target", v) }}
                options={[
                  { value: "_self", label: "Same" },
                  { value: "_blank", label: "New" },
                ]}
              />
            </StyleRow>
          )}
        </CollapsibleSection>
        <VariableBindingPicker node={node} updateProp={updateProp} pushHistory={pushHistory} elementType="text" />
      </>
    )
  }

  if (type === "image") {
    const siteId = useEditorStore.getState().siteId
    return (
      <>
        <CollapsibleSection title="Image" defaultOpen={true}>
          <ImagePickerField
            value={(node.props.src as string) || ""}
            onChange={(url) => { pushHistory(); updateProp("src", url) }}
            label="Image"
            placeholder="Select or upload"
          />
          <StyleRow label="Alt">
            <CompactInput
              value={(node.props.alt as string) || ""}
              onChange={(e) => updateProp("alt", e.target.value)}
              onBlur={pushHistory}
              placeholder="Description"
            />
          </StyleRow>
          <StyleRow label="Fit">
            <SegmentedControl
              value={(node.props.objectFit as string) || "cover"}
              onChange={(v) => { pushHistory(); updateProp("objectFit", v) }}
              options={[
                { value: "cover", label: "Cover" },
                { value: "contain", label: "Contain" },
                { value: "fill", label: "Fill" },
                { value: "none", label: "None" },
              ]}
            />
          </StyleRow>
          <StyleRow label="Height">
            <SliderInput
              value={parseInt(String(node.styles.height || "0").replace("px", ""), 10) || 0}
              min={0}
              max={400}
              step={1}
              suffix="px"
              onChange={(v) => {
                const { updateNodeStyles } = useEditorStore.getState()
                updateNodeStyles(node.id, { height: v > 0 ? `${v}px` : undefined as unknown as string })
              }}
              onCommit={pushHistory}
            />
          </StyleRow>
          <StyleRow label="Link">
            <LinkPicker
              value={(node.props.href as string) || ""}
              onChange={(href) => { pushHistory(); updateProp("href", href) }}
              siteId={siteId || undefined}
              showPagePicker={!!siteId}
            />
          </StyleRow>
          {node.props.href && (
            <StyleRow label="Target">
              <SegmentedControl
                value={(node.props.target as string) || "_self"}
                onChange={(v) => { pushHistory(); updateProp("target", v) }}
                options={[
                  { value: "_self", label: "Same" },
                  { value: "_blank", label: "New" },
                ]}
              />
            </StyleRow>
          )}
        </CollapsibleSection>
        <VariableBindingPicker node={node} updateProp={updateProp} pushHistory={pushHistory} elementType="image" />
      </>
    )
  }

  if (type === "button") {
    const siteId = useEditorStore.getState().siteId
    return (
      <>
        <CollapsibleSection title="Button" defaultOpen={true}>
          <StyleRow label="Text">
            <CompactInput
              value={(node.props.text as string) || ""}
              onChange={(e) => updateProp("text", e.target.value)}
              onBlur={pushHistory}
            />
          </StyleRow>
          <StyleRow label="Link">
            <LinkPicker
              value={(node.props.href as string) || ""}
              onChange={(href) => { pushHistory(); updateProp("href", href) }}
              siteId={siteId || undefined}
              showPagePicker={!!siteId}
            />
          </StyleRow>
          <StyleRow label="Variant">
            <SegmentedControl
              value={(node.props.variant as string) || "primary"}
              onChange={(v) => { pushHistory(); updateProp("variant", v) }}
              options={[
                { value: "primary", label: "Prim" },
                { value: "secondary", label: "Sec" },
                { value: "outline", label: "Out" },
                { value: "ghost", label: "Ghost" },
              ]}
            />
          </StyleRow>
          <StyleRow label="Size">
            <SegmentedControl
              value={(node.props.size as string) || "md"}
              onChange={(v) => { pushHistory(); updateProp("size", v) }}
              options={[
                { value: "sm", label: "S" },
                { value: "md", label: "M" },
                { value: "lg", label: "L" },
              ]}
            />
          </StyleRow>
        </CollapsibleSection>
        <VariableBindingPicker node={node} updateProp={updateProp} pushHistory={pushHistory} elementType="button" />
      </>
    )
  }

  if (type === "icon") {
    return (
      <CollapsibleSection title="Icon" defaultOpen={true}>
        <StyleRow label="Name">
          <CompactInput
            value={(node.props.iconName as string) || ""}
            onChange={(e) => updateProp("iconName", e.target.value)}
            onBlur={pushHistory}
            placeholder="star"
          />
        </StyleRow>
        <StyleRow label="Size">
          <SliderInput
            value={Number(node.props.iconSize || 24)}
            onChange={(v) => { pushHistory(); updateProp("iconSize", v) }}
            min={12} max={120} step={1} suffix="px"
          />
        </StyleRow>
      </CollapsibleSection>
    )
  }

  if (type === "video") {
    const detectVideoType = (url: string) => {
      if (url.includes("gumlet")) return "gumlet"
      if (url.includes("vimeo.com")) return "vimeo"
      if (url.includes("youtube.com") || url.includes("youtu.be")) return "youtube"
      return null
    }
    return (
      <CollapsibleSection title="Video" defaultOpen={true}>
        <StyleRow label="URL">
          <CompactInput
            value={(node.props.videoUrl as string) || ""}
            onChange={(e) => {
              const url = e.target.value
              updateProp("videoUrl", url)
              const detected = detectVideoType(url)
              if (detected) updateProp("videoType", detected)
            }}
            onBlur={pushHistory}
            placeholder="YouTube, Vimeo or Gumlet URL"
          />
        </StyleRow>
        <StyleRow label="Type">
          <SegmentedControl
            value={(node.props.videoType as string) || "youtube"}
            onChange={(v) => { pushHistory(); updateProp("videoType", v) }}
            options={[
              { value: "youtube", label: "YT" },
              { value: "vimeo", label: "Vim" },
              { value: "html5", label: "HTML5" },
              { value: "gumlet", label: "Gumlet" },
            ]}
          />
        </StyleRow>
        <ImagePickerField
          value={(node.props.posterImage as string) || ""}
          onChange={(url) => { pushHistory(); updateProp("posterImage", url) }}
          label="Poster"
          placeholder="Video thumbnail"
        />
      </CollapsibleSection>
    )
  }

  if (type === "spacer") {
    return (
      <CollapsibleSection title="Spacer" defaultOpen={true}>
        <StyleRow label="Height">
          <SliderInput
            value={parseInt(String(node.props.spacerHeight || "48px").replace("px", ""), 10) || 48}
            onChange={(v) => { pushHistory(); updateProp("spacerHeight", `${v}px`) }}
            min={0} max={500} step={4} suffix="px"
          />
        </StyleRow>
      </CollapsibleSection>
    )
  }

  if (type === "columns") {
    return (
      <>
        <CollapsibleSection title="Columns" defaultOpen={true}>
          <StyleRow label="Layout">
            <SegmentedControl
              value={(node.props.columnsLayout as string) || "1fr 1fr"}
              onChange={(v) => {
                pushHistory()
                updateProp("columnsLayout", v)
                useEditorStore.getState().updateNodeStyles(node.id, { gridTemplateColumns: v })
              }}
              options={[
                { value: "1fr 1fr", label: "1:1" },
                { value: "1fr 2fr", label: "1:2" },
                { value: "2fr 1fr", label: "2:1" },
                { value: "1fr 1fr 1fr", label: "1:1:1" },
              ]}
            />
          </StyleRow>
        </CollapsibleSection>
        <QueryLoopSection node={node} updateProp={updateProp} pushHistory={pushHistory} />
      </>
    )
  }

  if (type === "section") {
    return (
      <>
        <CollapsibleSection title="Frame" defaultOpen={true}>
          <StyleRow label="Overlay">
            <CompactInput
              type="number"
              value={String(node.props.backgroundOverlay || 0)}
              onChange={(e) => updateProp("backgroundOverlay", Number(e.target.value))}
              onBlur={pushHistory}
              placeholder="0"
              suffix="%"
            />
          </StyleRow>
          <StyleRow label="Pattern">
            <SegmentedControl
              value={(node.props.backgroundPattern as string) || "none"}
              onChange={(v) => { pushHistory(); updateProp("backgroundPattern", v) }}
              options={[
                { value: "none", label: "None" },
                { value: "dots", label: "Dots" },
                { value: "grid", label: "Grid" },
                { value: "diagonal", label: "Diag" },
              ]}
            />
          </StyleRow>
        </CollapsibleSection>
        <VariableBindingPicker node={node} updateProp={updateProp} pushHistory={pushHistory} elementType="section" />
      </>
    )
  }

  if (type === "link-block") {
    const siteId = useEditorStore.getState().siteId
    return (
      <CollapsibleSection title="Link" defaultOpen={true}>
        <StyleRow label="Link">
          <LinkPicker
            value={(node.props.href as string) || ""}
            onChange={(href) => { pushHistory(); updateProp("href", href) }}
            siteId={siteId || undefined}
            showPagePicker={!!siteId}
          />
        </StyleRow>
        <StyleRow label="Target">
          <SegmentedControl
            value={(node.props.target as string) || "_self"}
            onChange={(v) => { pushHistory(); updateProp("target", v) }}
            options={[
              { value: "_self", label: "Same" },
              { value: "_blank", label: "New" },
            ]}
          />
        </StyleRow>
      </CollapsibleSection>
    )
  }

  if (type === "marquee") {
    return (
      <>
        <CollapsibleSection title="Marquee" defaultOpen={true}>
          <StyleRow label="Speed">
            <SliderInput
              value={parseInt(String(node.props.marqueeSpeed || "30s").replace("s", ""), 10) || 30}
              onChange={(v) => { pushHistory(); updateProp("marqueeSpeed", `${v}s`) }}
              min={1} max={60} step={1} suffix="s"
            />
          </StyleRow>
          <StyleRow label="Direction">
            <SegmentedControl
              value={(node.props.marqueeDirection as string) || "left"}
              onChange={(v) => { pushHistory(); updateProp("marqueeDirection", v) }}
              options={[
                { value: "left", label: "Left" },
                { value: "right", label: "Right" },
              ]}
            />
          </StyleRow>
          <StyleRow label="Gap">
            <SliderInput
              value={parseInt(String(node.props.marqueeGap || "24px").replace("px", ""), 10) || 24}
              onChange={(v) => { pushHistory(); updateProp("marqueeGap", `${v}px`) }}
              min={0} max={100} step={2} suffix="px"
            />
          </StyleRow>
          <StyleRow label="Pause">
            <SegmentedControl
              value={node.props.marqueePauseOnHover !== false ? "yes" : "no"}
              onChange={(v) => { pushHistory(); updateProp("marqueePauseOnHover", v === "yes") }}
              options={[
                { value: "yes", label: "On hover" },
                { value: "no", label: "Never" },
              ]}
            />
          </StyleRow>
          <StyleRow label="Fade">
            <SegmentedControl
              value={node.props.marqueeFade ? "yes" : "no"}
              onChange={(v) => { pushHistory(); updateProp("marqueeFade", v === "yes") }}
              options={[
                { value: "no", label: "Off" },
                { value: "yes", label: "On" },
              ]}
            />
          </StyleRow>
          {node.props.marqueeFade && (
            <StyleRow label="Fade W">
              <CompactInput
                value={(node.props.marqueeFadeWidth as string) || "60px"}
                onChange={(e) => updateProp("marqueeFadeWidth", e.target.value)}
                onBlur={pushHistory}
                placeholder="60px"
              />
            </StyleRow>
          )}
        </CollapsibleSection>
        <QueryLoopSection node={node} updateProp={updateProp} pushHistory={pushHistory} />
      </>
    )
  }

  // Card style controls shared by blog-list, portfolio-grid, services-list
  const cardStyleControls = (
    <CollapsibleSection title="Card Style" defaultOpen={false}>
      <StyleRow label="Style">
        <select
          value={(node.props.cardStyle as string) || "bordered"}
          onChange={(e) => { pushHistory(); updateProp("cardStyle", e.target.value) }}
          className="w-full rounded-md border border-border bg-background px-2 py-1 text-[11px] focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="bordered">Bordure</option>
          <option value="minimal">Minimal</option>
          <option value="shadow">Ombre</option>
          <option value="overlay">Overlay</option>
          <option value="horizontal">Horizontal</option>
          <option value="glass">Glass</option>
        </select>
      </StyleRow>
      <StyleRow label="Ratio">
        <SegmentedControl
          value={(node.props.cardAspectRatio as string) || "16/9"}
          onChange={(v) => { pushHistory(); updateProp("cardAspectRatio", v) }}
          options={[
            { value: "16/9", label: "16:9" },
            { value: "4/3", label: "4:3" },
            { value: "1/1", label: "1:1" },
            { value: "auto", label: "Auto" },
          ]}
        />
      </StyleRow>
      <StyleRow label="Radius">
        <SegmentedControl
          value={(node.props.cardBorderRadius as string) || "lg"}
          onChange={(v) => { pushHistory(); updateProp("cardBorderRadius", v) }}
          options={[
            { value: "none", label: "0" },
            { value: "sm", label: "S" },
            { value: "md", label: "M" },
            { value: "lg", label: "L" },
          ]}
        />
      </StyleRow>
      <StyleRow label="Border">
        <SegmentedControl
          value={(node.props.cardBorderWidth as string) || "1"}
          onChange={(v) => { pushHistory(); updateProp("cardBorderWidth", v) }}
          options={[
            { value: "0", label: "None" },
            { value: "1", label: "1px" },
            { value: "2", label: "2px" },
          ]}
        />
      </StyleRow>
      <StyleRow label="Title">
        <SegmentedControl
          value={(node.props.titleSize as string) || "base"}
          onChange={(v) => { pushHistory(); updateProp("titleSize", v) }}
          options={[
            { value: "sm", label: "S" },
            { value: "base", label: "M" },
            { value: "lg", label: "L" },
            { value: "xl", label: "XL" },
          ]}
        />
      </StyleRow>
      <StyleRow label="Card BG">
        <CompactInput
          value={(node.props.cardBgColor as string) || ""}
          onChange={(e) => updateProp("cardBgColor", e.target.value)}
          onBlur={pushHistory}
          placeholder="inherit"
        />
      </StyleRow>
    </CollapsibleSection>
  )

  if (type === "blog-list") {
    return (
      <>
        <CollapsibleSection title="Blog List" defaultOpen={true}>
          <StyleRow label="Layout">
            <SegmentedControl
              value={(node.props.blogLayout as string) || "grid"}
              onChange={(v) => { pushHistory(); updateProp("blogLayout", v) }}
              options={[
                { value: "grid", label: "Grid" },
                { value: "list", label: "List" },
                { value: "full", label: "Full" },
              ]}
            />
          </StyleRow>
          <StyleRow label="Limit">
            <CompactInput
              type="number"
              value={String(node.props.blogLimit || 6)}
              onChange={(e) => updateProp("blogLimit", Number(e.target.value))}
              onBlur={pushHistory}
            />
          </StyleRow>
          <StyleRow label="Image">
            <SegmentedControl
              value={node.props.blogShowImage !== false ? "yes" : "no"}
              onChange={(v) => { pushHistory(); updateProp("blogShowImage", v === "yes") }}
              options={[
                { value: "yes", label: "Show" },
                { value: "no", label: "Hide" },
              ]}
            />
          </StyleRow>
          <StyleRow label="Excerpt">
            <SegmentedControl
              value={node.props.blogShowExcerpt !== false ? "yes" : "no"}
              onChange={(v) => { pushHistory(); updateProp("blogShowExcerpt", v === "yes") }}
              options={[
                { value: "yes", label: "Show" },
                { value: "no", label: "Hide" },
              ]}
            />
          </StyleRow>
          <StyleRow label="Date">
            <SegmentedControl
              value={node.props.blogShowDate !== false ? "yes" : "no"}
              onChange={(v) => { pushHistory(); updateProp("blogShowDate", v === "yes") }}
              options={[
                { value: "yes", label: "Show" },
                { value: "no", label: "Hide" },
              ]}
            />
          </StyleRow>
          <StyleRow label="Sort">
            <SegmentedControl
              value={(node.props.blogSort as string) || "newest"}
              onChange={(v) => { pushHistory(); updateProp("blogSort", v) }}
              options={[
                { value: "newest", label: "New" },
                { value: "oldest", label: "Old" },
                { value: "title-asc", label: "A-Z" },
                { value: "random", label: "Random" },
              ]}
            />
          </StyleRow>
          <StyleRow label="Category">
            <CompactInput
              value={(node.props.blogCategory as string) || ""}
              onChange={(e) => updateProp("blogCategory", e.target.value)}
              onBlur={pushHistory}
              placeholder="All categories"
            />
          </StyleRow>
          <StyleRow label="Featured">
            <SegmentedControl
              value={node.props.blogFeatured === true ? "yes" : "no"}
              onChange={(v) => { pushHistory(); updateProp("blogFeatured", v === "yes") }}
              options={[
                { value: "no", label: "All" },
                { value: "yes", label: "Featured" },
              ]}
            />
          </StyleRow>
        </CollapsibleSection>
        {cardStyleControls}
      </>
    )
  }

  if (type === "portfolio-grid") {
    return (
      <>
      <CollapsibleSection title="Portfolio" defaultOpen={true}>
        <StyleRow label="Layout">
          <SegmentedControl
            value={(node.props.portfolioLayout as string) || "grid"}
            onChange={(v) => { pushHistory(); updateProp("portfolioLayout", v) }}
            options={[
              { value: "grid", label: "Grid" },
              { value: "carousel", label: "Carousel" },
              { value: "full", label: "Full" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Limit">
          <CompactInput
            type="number"
            value={String(node.props.portfolioLimit || 6)}
            onChange={(e) => updateProp("portfolioLimit", Number(e.target.value))}
            onBlur={pushHistory}
          />
        </StyleRow>
        <StyleRow label="Descr.">
          <SegmentedControl
            value={node.props.portfolioShowDescription !== false ? "yes" : "no"}
            onChange={(v) => { pushHistory(); updateProp("portfolioShowDescription", v === "yes") }}
            options={[
              { value: "yes", label: "Show" },
              { value: "no", label: "Hide" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Sort">
          <SegmentedControl
            value={(node.props.portfolioSort as string) || "manual"}
            onChange={(v) => { pushHistory(); updateProp("portfolioSort", v) }}
            options={[
              { value: "manual", label: "Manual" },
              { value: "newest", label: "New" },
              { value: "title-asc", label: "A-Z" },
              { value: "random", label: "Random" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Category">
          <CompactInput
            value={(node.props.portfolioCategory as string) || ""}
            onChange={(e) => updateProp("portfolioCategory", e.target.value)}
            onBlur={pushHistory}
            placeholder="All categories"
          />
        </StyleRow>
        <StyleRow label="Featured">
          <SegmentedControl
            value={node.props.portfolioFeatured === true ? "yes" : "no"}
            onChange={(v) => { pushHistory(); updateProp("portfolioFeatured", v === "yes") }}
            options={[
              { value: "no", label: "All" },
              { value: "yes", label: "Featured" },
            ]}
          />
        </StyleRow>
      </CollapsibleSection>
      {cardStyleControls}
      </>
    )
  }

  if (type === "services-list") {
    const isDynamic = node.props.servicesDynamic !== false
    const items = (node.props.serviceItems as { id: string; title: string; description: string; icon?: string }[]) || []
    return (
      <>
      <CollapsibleSection title="Services" defaultOpen={true}>
        <StyleRow label="Source">
          <SegmentedControl
            value={isDynamic ? "dynamic" : "static"}
            onChange={(v) => { pushHistory(); updateProp("servicesDynamic", v === "dynamic") }}
            options={[
              { value: "dynamic", label: "Dynamic" },
              { value: "static", label: "Static" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Layout">
          <SegmentedControl
            value={(node.props.servicesLayout as string) || "grid"}
            onChange={(v) => { pushHistory(); updateProp("servicesLayout", v) }}
            options={[
              { value: "grid", label: "Grid" },
              { value: "list", label: "List" },
              { value: "cards", label: "Cards" },
            ]}
          />
        </StyleRow>
        {isDynamic ? (
          <>
            <StyleRow label="Limit">
              <CompactInput
                type="number"
                value={String(node.props.servicesLimit || 6)}
                onChange={(e) => updateProp("servicesLimit", Number(e.target.value))}
                onBlur={pushHistory}
              />
            </StyleRow>
            <StyleRow label="Sort">
              <SegmentedControl
                value={(node.props.servicesSort as string) || "manual"}
                onChange={(v) => { pushHistory(); updateProp("servicesSort", v) }}
                options={[
                  { value: "manual", label: "Manual" },
                  { value: "newest", label: "New" },
                  { value: "title-asc", label: "A-Z" },
                  { value: "random", label: "Random" },
                ]}
              />
            </StyleRow>
            <StyleRow label="Category">
              <CompactInput
                value={(node.props.servicesCategory as string) || ""}
                onChange={(e) => updateProp("servicesCategory", e.target.value)}
                onBlur={pushHistory}
                placeholder="All categories"
              />
            </StyleRow>
            <StyleRow label="Featured">
              <SegmentedControl
                value={node.props.servicesFeatured === true ? "yes" : "no"}
                onChange={(v) => { pushHistory(); updateProp("servicesFeatured", v === "yes") }}
                options={[
                  { value: "no", label: "All" },
                  { value: "yes", label: "Featured" },
                ]}
              />
            </StyleRow>
            <StyleRow label="Images">
              <SegmentedControl
                value={node.props.servicesShowImage === true ? "yes" : "no"}
                onChange={(v) => { pushHistory(); updateProp("servicesShowImage", v === "yes") }}
                options={[
                  { value: "no", label: "Hide" },
                  { value: "yes", label: "Show" },
                ]}
              />
            </StyleRow>
            <StyleRow label="Icons">
              <SegmentedControl
                value={node.props.servicesShowIcon !== false ? "yes" : "no"}
                onChange={(v) => { pushHistory(); updateProp("servicesShowIcon", v === "yes") }}
                options={[
                  { value: "yes", label: "Show" },
                  { value: "no", label: "Hide" },
                ]}
              />
            </StyleRow>
          </>
        ) : (
          <div className="space-y-2 mt-2">
            <span className="text-[10px] font-medium text-muted-foreground">Items</span>
            {items.map((item, i) => (
              <div key={item.id} className="rounded-md border border-border/50 bg-muted/30 p-1.5 space-y-1">
                <div className="flex items-center gap-1">
                  <span className="text-[10px] font-medium truncate flex-1">{item.title}</span>
                  <button type="button" onClick={() => {
                    pushHistory()
                    updateProp("serviceItems", items.filter((_, idx) => idx !== i))
                  }} className="p-0.5 text-muted-foreground hover:text-red-500">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
                <StyleRow label="Title">
                  <CompactInput
                    value={item.title}
                    onChange={(e) => {
                      const updated = [...items]
                      updated[i] = { ...updated[i], title: e.target.value }
                      updateProp("serviceItems", updated)
                    }}
                    onBlur={pushHistory}
                  />
                </StyleRow>
                <StyleRow label="Desc">
                  <CompactInput
                    value={item.description}
                    onChange={(e) => {
                      const updated = [...items]
                      updated[i] = { ...updated[i], description: e.target.value }
                      updateProp("serviceItems", updated)
                    }}
                    onBlur={pushHistory}
                  />
                </StyleRow>
                <StyleRow label="Icon">
                  <CompactInput
                    value={item.icon || ""}
                    onChange={(e) => {
                      const updated = [...items]
                      updated[i] = { ...updated[i], icon: e.target.value }
                      updateProp("serviceItems", updated)
                    }}
                    onBlur={pushHistory}
                    placeholder="palette"
                  />
                </StyleRow>
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                pushHistory()
                const id = crypto.randomUUID().slice(0, 8)
                updateProp("serviceItems", [...items, { id, title: "New Service", description: "Description here.", icon: "star" }])
              }}
              className="flex w-full items-center justify-center gap-1 rounded-md border border-dashed border-border/60 py-1.5 text-[10px] text-muted-foreground hover:text-foreground hover:border-border transition-colors"
            >
              <Plus className="h-3 w-3" />
              Add service
            </button>
          </div>
        )}
      </CollapsibleSection>
      {cardStyleControls}
      </>
    )
  }

  if (type === "code-embed") {
    return (
      <CollapsibleSection title="Code Embed" defaultOpen={true}>
        <textarea
          value={(node.props.codeContent as string) || ""}
          onChange={(e) => updateProp("codeContent", e.target.value)}
          onBlur={pushHistory}
          className="w-full rounded-md border border-border bg-muted/50 px-2 py-1.5 text-[11px] font-mono min-h-[120px] resize-y focus:outline-none focus:ring-1 focus:ring-primary"
          placeholder="<div>Your HTML here...</div>"
          spellCheck={false}
        />
        <div className="flex items-center gap-1 mt-1">
          <span className="text-[9px] text-muted-foreground">Supports HTML, CSS &lt;style&gt;, and inline scripts</span>
        </div>
      </CollapsibleSection>
    )
  }

  if (type === "navbar") {
    return <NavbarPropsEditor node={node} updateProp={updateProp} pushHistory={pushHistory} />
  }

  if (type === "note") {
    return (
      <CollapsibleSection title="Note" defaultOpen={true}>
        <textarea
          value={(node.props.noteText as string) || ""}
          onChange={(e) => updateProp("noteText", e.target.value)}
          onBlur={pushHistory}
          className="w-full rounded-md border border-border bg-background px-2 py-1.5 text-[11px] min-h-[60px] resize-y focus:outline-none focus:ring-1 focus:ring-primary"
          placeholder="Add a note..."
        />
        <StyleRow label="Color">
          <SegmentedControl
            value={(node.props.noteColor as string) || "yellow"}
            onChange={(v) => { pushHistory(); updateProp("noteColor", v) }}
            options={[
              { value: "yellow", label: "Yellow" },
              { value: "blue", label: "Blue" },
              { value: "green", label: "Green" },
              { value: "pink", label: "Pink" },
            ]}
          />
        </StyleRow>
      </CollapsibleSection>
    )
  }

  if (type === "locale-selector") {
    const languages = (node.props.localeLanguages as { code: string; label: string }[]) || []
    return (
      <CollapsibleSection title="Language Selector" defaultOpen={true}>
        <StyleRow label="Style">
          <SegmentedControl
            value={(node.props.localeStyle as string) || "dropdown"}
            onChange={(v) => { pushHistory(); updateProp("localeStyle", v) }}
            options={[
              { value: "dropdown", label: "Dropdown" },
              { value: "pills", label: "Pills" },
              { value: "flags", label: "Codes" },
            ]}
          />
        </StyleRow>
        <div className="space-y-1 mt-2">
          <span className="text-[10px] font-medium text-muted-foreground">Languages</span>
          {languages.map((lang, i) => (
            <div key={i} className="flex items-center gap-1">
              <CompactInput
                value={lang.code}
                onChange={(e) => {
                  const updated = [...languages]
                  updated[i] = { ...updated[i], code: e.target.value }
                  updateProp("localeLanguages", updated)
                }}
                onBlur={pushHistory}
                placeholder="en"
                className="w-12"
              />
              <CompactInput
                value={lang.label}
                onChange={(e) => {
                  const updated = [...languages]
                  updated[i] = { ...updated[i], label: e.target.value }
                  updateProp("localeLanguages", updated)
                }}
                onBlur={pushHistory}
                placeholder="English"
                className="flex-1"
              />
              <button
                type="button"
                onClick={() => {
                  pushHistory()
                  updateProp("localeLanguages", languages.filter((_, idx) => idx !== i))
                }}
                className="p-0.5 text-muted-foreground hover:text-red-500"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              pushHistory()
              updateProp("localeLanguages", [...languages, { code: "", label: "" }])
            }}
            className="flex w-full items-center justify-center gap-1 rounded-md border border-dashed border-border/60 py-1.5 text-[10px] text-muted-foreground hover:text-foreground hover:border-border transition-colors"
          >
            <Plus className="h-3 w-3" />
            Add language
          </button>
        </div>
      </CollapsibleSection>
    )
  }

  if (type === "search-bar") {
    return (
      <CollapsibleSection title="Search Bar" defaultOpen={true}>
        <StyleRow label="Placeholder">
          <CompactInput
            value={(node.props.searchPlaceholder as string) || "Search..."}
            onChange={(e) => updateProp("searchPlaceholder", e.target.value)}
            onBlur={pushHistory}
            placeholder="Search..."
          />
        </StyleRow>
        <StyleRow label="Scope">
          <SegmentedControl
            value={(node.props.searchScope as string) || "all"}
            onChange={(v) => { pushHistory(); updateProp("searchScope", v) }}
            options={[
              { value: "all", label: "All" },
              { value: "pages", label: "Pages" },
              { value: "blog", label: "Blog" },
              { value: "portfolio", label: "Portfolio" },
              { value: "services", label: "Services" },
            ]}
          />
        </StyleRow>
      </CollapsibleSection>
    )
  }

  if (type === "cookie-banner") {
    return (
      <CollapsibleSection title="Cookie Banner" defaultOpen={true}>
        <div className="space-y-1">
          <span className="text-[10px] font-medium text-muted-foreground">Message</span>
          <textarea
            value={(node.props.cookieMessage as string) || ""}
            onChange={(e) => updateProp("cookieMessage", e.target.value)}
            onBlur={pushHistory}
            className="w-full rounded-md border border-border bg-background px-2 py-1.5 text-[11px] min-h-[50px] resize-y focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="Cookie consent message..."
          />
        </div>
        <StyleRow label="Accept">
          <CompactInput
            value={(node.props.cookieAcceptText as string) || "Accept"}
            onChange={(e) => updateProp("cookieAcceptText", e.target.value)}
            onBlur={pushHistory}
            placeholder="Accept"
          />
        </StyleRow>
        <StyleRow label="Decline">
          <CompactInput
            value={(node.props.cookieDeclineText as string) || "Decline"}
            onChange={(e) => updateProp("cookieDeclineText", e.target.value)}
            onBlur={pushHistory}
            placeholder="Decline"
          />
        </StyleRow>
        <StyleRow label="Position">
          <SegmentedControl
            value={(node.props.cookiePosition as string) || "bottom"}
            onChange={(v) => { pushHistory(); updateProp("cookiePosition", v) }}
            options={[
              { value: "bottom", label: "Bottom" },
              { value: "bottom-left", label: "Left" },
              { value: "bottom-right", label: "Right" },
              { value: "top", label: "Top" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Policy URL">
          <CompactInput
            value={(node.props.cookiePolicyUrl as string) || ""}
            onChange={(e) => updateProp("cookiePolicyUrl", e.target.value)}
            onBlur={pushHistory}
            placeholder="/privacy-policy"
          />
        </StyleRow>
      </CollapsibleSection>
    )
  }

  if (type === "counter") {
    return (
      <>
        <CollapsibleSection title="Counter" defaultOpen={true}>
          <StyleRow label="Target">
            <CompactInput
              type="number"
              value={String(node.props.counterTarget ?? 100)}
              onChange={(e) => updateProp("counterTarget", Number(e.target.value))}
              onBlur={pushHistory}
              placeholder="100"
            />
          </StyleRow>
          <StyleRow label="Duration">
            <CompactInput
              type="number"
              value={String(node.props.counterDuration ?? 2000)}
              onChange={(e) => updateProp("counterDuration", Number(e.target.value))}
              onBlur={pushHistory}
              placeholder="2000"
            />
          </StyleRow>
          <StyleRow label="Prefix">
            <CompactInput
              value={(node.props.counterPrefix as string) || ""}
              onChange={(e) => updateProp("counterPrefix", e.target.value)}
              onBlur={pushHistory}
              placeholder="$ or + ..."
            />
          </StyleRow>
          <StyleRow label="Suffix">
            <CompactInput
              value={(node.props.counterSuffix as string) || ""}
              onChange={(e) => updateProp("counterSuffix", e.target.value)}
              onBlur={pushHistory}
              placeholder="% or + ..."
            />
          </StyleRow>
        </CollapsibleSection>
        <VariableBindingPicker node={node} updateProp={updateProp} pushHistory={pushHistory} elementType="counter" />
      </>
    )
  }

  if (type === "social-icons") {
    return <SocialIconsPropsEditor node={node} updateProp={updateProp} pushHistory={pushHistory} />
  }

  if (type === "form") {
    return <FormPropsEditor node={node} updateProp={updateProp} pushHistory={pushHistory} />
  }

  // ---- Template Content Slot Elements ----

  if (type === "blog-content") {
    return (
      <CollapsibleSection title="Blog Content Sections" defaultOpen>
        <StyleRow label="Title">
          <SegmentedControl
            value={node.props.showBlogTitle !== false ? "yes" : "no"}
            onChange={(v) => { pushHistory(); updateProp("showBlogTitle", v === "yes") }}
            options={[
              { value: "no", label: "Off" },
              { value: "yes", label: "On" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Image">
          <SegmentedControl
            value={node.props.showBlogImage !== false ? "yes" : "no"}
            onChange={(v) => { pushHistory(); updateProp("showBlogImage", v === "yes") }}
            options={[
              { value: "no", label: "Off" },
              { value: "yes", label: "On" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Meta (date, author)">
          <SegmentedControl
            value={node.props.showBlogMeta !== false ? "yes" : "no"}
            onChange={(v) => { pushHistory(); updateProp("showBlogMeta", v === "yes") }}
            options={[
              { value: "no", label: "Off" },
              { value: "yes", label: "On" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Content">
          <SegmentedControl
            value={node.props.showBlogContent !== false ? "yes" : "no"}
            onChange={(v) => { pushHistory(); updateProp("showBlogContent", v === "yes") }}
            options={[
              { value: "no", label: "Off" },
              { value: "yes", label: "On" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Tags">
          <SegmentedControl
            value={node.props.showBlogTags !== false ? "yes" : "no"}
            onChange={(v) => { pushHistory(); updateProp("showBlogTags", v === "yes") }}
            options={[
              { value: "no", label: "Off" },
              { value: "yes", label: "On" },
            ]}
          />
        </StyleRow>
      </CollapsibleSection>
    )
  }

  if (type === "portfolio-content") {
    return (
      <CollapsibleSection title="Portfolio Content Sections" defaultOpen>
        <StyleRow label="Title">
          <SegmentedControl
            value={node.props.showPortfolioTitle !== false ? "yes" : "no"}
            onChange={(v) => { pushHistory(); updateProp("showPortfolioTitle", v === "yes") }}
            options={[
              { value: "no", label: "Off" },
              { value: "yes", label: "On" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Image">
          <SegmentedControl
            value={node.props.showPortfolioImage !== false ? "yes" : "no"}
            onChange={(v) => { pushHistory(); updateProp("showPortfolioImage", v === "yes") }}
            options={[
              { value: "no", label: "Off" },
              { value: "yes", label: "On" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Gallery">
          <SegmentedControl
            value={node.props.showPortfolioGallery !== false ? "yes" : "no"}
            onChange={(v) => { pushHistory(); updateProp("showPortfolioGallery", v === "yes") }}
            options={[
              { value: "no", label: "Off" },
              { value: "yes", label: "On" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Description">
          <SegmentedControl
            value={node.props.showPortfolioDescription !== false ? "yes" : "no"}
            onChange={(v) => { pushHistory(); updateProp("showPortfolioDescription", v === "yes") }}
            options={[
              { value: "no", label: "Off" },
              { value: "yes", label: "On" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Results">
          <SegmentedControl
            value={node.props.showPortfolioResults !== false ? "yes" : "no"}
            onChange={(v) => { pushHistory(); updateProp("showPortfolioResults", v === "yes") }}
            options={[
              { value: "no", label: "Off" },
              { value: "yes", label: "On" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Testimonial">
          <SegmentedControl
            value={node.props.showPortfolioTestimonial !== false ? "yes" : "no"}
            onChange={(v) => { pushHistory(); updateProp("showPortfolioTestimonial", v === "yes") }}
            options={[
              { value: "no", label: "Off" },
              { value: "yes", label: "On" },
            ]}
          />
        </StyleRow>
      </CollapsibleSection>
    )
  }

  if (type === "service-content") {
    return (
      <CollapsibleSection title="Service Content Sections" defaultOpen>
        <StyleRow label="Title">
          <SegmentedControl
            value={node.props.showServiceTitle !== false ? "yes" : "no"}
            onChange={(v) => { pushHistory(); updateProp("showServiceTitle", v === "yes") }}
            options={[
              { value: "no", label: "Off" },
              { value: "yes", label: "On" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Image">
          <SegmentedControl
            value={node.props.showServiceImage !== false ? "yes" : "no"}
            onChange={(v) => { pushHistory(); updateProp("showServiceImage", v === "yes") }}
            options={[
              { value: "no", label: "Off" },
              { value: "yes", label: "On" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Description">
          <SegmentedControl
            value={node.props.showServiceDescription !== false ? "yes" : "no"}
            onChange={(v) => { pushHistory(); updateProp("showServiceDescription", v === "yes") }}
            options={[
              { value: "no", label: "Off" },
              { value: "yes", label: "On" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Icon">
          <SegmentedControl
            value={node.props.showServiceIcon !== false ? "yes" : "no"}
            onChange={(v) => { pushHistory(); updateProp("showServiceIcon", v === "yes") }}
            options={[
              { value: "no", label: "Off" },
              { value: "yes", label: "On" },
            ]}
          />
        </StyleRow>
      </CollapsibleSection>
    )
  }

  if (type === "related-content") {
    return (
      <CollapsibleSection title="Related Content" defaultOpen>
        <StyleRow label="Model">
          <SegmentedControl
            value={(node.props.relatedModel as string) || "blog"}
            onChange={(v) => { pushHistory(); updateProp("relatedModel", v) }}
            options={[
              { value: "blog", label: "Blog" },
              { value: "portfolio", label: "Portfolio" },
              { value: "services", label: "Services" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Match By">
          <SegmentedControl
            value={(node.props.relatedBy as string) || "tags"}
            onChange={(v) => { pushHistory(); updateProp("relatedBy", v) }}
            options={[
              { value: "tags", label: "Tags" },
              { value: "category", label: "Category" },
              { value: "same-client", label: "Client" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Limit">
          <SliderInput
            value={typeof node.props.relatedLimit === "number" ? node.props.relatedLimit : 3}
            onChange={(v) => { pushHistory(); updateProp("relatedLimit", v) }}
            min={1}
            max={12}
            step={1}
          />
        </StyleRow>
        <StyleRow label="Layout">
          <SegmentedControl
            value={(node.props.relatedLayout as string) || "grid"}
            onChange={(v) => { pushHistory(); updateProp("relatedLayout", v) }}
            options={[
              { value: "grid", label: "Grid" },
              { value: "list", label: "List" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Show Image">
          <SegmentedControl
            value={node.props.relatedShowImage !== false ? "yes" : "no"}
            onChange={(v) => { pushHistory(); updateProp("relatedShowImage", v === "yes") }}
            options={[
              { value: "no", label: "Off" },
              { value: "yes", label: "On" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Show Excerpt">
          <SegmentedControl
            value={node.props.relatedShowExcerpt !== false ? "yes" : "no"}
            onChange={(v) => { pushHistory(); updateProp("relatedShowExcerpt", v === "yes") }}
            options={[
              { value: "no", label: "Off" },
              { value: "yes", label: "On" },
            ]}
          />
        </StyleRow>
      </CollapsibleSection>
    )
  }

  // Grid/Flex: gallery lightbox toggle + query loop
  if (type === "grid" || type === "flex") {
    return (
      <>
        <QueryLoopSection node={node} updateProp={updateProp} pushHistory={pushHistory} />
        <CollapsibleSection title="Galerie" defaultOpen={!!node.props.galleryLightbox}>
          <StyleRow label="Lightbox">
            <SegmentedControl
              value={node.props.galleryLightbox ? "on" : "off"}
              onChange={(v) => { pushHistory(); updateProp("galleryLightbox", v === "on") }}
              options={[
                { value: "off", label: "Off" },
                { value: "on", label: "On" },
              ]}
            />
          </StyleRow>
          {!!node.props.galleryLightbox && (
            <p className="text-[10px] text-muted-foreground mt-1 px-1">
              Clicking on a child image will open a navigable lightbox.
            </p>
          )}
          {type === "grid" && (
            <>
              <StyleRow label="Slideshow">
                <SegmentedControl
                  value={node.props.gallerySlideshow ? "on" : "off"}
                  onChange={(v) => { pushHistory(); updateProp("gallerySlideshow", v === "on") }}
                  options={[
                    { value: "off", label: "Off" },
                    { value: "on", label: "On" },
                  ]}
                />
              </StyleRow>
              {!!node.props.gallerySlideshow && (
                <>
                  <StyleRow label="Interval (s)">
                    <SliderInput
                      value={parseInt(String(node.props.slideshowInterval || "5"), 10)}
                      onChange={(v) => { pushHistory(); updateProp("slideshowInterval", String(v)) }}
                      min={1} max={15} step={1} suffix="s"
                    />
                  </StyleRow>
                  <p className="text-[10px] text-muted-foreground mt-1 px-1">
                    En mode public, la grille devient un diaporama avec navigation.
                  </p>
                </>
              )}
            </>
          )}
        </CollapsibleSection>
        <DropdownPropsSection node={node} updateProp={updateProp} pushHistory={pushHistory} />
      </>
    )
  }

  if (type === "accordion") {
    const items = (node.props.accordionItems as { id: string; title: string; content: string }[]) || []

    const updateItems = (newItems: typeof items) => {
      pushHistory()
      updateProp("accordionItems", newItems)
    }

    const addItem = () => {
      const id = crypto.randomUUID().slice(0, 8)
      updateItems([...items, { id, title: "Nouvel item", content: "Contenu..." }])
    }

    const removeItem = (itemId: string) => {
      updateItems(items.filter(i => i.id !== itemId))
    }

    const updateItem = (itemId: string, field: "title" | "content", value: string) => {
      updateItems(items.map(i => i.id === itemId ? { ...i, [field]: value } : i))
    }

    return (
      <>
      <CollapsibleSection title="Style" defaultOpen={true}>
        <StyleRow label="Variant">
          <SegmentedControl
            value={(node.props.accordionStyle as string) || "divider"}
            onChange={(v) => { pushHistory(); updateProp("accordionStyle", v) }}
            options={[
              { value: "divider", label: "Divider" },
              { value: "bordered", label: "Border" },
              { value: "separated", label: "Separ." },
              { value: "flush", label: "Flush" },
              { value: "highlight", label: "Highl." },
            ]}
          />
        </StyleRow>
      </CollapsibleSection>
      <CollapsibleSection title="Accordion" defaultOpen={true}>
        <div className="space-y-2">
          {items.map((item, idx) => (
            <div key={item.id} className="space-y-1.5 p-2 rounded-md bg-muted/30 border border-border/30">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-medium text-muted-foreground">Item {idx + 1}</span>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="p-0.5 rounded hover:bg-destructive/10 hover:text-destructive transition-colors"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
              <CompactInput
                value={item.title}
                onChange={(e) => updateItem(item.id, "title", e.target.value)}
                placeholder="Title"
              />
              <textarea
                value={item.content}
                onChange={(e) => updateItem(item.id, "content", e.target.value)}
                className="w-full rounded-md border border-border/50 bg-muted/50 px-1.5 py-1 text-[10px] min-h-[36px] resize-y focus:outline-none focus:ring-1 focus:ring-ring/30"
                placeholder="Contenu..."
              />
            </div>
          ))}
          <button
            type="button"
            onClick={addItem}
            className="flex items-center gap-1 w-full justify-center py-1.5 rounded-md border border-dashed border-border text-[10px] text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors"
          >
            <Plus className="h-3 w-3" /> Add an item
          </button>
        </div>
        <StyleRow label="Mode">
          <SegmentedControl
            value={node.props.accordionMultiple !== false ? "multi" : "single"}
            onChange={(v) => { pushHistory(); updateProp("accordionMultiple", v === "multi") }}
            options={[
              { value: "single", label: "Single" },
              { value: "multi", label: "Multiple" },
            ]}
          />
        </StyleRow>
      </CollapsibleSection>
      </>
    )
  }

  if (type === "tabs") {
    const items = (node.props.tabItems as { id: string; label: string; content: string }[]) || []

    const updateItems = (newItems: typeof items) => {
      pushHistory()
      updateProp("tabItems", newItems)
    }

    const addItem = () => {
      const id = crypto.randomUUID().slice(0, 8)
      updateItems([...items, { id, label: `Tab ${items.length + 1}`, content: "Contenu..." }])
    }

    const removeItem = (itemId: string) => {
      updateItems(items.filter(i => i.id !== itemId))
    }

    const updateItem = (itemId: string, field: "label" | "content", value: string) => {
      updateItems(items.map(i => i.id === itemId ? { ...i, [field]: value } : i))
    }

    return (
      <>
      <CollapsibleSection title="Style" defaultOpen={true}>
        <StyleRow label="Variant">
          <SegmentedControl
            value={(node.props.tabStyle as string) || "underline"}
            onChange={(v) => { pushHistory(); updateProp("tabStyle", v) }}
            options={[
              { value: "underline", label: "Under" },
              { value: "pill", label: "Pill" },
              { value: "boxed", label: "Boxed" },
              { value: "line", label: "Line" },
              { value: "minimal", label: "Min" },
            ]}
          />
        </StyleRow>
      </CollapsibleSection>
      <CollapsibleSection title="Tabs" defaultOpen={true}>
        <div className="space-y-2">
          {items.map((item, idx) => (
            <div key={item.id} className="space-y-1.5 p-2 rounded-md bg-muted/30 border border-border/30">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-medium text-muted-foreground">Tab {idx + 1}</span>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="p-0.5 rounded hover:bg-destructive/10 hover:text-destructive transition-colors"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
              <CompactInput
                value={item.label}
                onChange={(e) => updateItem(item.id, "label", e.target.value)}
                placeholder="Label"
              />
              <textarea
                value={item.content}
                onChange={(e) => updateItem(item.id, "content", e.target.value)}
                className="w-full rounded-md border border-border/50 bg-muted/50 px-1.5 py-1 text-[10px] min-h-[36px] resize-y focus:outline-none focus:ring-1 focus:ring-ring/30"
                placeholder="Contenu..."
              />
            </div>
          ))}
          <button
            type="button"
            onClick={addItem}
            className="flex items-center gap-1 w-full justify-center py-1.5 rounded-md border border-dashed border-border text-[10px] text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors"
          >
            <Plus className="h-3 w-3" /> Add a tab
          </button>
        </div>
      </CollapsibleSection>
      </>
    )
  }

  if (type === "gallery") {
    const galleryImages = (node.props.galleryImages as Array<{ src: string; alt?: string; caption?: string }>) || []
    const galleryMode = (node.props.galleryMode as string) || "slider"

    const addGalleryImage = () => {
      pushHistory()
      updateProp("galleryImages", [...galleryImages, { src: "", alt: "", caption: "" }])
    }

    const removeGalleryImage = (index: number) => {
      pushHistory()
      updateProp("galleryImages", galleryImages.filter((_, i) => i !== index))
    }

    const updateGalleryImage = (index: number, key: string, value: string) => {
      const updated = galleryImages.map((img, i) =>
        i === index ? { ...img, [key]: value } : img
      )
      updateProp("galleryImages", updated)
    }

    const moveGalleryImage = (from: number, to: number) => {
      if (to < 0 || to >= galleryImages.length) return
      pushHistory()
      const arr = [...galleryImages]
      const [moved] = arr.splice(from, 1)
      arr.splice(to, 0, moved)
      updateProp("galleryImages", arr)
    }

    const isSliderOrCarousel = galleryMode === "slider" || galleryMode === "carousel"

    return (
      <>
        <CollapsibleSection title="Gallery" defaultOpen={true}>
          <StyleRow label="Mode">
            <SegmentedControl
              value={galleryMode}
              onChange={(v) => { pushHistory(); updateProp("galleryMode", v) }}
              options={[
                { value: "slider", label: "Slider" },
                { value: "carousel", label: "Multi" },
                { value: "grid", label: "Grid" },
                { value: "masonry", label: "Masonry" },
              ]}
            />
          </StyleRow>

          <StyleRow label="Source">
            <SegmentedControl
              value={(node.props.querySource as string) || "manual"}
              onChange={(v) => { pushHistory(); updateProp("querySource", v) }}
              options={[
                { value: "manual", label: "Manual" },
                { value: "media-folder", label: "Folder" },
                { value: "portfolio", label: "Portfolio" },
                { value: "blog", label: "Blog" },
              ]}
            />
          </StyleRow>

          {(node.props.querySource as string) === "media-folder" && (
            <GalleryFolderSelector
              value={(node.props.queryFolder as string) || ""}
              onChange={(v) => { pushHistory(); updateProp("queryFolder", v) }}
            />
          )}

          {(node.props.querySource as string) !== "manual" && (node.props.querySource as string) && (
            <StyleRow label="Limit">
              <SliderInput
                value={(node.props.queryLimit as number) || 12}
                min={1} max={50} step={1}
                onChange={(v) => { pushHistory(); updateProp("queryLimit", v) }}
              />
            </StyleRow>
          )}

          <StyleRow label="Lightbox">
            <button
              type="button"
              onClick={() => { pushHistory(); updateProp("lightbox", !(node.props.lightbox !== false)) }}
              className={`h-6 px-2 rounded-md text-[10px] font-medium border transition-colors ${
                node.props.lightbox !== false
                  ? "bg-foreground text-background border-foreground"
                  : "bg-muted/50 text-muted-foreground border-border/50"
              }`}
            >
              {node.props.lightbox !== false ? "On" : "Off"}
            </button>
          </StyleRow>
        </CollapsibleSection>

        {/* Slider / Carousel options */}
        {isSliderOrCarousel && (
          <CollapsibleSection title="Slider Options" defaultOpen={true}>
            {galleryMode === "carousel" && (
              <StyleRow label="Per View">
                <SliderInput
                  value={(node.props.slidesPerView as number) || 3}
                  min={1} max={6} step={1}
                  onChange={(v) => { pushHistory(); updateProp("slidesPerView", v) }}
                />
              </StyleRow>
            )}

            {galleryMode === "carousel" && (
              <StyleRow label="Gap">
                <CompactInput
                  value={(node.props.slideGap as string) || "16px"}
                  onChange={(e) => updateProp("slideGap", e.target.value)}
                  onBlur={pushHistory}
                  placeholder="16px"
                />
              </StyleRow>
            )}

            <StyleRow label="Transition">
              <SegmentedControl
                value={(node.props.transition as string) || "slide"}
                onChange={(v) => { pushHistory(); updateProp("transition", v) }}
                options={[
                  { value: "slide", label: "Slide" },
                  { value: "fade", label: "Fade" },
                  { value: "zoom", label: "Zoom" },
                ]}
              />
            </StyleRow>

            <StyleRow label="Arrows">
              <button
                type="button"
                onClick={() => { pushHistory(); updateProp("showArrows", !(node.props.showArrows !== false)) }}
                className={`h-6 px-2 rounded-md text-[10px] font-medium border transition-colors ${
                  node.props.showArrows !== false
                    ? "bg-foreground text-background border-foreground"
                    : "bg-muted/50 text-muted-foreground border-border/50"
                }`}
              >
                {node.props.showArrows !== false ? "On" : "Off"}
              </button>
            </StyleRow>

            <StyleRow label="Dots">
              <button
                type="button"
                onClick={() => { pushHistory(); updateProp("showDots", !(node.props.showDots !== false)) }}
                className={`h-6 px-2 rounded-md text-[10px] font-medium border transition-colors ${
                  node.props.showDots !== false
                    ? "bg-foreground text-background border-foreground"
                    : "bg-muted/50 text-muted-foreground border-border/50"
                }`}
              >
                {node.props.showDots !== false ? "On" : "Off"}
              </button>
            </StyleRow>

            <StyleRow label="Thumbs">
              <button
                type="button"
                onClick={() => { pushHistory(); updateProp("showThumbnails", !(node.props.showThumbnails === true)) }}
                className={`h-6 px-2 rounded-md text-[10px] font-medium border transition-colors ${
                  node.props.showThumbnails === true
                    ? "bg-foreground text-background border-foreground"
                    : "bg-muted/50 text-muted-foreground border-border/50"
                }`}
              >
                {node.props.showThumbnails === true ? "On" : "Off"}
              </button>
            </StyleRow>

            {node.props.showThumbnails === true && (
              <StyleRow label="Pos">
                <SegmentedControl
                  value={(node.props.thumbnailPosition as string) || "bottom"}
                  onChange={(v) => { pushHistory(); updateProp("thumbnailPosition", v) }}
                  options={[
                    { value: "bottom", label: "Bottom" },
                    { value: "left", label: "Left" },
                    { value: "right", label: "Right" },
                  ]}
                />
              </StyleRow>
            )}

            <StyleRow label="Loop">
              <button
                type="button"
                onClick={() => { pushHistory(); updateProp("loop", !(node.props.loop !== false)) }}
                className={`h-6 px-2 rounded-md text-[10px] font-medium border transition-colors ${
                  node.props.loop !== false
                    ? "bg-foreground text-background border-foreground"
                    : "bg-muted/50 text-muted-foreground border-border/50"
                }`}
              >
                {node.props.loop !== false ? "On" : "Off"}
              </button>
            </StyleRow>

            <StyleRow label="Auto">
              <button
                type="button"
                onClick={() => { pushHistory(); updateProp("autoSlide", !(node.props.autoSlide === true)) }}
                className={`h-6 px-2 rounded-md text-[10px] font-medium border transition-colors ${
                  node.props.autoSlide === true
                    ? "bg-foreground text-background border-foreground"
                    : "bg-muted/50 text-muted-foreground border-border/50"
                }`}
              >
                {node.props.autoSlide === true ? "On" : "Off"}
              </button>
            </StyleRow>

            {node.props.autoSlide === true && (
              <>
                <StyleRow label="Interval">
                  <SliderInput
                    value={(node.props.autoSlideInterval as number) || 4000}
                    min={1000} max={10000} step={500} suffix="ms"
                    onChange={(v) => { pushHistory(); updateProp("autoSlideInterval", v) }}
                  />
                </StyleRow>
                <StyleRow label="Pause">
                  <button
                    type="button"
                    onClick={() => { pushHistory(); updateProp("pauseOnHover", !(node.props.pauseOnHover !== false)) }}
                    className={`h-6 px-2 rounded-md text-[10px] font-medium border transition-colors ${
                      node.props.pauseOnHover !== false
                        ? "bg-foreground text-background border-foreground"
                        : "bg-muted/50 text-muted-foreground border-border/50"
                    }`}
                  >
                    {node.props.pauseOnHover !== false ? "On Hover" : "Off"}
                  </button>
                </StyleRow>
              </>
            )}
          </CollapsibleSection>
        )}

        {/* Grid / Masonry options */}
        {(galleryMode === "grid" || galleryMode === "masonry") && (
          <CollapsibleSection title="Grid Options" defaultOpen={true}>
            <StyleRow label="Columns">
              <SliderInput
                value={(node.props.gridColumns as number) || 3}
                min={1} max={6} step={1}
                onChange={(v) => { pushHistory(); updateProp("gridColumns", v) }}
              />
            </StyleRow>
            <StyleRow label="Gap">
              <CompactInput
                value={(node.props.gridGap as string) || "8px"}
                onChange={(e) => updateProp("gridGap", e.target.value)}
                onBlur={pushHistory}
                placeholder="8px"
              />
            </StyleRow>
          </CollapsibleSection>
        )}

        {/* Image list editor */}
        {((node.props.querySource as string) || "manual") === "manual" && (
          <CollapsibleSection title="Images" defaultOpen={true}>
            <div className="space-y-2">
              {galleryImages.map((img, i) => (
                <div key={i} className="rounded-lg border border-border/50 bg-muted/20 p-2 space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] text-muted-foreground font-medium">#{i + 1}</span>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => moveGalleryImage(i, i - 1)}
                        disabled={i === 0}
                        className="p-0.5 rounded hover:bg-muted disabled:opacity-30 text-muted-foreground"
                        title="Move up"
                      >
                        <ChevronUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveGalleryImage(i, i + 1)}
                        disabled={i === galleryImages.length - 1}
                        className="p-0.5 rounded hover:bg-muted disabled:opacity-30 text-muted-foreground"
                        title="Move down"
                      >
                        <ChevronDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeGalleryImage(i)}
                        className="p-0.5 rounded hover:bg-red-50 text-muted-foreground hover:text-red-500"
                        title="Remove"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <ImagePickerField
                    value={img.src || ""}
                    onChange={(url) => { pushHistory(); updateGalleryImage(i, "src", url) }}
                    label=""
                    placeholder="Image URL"
                  />
                  <CompactInput
                    value={img.alt || ""}
                    onChange={(e) => updateGalleryImage(i, "alt", e.target.value)}
                    onBlur={pushHistory}
                    placeholder="Alt text"
                  />
                  <CompactInput
                    value={img.caption || ""}
                    onChange={(e) => updateGalleryImage(i, "caption", e.target.value)}
                    onBlur={pushHistory}
                    placeholder="Caption (optional)"
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={addGalleryImage}
              className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors w-full justify-center py-1.5 border border-dashed border-border/50 rounded-md hover:bg-muted/30"
            >
              <Plus className="h-3 w-3" />
              Add Image
            </button>
          </CollapsibleSection>
        )}
      </>
    )
  }

  if (type === "lottie") {
    return (
      <CollapsibleSection title="Lottie Animation" defaultOpen={true}>
        <StyleRow label="URL">
          <CompactInput
            value={(node.props.lottieUrl as string) || ""}
            onChange={(e) => updateProp("lottieUrl", e.target.value)}
            onBlur={pushHistory}
            placeholder="https://assets.lottiefiles.com/..."
          />
        </StyleRow>
        <StyleRow label="Loop">
          <button
            type="button"
            onClick={() => { pushHistory(); updateProp("lottieLoop", !(node.props.lottieLoop !== false)) }}
            className={`h-6 px-2 rounded-md text-[10px] font-medium border transition-colors ${
              node.props.lottieLoop !== false
                ? "bg-foreground text-background border-foreground"
                : "bg-muted/50 text-muted-foreground border-border/50"
            }`}
          >
            {node.props.lottieLoop !== false ? "On" : "Off"}
          </button>
        </StyleRow>
        <StyleRow label="Autoplay">
          <button
            type="button"
            onClick={() => { pushHistory(); updateProp("lottieAutoplay", !(node.props.lottieAutoplay !== false)) }}
            className={`h-6 px-2 rounded-md text-[10px] font-medium border transition-colors ${
              node.props.lottieAutoplay !== false
                ? "bg-foreground text-background border-foreground"
                : "bg-muted/50 text-muted-foreground border-border/50"
            }`}
          >
            {node.props.lottieAutoplay !== false ? "On" : "Off"}
          </button>
        </StyleRow>
        <StyleRow label="Speed">
          <SliderInput
            value={typeof node.props.lottieSpeed === "number" ? node.props.lottieSpeed : 1}
            min={0.1}
            max={3}
            step={0.1}
            onChange={(v) => { pushHistory(); updateProp("lottieSpeed", v) }}
          />
        </StyleRow>
      </CollapsibleSection>
    )
  }

  // For non-handled types, still show dropdown props if applicable
  return <DropdownPropsSection node={node} updateProp={updateProp} pushHistory={pushHistory} />
}

// ---- Query Loop Documentation Dialog ----

function QueryLoopHelpDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="p-0.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          title="Query Loop documentation"
          onClick={(e) => e.stopPropagation()}
        >
          <HelpCircle className="size-3" />
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Query Loop - Documentation</DialogTitle>
        </DialogHeader>
        <div className="space-y-5 text-sm text-foreground/90">
          {/* What is a Query Loop */}
          <section>
            <h3 className="text-sm font-semibold mb-1.5">What is a Query Loop?</h3>
            <p className="text-muted-foreground text-[13px] leading-relaxed">
              A Query Loop dynamically fetches and displays content from your site&apos;s database.
              Instead of manually adding content, it automatically pulls items from a chosen collection
              (blog posts, portfolio projects, services, testimonials, FAQ).
            </p>
          </section>

          {/* Available Collections */}
          <section>
            <h3 className="text-sm font-semibold mb-2">Available Collections</h3>
            <div className="space-y-3">
              <div>
                <h4 className="text-[13px] font-medium">Blog Posts <code className="text-[11px] bg-muted px-1 py-0.5 rounded">blog</code></h4>
                <p className="text-muted-foreground text-[12px] mt-0.5">
                  Fields: <code className="text-[11px] bg-muted px-1 py-0.5 rounded">title</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">slug</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">excerpt</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">content</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">featuredImage</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">category</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">author</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">publishedAt</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">isPublished</code>
                </p>
              </div>
              <div>
                <h4 className="text-[13px] font-medium">Portfolio Projects <code className="text-[11px] bg-muted px-1 py-0.5 rounded">portfolio</code></h4>
                <p className="text-muted-foreground text-[12px] mt-0.5">
                  Fields: <code className="text-[11px] bg-muted px-1 py-0.5 rounded">title</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">slug</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">clientName</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">shortDescription</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">description</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">featuredImage</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">category</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">technologies</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">projectUrl</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">isPublished</code>
                </p>
              </div>
              <div>
                <h4 className="text-[13px] font-medium">Services <code className="text-[11px] bg-muted px-1 py-0.5 rounded">service</code></h4>
                <p className="text-muted-foreground text-[12px] mt-0.5">
                  Fields: <code className="text-[11px] bg-muted px-1 py-0.5 rounded">title</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">slug</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">shortDescription</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">description</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">icon</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">featuredImage</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">price</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">isPublished</code>
                </p>
              </div>
              <div>
                <h4 className="text-[13px] font-medium">Testimonials <code className="text-[11px] bg-muted px-1 py-0.5 rounded">testimonial</code></h4>
                <p className="text-muted-foreground text-[12px] mt-0.5">
                  Fields: <code className="text-[11px] bg-muted px-1 py-0.5 rounded">personName</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">role</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">company</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">quote</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">avatar</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">rating</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">isPublished</code>
                </p>
              </div>
              <div>
                <h4 className="text-[13px] font-medium">FAQ <code className="text-[11px] bg-muted px-1 py-0.5 rounded">faq</code></h4>
                <p className="text-muted-foreground text-[12px] mt-0.5">
                  Fields: <code className="text-[11px] bg-muted px-1 py-0.5 rounded">question</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">answer</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">category</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">sortOrder</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">isPublished</code>
                </p>
              </div>
            </div>
          </section>

          {/* How to Use */}
          <section>
            <h3 className="text-sm font-semibold mb-1.5">How to Use</h3>
            <ol className="list-decimal list-inside space-y-1 text-muted-foreground text-[13px]">
              <li><span className="font-medium text-foreground/90">Select a container element</span> (flex, grid, or columns)</li>
              <li><span className="font-medium text-foreground/90">Enable Query Loop</span> in the element props</li>
              <li><span className="font-medium text-foreground/90">Choose a collection</span> from the dropdown</li>
              <li><span className="font-medium text-foreground/90">Set the limit</span> -- how many items to display</li>
              <li><span className="font-medium text-foreground/90">Design the first child</span> -- it becomes the template for all items</li>
              <li><span className="font-medium text-foreground/90">Bind variables</span> -- use {"{{title}}"}, {"{{featuredImage}}"}, etc. in text and image elements</li>
            </ol>
          </section>

          {/* Variable Binding */}
          <section>
            <h3 className="text-sm font-semibold mb-1.5">Variable Binding</h3>
            <p className="text-muted-foreground text-[13px] mb-2">
              In child elements, use double curly braces to insert dynamic data:
            </p>
            <ul className="space-y-1 text-muted-foreground text-[13px]">
              <li><span className="font-medium text-foreground/90">Text elements:</span> <code className="text-[11px] bg-muted px-1 py-0.5 rounded">{"{{title}}"}</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">{"{{excerpt}}"}</code>, <code className="text-[11px] bg-muted px-1 py-0.5 rounded">{"{{personName}}"}</code></li>
              <li><span className="font-medium text-foreground/90">Image elements:</span> Set src to <code className="text-[11px] bg-muted px-1 py-0.5 rounded">{"{{featuredImage}}"}</code> or <code className="text-[11px] bg-muted px-1 py-0.5 rounded">{"{{avatar}}"}</code></li>
              <li><span className="font-medium text-foreground/90">Links:</span> Set href to <code className="text-[11px] bg-muted px-1 py-0.5 rounded">{"/blog/{{slug}}"}</code> or <code className="text-[11px] bg-muted px-1 py-0.5 rounded">{"/portfolio/{{slug}}"}</code></li>
            </ul>
          </section>

          {/* Filtering & Sorting */}
          <section>
            <h3 className="text-sm font-semibold mb-1.5">Filtering & Sorting</h3>
            <ul className="space-y-1 text-muted-foreground text-[13px]">
              <li><span className="font-medium text-foreground/90">Filter by published:</span> Only shows published items by default</li>
              <li><span className="font-medium text-foreground/90">Category filter:</span> Filter by specific category</li>
              <li><span className="font-medium text-foreground/90">Sort by:</span> date (newest first), title (A-Z), or custom order</li>
              <li><span className="font-medium text-foreground/90">Limit:</span> Control how many items appear (default: 6)</li>
            </ul>
          </section>

          {/* Example */}
          <section className="bg-muted/50 rounded-lg p-3 border border-border/50">
            <h3 className="text-sm font-semibold mb-1.5">Example: Display Latest 3 Blog Posts</h3>
            <ol className="list-decimal list-inside space-y-1 text-muted-foreground text-[13px]">
              <li>Add a Grid element (3 columns)</li>
              <li>Enable Query Loop, then select &quot;Blog Posts&quot;</li>
              <li>Set limit to 3</li>
              <li>Inside, add an Image (src: <code className="text-[11px] bg-muted px-1 py-0.5 rounded">{"{{featuredImage}}"}</code>)</li>
              <li>Add a Heading (text: <code className="text-[11px] bg-muted px-1 py-0.5 rounded">{"{{title}}"}</code>)</li>
              <li>Add a Text (text: <code className="text-[11px] bg-muted px-1 py-0.5 rounded">{"{{excerpt}}"}</code>)</li>
              <li>The grid will repeat this layout for each post</li>
            </ol>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ---- Query Loop Section ----
// Allows containers (grid, flex, columns, marquee) to fetch dynamic data and
// repeat their first child for each item. Like Bricks Builder's Query Loop.

function QueryLoopSection({ node, updateProp, pushHistory }: ElementPropsEditorProps) {
  const ds = (node.props.dataSource as DataSource) || { type: "static" }
  const isDynamic = ds.type === "dynamic"

  const updateDS = (patch: Partial<DataSource>) => {
    pushHistory()
    updateProp("dataSource", { ...ds, ...patch })
  }

  return (
    <CollapsibleSection title="Query Loop" defaultOpen={isDynamic} action={<QueryLoopHelpDialog />}>
      <StyleRow label="Source">
        <SegmentedControl
          value={ds.type || "static"}
          onChange={(v) => updateDS({ type: v as "static" | "dynamic" })}
          options={[
            { value: "static", label: "Static" },
            { value: "dynamic", label: "Dynamic" },
          ]}
        />
      </StyleRow>
      {isDynamic && (
        <>
          <StyleRow label="Model">
            <select
              value={ds.model || "blog"}
              onChange={(e) => updateDS({ model: e.target.value as DataSource["model"] })}
              className="h-6 w-full rounded-md border border-border/50 bg-muted/50 px-1.5 text-[11px] focus:outline-none focus:ring-1 focus:ring-ring/30"
            >
              <option value="blog">Blog</option>
              <option value="portfolio">Portfolio</option>
              <option value="services">Services</option>
              <option value="testimonials">Testimonials</option>
              <option value="faq">FAQ</option>
              <option value="media">Media</option>
            </select>
          </StyleRow>
          <StyleRow label="Limit">
            <SliderInput
              value={ds.limit || 6}
              min={1}
              max={50}
              step={1}
              onChange={(v) => updateDS({ limit: v })}
            />
          </StyleRow>
          {ds.model === "media" && (
            <StyleRow label="Folder">
              <CompactInput
                value={ds.folder || ""}
                onChange={(e) => updateDS({ folder: e.target.value })}
                onBlur={pushHistory}
                placeholder="logos"
              />
            </StyleRow>
          )}
          {ds.model !== "media" && (
            <>
              <StyleRow label="Sort">
                <select
                  value={ds.sortBy || "newest"}
                  onChange={(e) => updateDS({ sortBy: e.target.value as DataSource["sortBy"] })}
                  className="h-6 w-full rounded-md border border-border/50 bg-muted/50 px-1.5 text-[11px] focus:outline-none focus:ring-1 focus:ring-ring/30"
                >
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="title-asc">Title A-Z</option>
                  <option value="title-desc">Title Z-A</option>
                  <option value="random">Random</option>
                </select>
              </StyleRow>
              <StyleRow label="Category">
                <CompactInput
                  value={ds.category || ""}
                  onChange={(e) => updateDS({ category: e.target.value })}
                  onBlur={pushHistory}
                  placeholder="All"
                />
              </StyleRow>
              <StyleRow label="Featured">
                <SegmentedControl
                  value={ds.featuredOnly ? "yes" : "no"}
                  onChange={(v) => updateDS({ featuredOnly: v === "yes" })}
                  options={[
                    { value: "no", label: "All" },
                    { value: "yes", label: "Featured" },
                  ]}
                />
              </StyleRow>
            </>
          )}
          <p className="text-[10px] text-muted-foreground mt-2 px-1">
            The first child serves as a template. It will be duplicated for each item.
          </p>
        </>
      )}
    </CollapsibleSection>
  )
}

// ---- Dropdown Props Section ----
// Can appear for any element type to configure it as a dropdown trigger.
// Exported separately so it can also be used in style panel index.

export function DropdownPropsSection({ node, updateProp, pushHistory }: ElementPropsEditorProps) {
  const isDropdownTrigger = !!node.props.dropdownTrigger

  return (
    <CollapsibleSection title="Dropdown" defaultOpen={false}>
      <StyleRow label="Trigger">
        <SegmentedControl
          value={isDropdownTrigger ? "yes" : "no"}
          onChange={(v) => { pushHistory(); updateProp("dropdownTrigger", v === "yes") }}
          options={[
            { value: "no", label: "Off" },
            { value: "yes", label: "On" },
          ]}
        />
      </StyleRow>
      {isDropdownTrigger && (
        <>
          <StyleRow label="Target ID">
            <CompactInput
              value={(node.props.dropdownContentId as string) || ""}
              onChange={(e) => updateProp("dropdownContentId", e.target.value)}
              onBlur={pushHistory}
              placeholder="node-id of dropdown"
            />
          </StyleRow>
          <StyleRow label="Position">
            <SegmentedControl
              value={(node.props.dropdownPosition as string) || "below"}
              onChange={(v) => { pushHistory(); updateProp("dropdownPosition", v) }}
              options={[
                { value: "below", label: "Left" },
                { value: "center", label: "Center" },
                { value: "below-right", label: "Right" },
              ]}
            />
          </StyleRow>
        </>
      )}
    </CollapsibleSection>
  )
}

// ---- Navbar Props Editor ----

function NavbarPropsEditor({ node, updateProp, pushHistory }: ElementPropsEditorProps) {
  const siteId = useEditorStore.getState().siteId
  const menuItems = (node.props.menuItems || []) as NavMenuItem[]

  const updateMenuItems = (items: NavMenuItem[]) => {
    pushHistory()
    updateProp("menuItems", items)
  }

  const addMenuItem = () => {
    const id = crypto.randomUUID().slice(0, 8)
    updateMenuItems([...menuItems, { id, label: "New Item", href: "#" }])
  }

  const removeMenuItem = (itemId: string) => {
    updateMenuItems(menuItems.filter((i) => i.id !== itemId))
  }

  const updateMenuItem = (itemId: string, key: keyof NavMenuItem, value: unknown) => {
    updateMenuItems(
      menuItems.map((i) => (i.id === itemId ? { ...i, [key]: value } : i))
    )
  }

  const moveMenuItem = (index: number, dir: -1 | 1) => {
    const newIndex = index + dir
    if (newIndex < 0 || newIndex >= menuItems.length) return
    const newItems = [...menuItems]
    const [moved] = newItems.splice(index, 1)
    newItems.splice(newIndex, 0, moved)
    updateMenuItems(newItems)
  }

  return (
    <>
      <CollapsibleSection title="Navbar" defaultOpen={true}>
        <StyleRow label="Navigation">
          <select
            value={(node.props.navMode as string) || "dynamic"}
            onChange={(e) => { pushHistory(); updateProp("navMode", e.target.value) }}
            className="w-full h-7 rounded-md border border-border bg-background px-2 text-xs"
          >
            <option value="dynamic">Dynamique (CMS)</option>
            <option value="static">Statique (manuel)</option>
          </select>
        </StyleRow>
        <StyleRow label="Variant">
          <SegmentedControl
            value={(node.props.navVariant as string) || "left-logo"}
            onChange={(v) => { pushHistory(); updateProp("navVariant", v) }}
            options={[
              { value: "left-logo", label: "Left" },
              { value: "centered", label: "Center" },
              { value: "minimal", label: "Min" },
            ]}
          />
        </StyleRow>
        {(node.props.navVariant as string) === "centered" && (
          <StyleRow label="Gap">
            <CompactInput
              value={(node.props.navCenteredGap as string) || "32px"}
              onChange={(e) => updateProp("navCenteredGap", e.target.value)}
              onBlur={pushHistory}
              placeholder="32px"
            />
          </StyleRow>
        )}
        <StyleRow label="Sticky">
          <SegmentedControl
            value={node.props.navSticky !== false ? "yes" : "no"}
            onChange={(v) => { pushHistory(); updateProp("navSticky", v === "yes") }}
            options={[
              { value: "yes", label: "Yes" },
              { value: "no", label: "No" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Mobile">
          <SegmentedControl
            value={(node.props.navMobileStyle as string) || "dropdown"}
            onChange={(v) => { pushHistory(); updateProp("navMobileStyle", v) }}
            options={[
              { value: "dropdown", label: "Drop" },
              { value: "sidebar", label: "Side" },
              { value: "fullscreen", label: "Full" },
            ]}
          />
        </StyleRow>
        <ImagePickerField
          value={(node.props.logoSrc as string) || ""}
          onChange={(url) => { pushHistory(); updateProp("logoSrc", url) }}
          label="Logo Image"
          placeholder="Upload logo"
        />
        <StyleRow label="Logo Text">
          <CompactInput
            value={(node.props.logoText as string) || ""}
            onChange={(e) => updateProp("logoText", e.target.value)}
            onBlur={pushHistory}
            placeholder="Brand"
          />
        </StyleRow>
        <StyleRow label="Logo Link">
          <LinkPicker
            value={(node.props.logoHref as string) || "/"}
            onChange={(href) => { pushHistory(); updateProp("logoHref", href) }}
            siteId={siteId || undefined}
            showPagePicker={!!siteId}
          />
        </StyleRow>
      </CollapsibleSection>

      <CollapsibleSection title="Mega Menu Style" defaultOpen={false}>
        <StyleRow label="Colonnes">
          <SegmentedControl
            value={String((node.props.navMegaColumns as number) || 2)}
            onChange={(v) => { pushHistory(); updateProp("navMegaColumns", Number(v)) }}
            options={[
              { value: "1", label: "1" },
              { value: "2", label: "2" },
              { value: "3", label: "3" },
              { value: "4", label: "4" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Fond menu">
          <ColorSwatch
            value={(node.props.navMegaBg as string) || ""}
            onChange={(c) => { pushHistory(); updateProp("navMegaBg", c) }}
          />
        </StyleRow>
        <StyleRow label="Texte">
          <ColorSwatch
            value={(node.props.navMegaTextColor as string) || ""}
            onChange={(c) => { pushHistory(); updateProp("navMegaTextColor", c) }}
          />
        </StyleRow>
        <StyleRow label="Fond icon">
          <ColorSwatch
            value={(node.props.navMegaIconBg as string) || ""}
            onChange={(c) => { pushHistory(); updateProp("navMegaIconBg", c) }}
          />
        </StyleRow>
        <StyleRow label="Icon">
          <ColorSwatch
            value={(node.props.navMegaIconColor as string) || ""}
            onChange={(c) => { pushHistory(); updateProp("navMegaIconColor", c) }}
          />
        </StyleRow>
        <StyleRow label="Hover">
          <ColorSwatch
            value={(node.props.navMegaHoverBg as string) || ""}
            onChange={(c) => { pushHistory(); updateProp("navMegaHoverBg", c) }}
          />
        </StyleRow>
        <StyleRow label="Radius">
          <CompactInput
            value={(node.props.navMegaRadius as string) || "8px"}
            onChange={(e) => updateProp("navMegaRadius", e.target.value)}
            onBlur={pushHistory}
            placeholder="8px"
          />
        </StyleRow>
      </CollapsibleSection>

      <CollapsibleSection title="CTA Button" defaultOpen={false}>
        <StyleRow label="Show">
          <SegmentedControl
            value={node.props.navShowButton ? "yes" : "no"}
            onChange={(v) => { pushHistory(); updateProp("navShowButton", v === "yes") }}
            options={[
              { value: "no", label: "Off" },
              { value: "yes", label: "On" },
            ]}
          />
        </StyleRow>
        {node.props.navShowButton && (
          <>
            <StyleRow label="Text">
              <CompactInput
                value={(node.props.navButtonText as string) || "Contact"}
                onChange={(e) => updateProp("navButtonText", e.target.value)}
                onBlur={pushHistory}
                placeholder="Contact"
              />
            </StyleRow>
            <StyleRow label="Link">
              <LinkPicker
                value={(node.props.navButtonHref as string) || "/contact"}
                onChange={(href) => { pushHistory(); updateProp("navButtonHref", href) }}
                siteId={siteId || undefined}
                showPagePicker={!!siteId}
              />
            </StyleRow>
            <StyleRow label="Style">
              <SegmentedControl
                value={(node.props.navButtonStyle as string) || "primary"}
                onChange={(v) => { pushHistory(); updateProp("navButtonStyle", v) }}
                options={[
                  { value: "primary", label: "Fill" },
                  { value: "outline", label: "Line" },
                  { value: "ghost", label: "Ghost" },
                ]}
              />
            </StyleRow>
            <StyleRow label="Fond">
              <ColorSwatch
                value={(node.props.navButtonBg as string) || ""}
                onChange={(c) => { pushHistory(); updateProp("navButtonBg", c) }}
              />
            </StyleRow>
            <StyleRow label="Texte">
              <ColorSwatch
                value={(node.props.navButtonColor as string) || ""}
                onChange={(c) => { pushHistory(); updateProp("navButtonColor", c) }}
              />
            </StyleRow>
          </>
        )}
      </CollapsibleSection>

      <CollapsibleSection title="Menu Items" defaultOpen={true}>
        <div className="space-y-2">
          {menuItems.map((item, index) => (
            <div key={item.id} className="rounded-md border border-border/50 bg-muted/30 p-1.5 space-y-1">
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-medium truncate flex-1">{item.label}</span>
                <div className="flex items-center gap-0.5">
                  {index > 0 && (
                    <button type="button" onClick={() => moveMenuItem(index, -1)} className="p-0.5 text-muted-foreground hover:text-foreground">
                      <ChevronUp className="h-3 w-3" />
                    </button>
                  )}
                  {index < menuItems.length - 1 && (
                    <button type="button" onClick={() => moveMenuItem(index, 1)} className="p-0.5 text-muted-foreground hover:text-foreground">
                      <ChevronDown className="h-3 w-3" />
                    </button>
                  )}
                  <button type="button" onClick={() => removeMenuItem(item.id)} className="p-0.5 text-muted-foreground hover:text-red-500">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <StyleRow label="Label">
                <CompactInput
                  value={item.label}
                  onChange={(e) => updateMenuItem(item.id, "label", e.target.value)}
                  onBlur={pushHistory}
                  placeholder="Menu item"
                />
              </StyleRow>
              <StyleRow label="Link">
                <LinkPicker
                  value={item.href || ""}
                  onChange={(href) => updateMenuItem(item.id, "href", href)}
                  siteId={siteId || undefined}
                  showPagePicker={!!siteId}
                />
              </StyleRow>
            </div>
          ))}
          <button
            type="button"
            onClick={addMenuItem}
            className="flex w-full items-center justify-center gap-1 rounded-md border border-dashed border-border/60 py-1.5 text-[10px] text-muted-foreground hover:text-foreground hover:border-border transition-colors"
          >
            <Plus className="h-3 w-3" />
            Add menu item
          </button>
        </div>
      </CollapsibleSection>
    </>
  )
}

// ---- Social Icons Props Editor ----

const SOCIAL_PLATFORMS = [
  { value: "twitter", label: "Twitter / X" },
  { value: "facebook", label: "Facebook" },
  { value: "instagram", label: "Instagram" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "youtube", label: "YouTube" },
  { value: "github", label: "GitHub" },
  { value: "tiktok", label: "TikTok" },
] as const

interface SocialLink {
  id: string
  platform: string
  url: string
}

function SocialIconsPropsEditor({ node, updateProp, pushHistory }: ElementPropsEditorProps) {
  const links = (node.props.socialLinks as SocialLink[]) || []
  const iconSize = (node.props.socialIconSize as number) || 20
  const gap = parseInt(String(node.props.socialGap || "12px").replace("px", ""), 10) || 12

  const updateLinks = (newLinks: SocialLink[]) => {
    pushHistory()
    updateProp("socialLinks", newLinks)
  }

  const addLink = () => {
    const id = crypto.randomUUID().slice(0, 8)
    updateLinks([...links, { id, platform: "twitter", url: "#" }])
  }

  const removeLink = (linkId: string) => {
    updateLinks(links.filter((l) => l.id !== linkId))
  }

  const updateLink = (linkId: string, key: keyof SocialLink, value: string) => {
    updateLinks(
      links.map((l) => (l.id === linkId ? { ...l, [key]: value } : l))
    )
  }

  const moveLink = (index: number, dir: -1 | 1) => {
    const newIndex = index + dir
    if (newIndex < 0 || newIndex >= links.length) return
    const newLinks = [...links]
    const [moved] = newLinks.splice(index, 1)
    newLinks.splice(newIndex, 0, moved)
    updateLinks(newLinks)
  }

  return (
    <>
      <CollapsibleSection title="Social Icons" defaultOpen={true}>
        <StyleRow label="Icon Size">
          <SliderInput
            value={iconSize}
            min={12}
            max={48}
            step={1}
            suffix="px"
            onChange={(v) => updateProp("socialIconSize", v)}
            onCommit={pushHistory}
          />
        </StyleRow>
        <StyleRow label="Gap">
          <SliderInput
            value={gap}
            min={0}
            max={48}
            step={1}
            suffix="px"
            onChange={(v) => updateProp("socialGap", `${v}px`)}
            onCommit={pushHistory}
          />
        </StyleRow>
      </CollapsibleSection>

      <CollapsibleSection title="Social Links" defaultOpen={true}>
        <div className="space-y-2">
          {links.map((link, index) => (
            <div key={link.id} className="rounded-md border border-border/50 bg-muted/30 p-1.5 space-y-1">
              <div className="flex items-center gap-1">
                <GripVertical className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                <span className="text-[10px] font-medium truncate flex-1 capitalize">{link.platform}</span>
                <div className="flex items-center gap-0.5">
                  {index > 0 && (
                    <button type="button" onClick={() => moveLink(index, -1)} className="p-0.5 text-muted-foreground hover:text-foreground">
                      <ChevronUp className="h-3 w-3" />
                    </button>
                  )}
                  {index < links.length - 1 && (
                    <button type="button" onClick={() => moveLink(index, 1)} className="p-0.5 text-muted-foreground hover:text-foreground">
                      <ChevronDown className="h-3 w-3" />
                    </button>
                  )}
                  <button type="button" onClick={() => removeLink(link.id)} className="p-0.5 text-muted-foreground hover:text-red-500">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <StyleRow label="Platform">
                <select
                  value={link.platform}
                  onChange={(e) => { pushHistory(); updateLink(link.id, "platform", e.target.value) }}
                  className="h-6 w-full rounded-md border border-border/50 bg-background px-1.5 text-[10px] focus:outline-none focus:ring-1 focus:ring-ring/30"
                >
                  {SOCIAL_PLATFORMS.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </StyleRow>
              <StyleRow label="URL">
                <CompactInput
                  value={link.url}
                  onChange={(e) => updateLink(link.id, "url", e.target.value)}
                  onBlur={pushHistory}
                  placeholder="https://..."
                />
              </StyleRow>
            </div>
          ))}
          <button
            type="button"
            onClick={addLink}
            className="flex w-full items-center justify-center gap-1 rounded-md border border-dashed border-border/60 py-1.5 text-[10px] text-muted-foreground hover:text-foreground hover:border-border transition-colors"
          >
            <Plus className="h-3 w-3" />
            Add link
          </button>
        </div>
      </CollapsibleSection>
    </>
  )
}

// ---- Form Props Editor ----

function FormPropsEditor({ node, updateProp, pushHistory }: ElementPropsEditorProps) {
  const fields = (node.props.formFields || []) as FormField[]

  const updateFields = (newFields: FormField[]) => {
    pushHistory()
    updateProp("formFields", newFields)
  }

  const addField = () => {
    const id = crypto.randomUUID().slice(0, 8)
    updateFields([
      ...fields,
      { id, type: "text", label: `Field ${fields.length + 1}`, placeholder: "", required: false },
    ])
  }

  const removeField = (fieldId: string) => {
    updateFields(fields.filter((f) => f.id !== fieldId))
  }

  const updateField = (fieldId: string, key: keyof FormField, value: unknown) => {
    updateFields(
      fields.map((f) => (f.id === fieldId ? { ...f, [key]: value } : f))
    )
  }

  const moveField = (index: number, dir: -1 | 1) => {
    const newIndex = index + dir
    if (newIndex < 0 || newIndex >= fields.length) return
    const newFields = [...fields]
    const [moved] = newFields.splice(index, 1)
    newFields.splice(newIndex, 0, moved)
    updateFields(newFields)
  }

  return (
    <>
      <CollapsibleSection title="Form" defaultOpen={true}>
        <StyleRow label="Layout">
          <SegmentedControl
            value={(node.props.formLayout as string) || "stacked"}
            onChange={(v) => { pushHistory(); updateProp("formLayout", v) }}
            options={[
              { value: "stacked", label: "Stacked" },
              { value: "inline", label: "Inline" },
            ]}
          />
        </StyleRow>
        <StyleRow label="Button">
          <CompactInput
            value={(node.props.submitText as string) || "Send"}
            onChange={(e) => updateProp("submitText", e.target.value)}
            onBlur={pushHistory}
            placeholder="Send"
          />
        </StyleRow>
        <StyleRow label="Btn Color">
          <input
            type="color"
            value={(node.props.formButtonColor as string) || "#3b82f6"}
            onChange={(e) => { pushHistory(); updateProp("formButtonColor", e.target.value) }}
            className="h-6 w-full rounded-md border border-border/50 bg-background cursor-pointer"
          />
        </StyleRow>
        <StyleRow label="Btn Text">
          <input
            type="color"
            value={(node.props.formButtonTextColor as string) || "#ffffff"}
            onChange={(e) => { pushHistory(); updateProp("formButtonTextColor", e.target.value) }}
            className="h-6 w-full rounded-md border border-border/50 bg-background cursor-pointer"
          />
        </StyleRow>
        <StyleRow label="Success">
          <CompactInput
            value={(node.props.successMessage as string) || "Thank you!"}
            onChange={(e) => updateProp("successMessage", e.target.value)}
            onBlur={pushHistory}
            placeholder="Thank you!"
          />
        </StyleRow>
      </CollapsibleSection>

      <CollapsibleSection title="Webhook" defaultOpen={false}>
        <div className="space-y-2">
          <div>
            <CompactInput
              value={(node.props.formWebhookUrl as string) || ""}
              onChange={(e) => updateProp("formWebhookUrl", e.target.value)}
              onBlur={pushHistory}
              placeholder="https://hooks.example.com/..."
            />
            <span className="text-[9px] text-muted-foreground">
              HTTPS URL to receive form data via POST
            </span>
          </div>
          {(node.props.formWebhookUrl as string) && (
            <>
              <div>
                <span className="text-[9px] text-muted-foreground block mb-0.5">Custom Headers (JSON)</span>
                <CompactInput
                  value={(node.props.formWebhookHeaders as string) || ""}
                  onChange={(e) => updateProp("formWebhookHeaders", e.target.value)}
                  onBlur={pushHistory}
                  placeholder='{"Authorization": "Bearer ..."}'
                />
              </div>
              <div className="rounded-md border border-border/40 bg-muted/20 p-2">
                <span className="text-[9px] text-muted-foreground block mb-1">Payload Preview</span>
                <pre className="text-[9px] text-foreground/80 font-mono whitworkspace-pre-wrap">
{`{
  "event": "form_submission",
  "formId": "${node.id.slice(0, 8)}",
  "data": {
${fields.slice(0, 3).map((f: { id: string; label: string }) => `    "${f.id}": "..."`).join(",\n")}${fields.length > 3 ? "\n    ..." : ""}
  }
}`}
                </pre>
              </div>
              <button
                type="button"
                className="text-[10px] text-primary hover:underline"
                onClick={async () => {
                  const url = node.props.formWebhookUrl as string
                  if (!url) return
                  try {
                    const headers: Record<string, string> = { "Content-Type": "application/json" }
                    if (node.props.formWebhookHeaders) {
                      try {
                        Object.assign(headers, JSON.parse(node.props.formWebhookHeaders as string))
                      } catch {}
                    }
                    const testPayload = {
                      event: "form_submission_test",
                      formId: node.id,
                      data: Object.fromEntries(fields.map((f: { id: string }) => [f.id, "test value"])),
                      submittedAt: new Date().toISOString(),
                    }
                    const res = await fetch(url, {
                      method: "POST",
                      headers,
                      body: JSON.stringify(testPayload),
                    })
                    if (res.ok) {
                      const { toast } = await import("sonner")
                      toast.success("Test webhook sent successfully")
                    } else {
                      const { toast } = await import("sonner")
                      toast.error(`Webhook returned ${res.status}`)
                    }
                  } catch (err) {
                    const { toast } = await import("sonner")
                    toast.error("Failed to send test webhook")
                  }
                }}
              >
                Send test webhook
              </button>
            </>
          )}
        </div>
      </CollapsibleSection>

      <CollapsibleSection title="Fields" defaultOpen={true}>
        <div className="space-y-2">
          {fields.map((field, index) => (
            <FormFieldEditor
              key={field.id}
              field={field}
              index={index}
              total={fields.length}
              onUpdate={(key, value) => updateField(field.id, key, value)}
              onRemove={() => removeField(field.id)}
              onMove={(dir) => moveField(index, dir)}
              pushHistory={pushHistory}
            />
          ))}
          <button
            type="button"
            onClick={addField}
            className="flex w-full items-center justify-center gap-1 rounded-md border border-dashed border-border/60 py-1.5 text-[10px] text-muted-foreground hover:text-foreground hover:border-border transition-colors"
          >
            <Plus className="h-3 w-3" />
            Add field
          </button>
        </div>
      </CollapsibleSection>
    </>
  )
}

function FormFieldEditor({
  field,
  index,
  total,
  onUpdate,
  onRemove,
  onMove,
  pushHistory,
}: {
  field: FormField
  index: number
  total: number
  onUpdate: (key: keyof FormField, value: unknown) => void
  onRemove: () => void
  onMove: (dir: -1 | 1) => void
  pushHistory: () => void
}) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="rounded-md border border-border/50 bg-muted/30 p-1.5 space-y-1">
      {/* Header row */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 flex-1 min-w-0 text-left"
        >
          {expanded ? (
            <ChevronDown className="h-3 w-3 text-muted-foreground flex-shrink-0" />
          ) : (
            <ChevronUp className="h-3 w-3 text-muted-foreground flex-shrink-0 rotate-180" />
          )}
          <span className="text-[10px] font-medium truncate">
            {field.label || field.type}
          </span>
          <span className="text-[9px] text-muted-foreground flex-shrink-0">
            ({field.type})
          </span>
        </button>
        <div className="flex items-center gap-0.5">
          {index > 0 && (
            <button type="button" onClick={() => onMove(-1)} className="p-0.5 text-muted-foreground hover:text-foreground">
              <ChevronUp className="h-3 w-3" />
            </button>
          )}
          {index < total - 1 && (
            <button type="button" onClick={() => onMove(1)} className="p-0.5 text-muted-foreground hover:text-foreground">
              <ChevronDown className="h-3 w-3" />
            </button>
          )}
          <button type="button" onClick={onRemove} className="p-0.5 text-muted-foreground hover:text-red-500">
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="space-y-1 pt-1 border-t border-border/30">
          <StyleRow label="Type">
            <select
              value={field.type}
              onChange={(e) => { pushHistory(); onUpdate("type", e.target.value) }}
              className="h-6 w-full rounded-md border border-border/50 bg-background px-1.5 text-[10px] focus:outline-none focus:ring-1 focus:ring-ring/30"
            >
              <option value="text">Text</option>
              <option value="email">Email</option>
              <option value="tel">Phone</option>
              <option value="number">Number</option>
              <option value="textarea">Textarea</option>
              <option value="select">Select</option>
              <option value="checkbox">Checkbox</option>
            </select>
          </StyleRow>
          <StyleRow label="Label">
            <CompactInput
              value={field.label}
              onChange={(e) => onUpdate("label", e.target.value)}
              onBlur={pushHistory}
              placeholder="Field label"
            />
          </StyleRow>
          <StyleRow label="Placeholder">
            <CompactInput
              value={field.placeholder}
              onChange={(e) => onUpdate("placeholder", e.target.value)}
              onBlur={pushHistory}
              placeholder="Placeholder text"
            />
          </StyleRow>
          <StyleRow label="Required">
            <SegmentedControl
              value={field.required ? "yes" : "no"}
              onChange={(v) => { pushHistory(); onUpdate("required", v === "yes") }}
              options={[
                { value: "yes", label: "Yes" },
                { value: "no", label: "No" },
              ]}
            />
          </StyleRow>
          {field.type === "select" && (
            <StyleRow label="Options">
              <CompactInput
                value={(field.options || []).join(", ")}
                onChange={(e) => onUpdate("options", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))}
                onBlur={pushHistory}
                placeholder="Option 1, Option 2, ..."
              />
            </StyleRow>
          )}
        </div>
      )}
    </div>
  )
}

// ── Gallery Folder Selector ──

function GalleryFolderSelector({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [folders, setFolders] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  const fetchFolders = useCallback(async () => {
    try {
      const res = await fetch("/api/media/folders")
      if (res.ok) {
        const data = await res.json()
        setFolders(data.folders || [])
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchFolders()
  }, [fetchFolders])

  if (loading) {
    return (
      <StyleRow label="Folder">
        <span className="text-[10px] text-muted-foreground">Loading...</span>
      </StyleRow>
    )
  }

  return (
    <StyleRow label="Folder">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-6 w-full rounded-md border border-border/40 bg-background px-2 text-[11px] focus:border-primary/50 focus:outline-none"
      >
        <option value="">All folders</option>
        {folders.map((f) => (
          <option key={f} value={f}>{f}</option>
        ))}
      </select>
    </StyleRow>
  )
}
