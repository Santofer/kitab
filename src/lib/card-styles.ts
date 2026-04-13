// ============================================================
// Shared Card Styles — 6 visual presets for dynamic grids
// Used by: blog-list, portfolio-grid, services-list
// ============================================================

export type CardStyleType = "bordered" | "minimal" | "shadow" | "overlay" | "horizontal" | "glass"

interface CardStyleOptions {
  borderRadius: string   // resolved radius value e.g. "12px"
  cardBgColor: string    // user-set background color or ""
  titleSizeValue: string // resolved title font size
  aspectRatio: string    // e.g. "16/9"
  borderWidth: string    // e.g. "1"
}

interface CardStyleResult {
  containerStyle: React.CSSProperties
  containerClassName: string
  imageContainerStyle: React.CSSProperties
  contentStyle: React.CSSProperties
  isHorizontal: boolean
  isOverlay: boolean
  hoverClassName: string
}

export function getCardStyles(
  cardStyle: CardStyleType,
  opts: CardStyleOptions
): CardStyleResult {
  const { borderRadius, cardBgColor, aspectRatio, borderWidth } = opts

  const base: CardStyleResult = {
    containerStyle: {
      borderRadius,
      background: cardBgColor || "var(--background, #fff)",
      overflow: "hidden",
      textDecoration: "none",
      display: "block",
    },
    containerClassName: "group block",
    imageContainerStyle: {
      overflow: "hidden",
      aspectRatio: aspectRatio === "auto" ? "auto" : aspectRatio,
    },
    contentStyle: {
      padding: "16px",
    },
    isHorizontal: false,
    isOverlay: false,
    hoverClassName: "hover:shadow-md transition-shadow",
  }

  switch (cardStyle) {
    case "bordered":
      return {
        ...base,
        containerStyle: {
          ...base.containerStyle,
          borderWidth: `${borderWidth}px`,
          borderStyle: borderWidth !== "0" ? "solid" : "none",
          borderColor: "var(--muted, #e5e5e5)",
        },
        hoverClassName: "hover:shadow-md transition-shadow",
      }

    case "minimal":
      return {
        ...base,
        containerStyle: {
          ...base.containerStyle,
          background: "transparent",
          borderRadius: "0",
        },
        contentStyle: {
          padding: "12px 0",
        },
        hoverClassName: "transition-opacity hover:opacity-80",
      }

    case "shadow":
      return {
        ...base,
        containerStyle: {
          ...base.containerStyle,
          boxShadow: "0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)",
        },
        hoverClassName: "hover:-translate-y-1 hover:shadow-lg transition-all",
      }

    case "overlay":
      return {
        ...base,
        containerStyle: {
          ...base.containerStyle,
          position: "relative",
        },
        imageContainerStyle: {
          ...base.imageContainerStyle,
          position: "absolute",
          inset: "0",
          width: "100%",
          height: "100%",
          aspectRatio: undefined,
        },
        contentStyle: {
          position: "relative",
          zIndex: 1,
          padding: "24px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          minHeight: aspectRatio === "auto" ? "280px" : undefined,
          aspectRatio: aspectRatio === "auto" ? undefined : aspectRatio,
          background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.2) 50%, transparent 100%)",
          color: "#fff",
        },
        isOverlay: true,
        hoverClassName: "hover:shadow-xl transition-shadow",
      }

    case "horizontal":
      return {
        ...base,
        containerStyle: {
          ...base.containerStyle,
          display: "flex",
          flexDirection: "row",
          borderWidth: `${borderWidth}px`,
          borderStyle: borderWidth !== "0" ? "solid" : "none",
          borderColor: "var(--muted, #e5e5e5)",
        },
        imageContainerStyle: {
          overflow: "hidden",
          width: "40%",
          flexShrink: 0,
          aspectRatio: undefined,
        },
        contentStyle: {
          padding: "16px",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        },
        isHorizontal: true,
        hoverClassName: "hover:shadow-md transition-shadow",
      }

    case "glass":
      return {
        ...base,
        containerStyle: {
          ...base.containerStyle,
          background: cardBgColor || "color-mix(in srgb, var(--background, #fff) 70%, transparent)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          borderWidth: "1px",
          borderStyle: "solid",
          borderColor: "color-mix(in srgb, var(--foreground, #111) 10%, transparent)",
        },
        hoverClassName: "hover:shadow-lg hover:border-[color-mix(in_srgb,var(--foreground,#111)_20%,transparent)] transition-all",
      }

    default:
      return base
  }
}
