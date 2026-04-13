// ============================================================
// Gallery Components — Using native gallery element
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, SECTION_RESPONSIVE, HEADING_RESPONSIVE } from "./_helpers"
import { getPlaceholder } from "@/lib/placeholder-images"

// ============================================================
// 1. Gallery Grid — Using native gallery element in grid mode
// ============================================================

const galleryGrid: ComponentDefinition = {
  id: "comp-gallery-grid",
  name: "Gallery Grid",
  category: "gallery",
  description: "Responsive grid gallery with lightbox, captions, and configurable columns",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), galleryId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Gallery Grid"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, galleryId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Our gallery", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "A curated collection of moments, projects, and behind-the-scenes highlights.", animation: "slide-up", animationDelay: "100ms" }),

      [galleryId]: mkNode(galleryId, "gallery", cId, [], {
        width: "100%", borderRadius: "12px",
      }, {
        galleryMode: "grid",
        galleryColumns: 3,
        galleryGap: 16,
        galleryImages: [
          { src: getPlaceholder("gallery", 0), alt: "Gallery image 1", caption: "" },
          { src: getPlaceholder("gallery", 1), alt: "Gallery image 2", caption: "" },
          { src: getPlaceholder("gallery", 2), alt: "Gallery image 3", caption: "" },
          { src: getPlaceholder("gallery", 3), alt: "Gallery image 4", caption: "" },
          { src: getPlaceholder("gallery", 4), alt: "Gallery image 5", caption: "" },
          { src: getPlaceholder("gallery", 5), alt: "Gallery image 6", caption: "" },
          { src: getPlaceholder("gallery", 6), alt: "Gallery image 7", caption: "" },
          { src: getPlaceholder("gallery", 7), alt: "Gallery image 8", caption: "" },
          { src: getPlaceholder("gallery", 8), alt: "Gallery image 9", caption: "" },
        ],
        animation: "slide-up",
        animationDelay: "0.15s",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. Gallery Carousel — Horizontal scrolling marquee of images
// ============================================================

const galleryCarousel: ComponentDefinition = {
  id: "comp-gallery-carousel",
  name: "Gallery Carousel",
  category: "gallery",
  description: "Horizontal scrollable row of images using a marquee element",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), marqueeId = uid()

    const images = [
      "Carousel image 1",
      "Carousel image 2",
      "Carousel image 3",
      "Carousel image 4",
      "Carousel image 5",
      "Carousel image 6",
      "Carousel image 7",
      "Carousel image 8",
    ]
    const imgIds = images.map(() => uid())

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Gallery Carousel"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, marqueeId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Browse our work", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "Scroll through a selection of our favorite shots and projects.", animation: "slide-up", animationDelay: "100ms" }),

      [marqueeId]: mkNode(marqueeId, "marquee", cId, imgIds, {
        width: "100%",
      }, {
        marqueeSpeed: "30s",
        marqueeDirection: "left",
        marqueePauseOnHover: true,
        marqueeGap: "16px",
        marqueeFade: true,
        marqueeFadeWidth: "80px",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    images.forEach((alt, i) => {
      const id = imgIds[i]
      nodes[id] = mkNode(id, "image", marqueeId, [], {
        width: "320px", height: "220px", borderRadius: "10px",
        backgroundColor: N.bgAlt, flexShrink: 0,
      }, { src: getPlaceholder("gallery", i), alt, objectFit: "cover" })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. Gallery Slider — Full-width slider with thumbnails
// ============================================================

const gallerySlider: ComponentDefinition = {
  id: "comp-gallery-slider",
  name: "Gallery Slider",
  category: "gallery",
  description: "Full-width image slider with thumbnail navigation strip",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), galleryId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Gallery Slider"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, galleryId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "32px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Featured gallery", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "Navigate through our featured images with the slider controls.", animation: "slide-up", animationDelay: "100ms" }),

      [galleryId]: mkNode(galleryId, "gallery", cId, [], {
        width: "100%", borderRadius: "12px",
      }, {
        galleryMode: "slider",
        galleryImages: [
          { src: getPlaceholder("portfolio", 0), alt: "Featured image 1", caption: "Project Alpha" },
          { src: getPlaceholder("portfolio", 1), alt: "Featured image 2", caption: "Project Beta" },
          { src: getPlaceholder("portfolio", 2), alt: "Featured image 3", caption: "Project Gamma" },
          { src: getPlaceholder("portfolio", 3), alt: "Featured image 4", caption: "Project Delta" },
          { src: getPlaceholder("portfolio", 4), alt: "Featured image 5", caption: "Project Epsilon" },
        ],
        animation: "slide-up",
        animationDelay: "0.15s",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 4. Gallery Masonry — Masonry layout gallery
// ============================================================

const galleryMasonry: ComponentDefinition = {
  id: "comp-gallery-masonry",
  name: "Gallery Masonry",
  category: "gallery",
  description: "Pinterest-style masonry gallery layout with varied image heights",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), subId = uid(), galleryId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Gallery Masonry"),

      [cId]: mkNode(cId, "container", sId, [headId, subId, galleryId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Photo mosaic", level: "h2", animation: "slide-up" }),

      [subId]: mkNode(subId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "A dynamic masonry layout showcasing our best visual content.", animation: "slide-up", animationDelay: "100ms" }),

      [galleryId]: mkNode(galleryId, "gallery", cId, [], {
        width: "100%", borderRadius: "12px",
      }, {
        galleryMode: "masonry",
        galleryColumns: 3,
        galleryGap: 12,
        galleryImages: [
          { src: getPlaceholder("gallery", 0), alt: "Masonry image 1", caption: "" },
          { src: getPlaceholder("gallery", 1), alt: "Masonry image 2", caption: "" },
          { src: getPlaceholder("gallery", 2), alt: "Masonry image 3", caption: "" },
          { src: getPlaceholder("gallery", 3), alt: "Masonry image 4", caption: "" },
          { src: getPlaceholder("gallery", 4), alt: "Masonry image 5", caption: "" },
          { src: getPlaceholder("gallery", 5), alt: "Masonry image 6", caption: "" },
          { src: getPlaceholder("gallery", 6), alt: "Masonry image 7", caption: "" },
          { src: getPlaceholder("gallery", 7), alt: "Masonry image 8", caption: "" },
        ],
        animation: "slide-up",
        animationDelay: "0.15s",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Registry
// ============================================================

export const galleryComponents: ComponentDefinition[] = [
  galleryGrid,
  galleryCarousel,
  gallerySlider,
  galleryMasonry,
]
