"use client"

import type { EditorNode } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import { Code2, Paintbrush } from "lucide-react"

interface ElementCodeEmbedProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

/**
 * Check if the code content is purely CSS (only <style> tags with no visible HTML).
 */
function isStyleOnly(code: string): boolean {
  if (!code) return false
  // Strip <style>...</style> blocks and check if anything visible remains
  const stripped = code
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim()
  return stripped.length === 0 && /<style[\s\S]*?<\/style>/i.test(code)
}

export function ElementCodeEmbed({ node, isEditor }: ElementCodeEmbedProps) {
  const code = (node.props.codeContent as string) || ""
  const styles = node.styles
  const styleOnly = isStyleOnly(code)

  // Style-only code embeds: inject CSS invisibly
  if (styleOnly) {
    if (isEditor) {
      // In editor, show a small indicator so users know there's injected CSS
      return (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
            padding: "4px 8px",
            borderRadius: "4px",
            backgroundColor: "rgba(139, 92, 246, 0.1)",
            border: "1px dashed rgba(139, 92, 246, 0.3)",
            fontSize: "10px",
            color: "rgba(139, 92, 246, 0.7)",
            width: "fit-content",
          }}
          className={cn(node.className)}
          data-node-id={node.id}
        >
          <Paintbrush className="h-3 w-3" />
          <span>Injected CSS</span>
          {/* Still inject the styles so they take effect in editor preview */}
          <div style={{ display: "none" }} dangerouslySetInnerHTML={{ __html: code }} />
        </div>
      )
    }

    // Public rendering — inject CSS invisibly (no visible wrapper)
    return (
      <div
        style={{ display: "none" }}
        className={cn(node.className)}
        data-node-id={node.id}
        dangerouslySetInnerHTML={{ __html: code }}
      />
    )
  }

  // Regular code embed handling
  const wrapperStyle: React.CSSProperties = {
    width: styles.width || "100%",
    minHeight: styles.minHeight || "60px",
    maxWidth: styles.maxWidth,
    borderRadius: styles.borderRadius || "8px",
    overflow: "hidden",
    marginTop: styles.marginTop,
    marginBottom: styles.marginBottom,
    backgroundColor: styles.backgroundColor,
    opacity: styles.opacity,
  }

  if (isEditor) {
    if (!code) {
      return (
        <div
          style={wrapperStyle}
          className={cn(
            "flex items-center justify-center border-2 border-dashed border-muted-foreground/20 bg-muted/30 p-6",
            node.className
          )}
          data-node-id={node.id}
        >
          <div className="flex flex-col items-center gap-2 text-muted-foreground/50">
            <Code2 className="h-8 w-8" />
            <span className="text-xs">Custom Code / Embed</span>
            <span className="text-[10px]">Add HTML in the right panel</span>
          </div>
        </div>
      )
    }

    return (
      <div
        style={wrapperStyle}
        className={cn("relative", node.className)}
        data-node-id={node.id}
      >
        {/* Preview with pointer-events disabled in editor */}
        <div
          className="pointer-events-none"
          dangerouslySetInnerHTML={{ __html: code }}
        />
        <div className="absolute top-2 left-2 z-10 flex items-center gap-1 rounded bg-black/70 px-2 py-1">
          <Code2 className="h-3 w-3 text-white/70" />
          <span className="text-[10px] text-white/70">Embed</span>
        </div>
      </div>
    )
  }

  // Public rendering — execute the code
  return (
    <div
      style={wrapperStyle}
      className={cn(node.className)}
      data-node-id={node.id}
      dangerouslySetInnerHTML={{ __html: code }}
    />
  )
}
