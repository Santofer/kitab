// ============================================================
// E-Commerce Components — Product cards, grids, cart, checkout, reviews, pricing
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, SECTION_RESPONSIVE, HEADING_RESPONSIVE, GRID_RESPONSIVE_3COL, GRID_RESPONSIVE_2COL } from "./_helpers"
import { getPlaceholder } from "@/lib/placeholder-images"

// ============================================================
// 1. Product Card
// ============================================================

const ecomProductCard: ComponentDefinition = {
  id: "comp-ecom-product-card",
  name: "Product Card",
  category: "ecommerce",
  description: "Single product card with image, title, price, and add to cart",
  build: () => {
    const sId = uid(), cId = uid(), cardId = uid()
    const imgId = uid(), titleId = uid(), priceId = uid(), descId = uid(), btnId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Product Card"),

      [cId]: mkNode(cId, "container", sId, [cardId], {
        display: "flex", flexDirection: "column", maxWidth: "380px", width: "100%",
        alignItems: "center",
      }),

      [cardId]: mkNode(cardId, "flex", cId, [imgId, titleId, priceId, descId, btnId], {
        display: "flex", flexDirection: "column", gap: "16px", width: "100%",
        borderRadius: "12px", borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        overflow: "hidden",
      }, { animation: "slide-up" }),

      [imgId]: mkNode(imgId, "image", cardId, [], {
        width: "100%", height: "280px", borderRadius: "0px",
      }, { src: getPlaceholder("product", 0), alt: "Product image", objectFit: "cover" }),

      [titleId]: mkNode(titleId, "heading", cardId, [], {
        fontSize: "20px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
        paddingLeft: "20px", paddingRight: "20px",
      }, { text: "Premium Wireless Headphones", level: "h3" }),

      [priceId]: mkNode(priceId, "heading", cardId, [], {
        fontSize: "24px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        paddingLeft: "20px", paddingRight: "20px",
      }, { text: "$99.00", level: "h4" }),

      [descId]: mkNode(descId, "text", cardId, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.6", paddingLeft: "20px", paddingRight: "20px",
      }, { text: "High-fidelity audio with active noise cancellation. Up to 30 hours of battery life." }),

      [btnId]: mkNode(btnId, "button", cardId, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "8px",
        whiteSpace: "nowrap", marginLeft: "20px", marginRight: "20px", marginBottom: "20px",
      }, { text: "Add to Cart", variant: "primary", size: "md" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. Product Grid
// ============================================================

const ecomProductGrid: ComponentDefinition = {
  id: "comp-ecom-product-grid",
  name: "Product Grid",
  category: "ecommerce",
  description: "3-column product grid with images, titles, prices, and buttons",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), gridId = uid()
    const products = [
      { title: "Leather Backpack", price: "$129.00", desc: "Handcrafted premium leather with padded laptop compartment." },
      { title: "Minimalist Watch", price: "$249.00", desc: "Swiss movement with sapphire crystal and Italian leather strap." },
      { title: "Ceramic Mug Set", price: "$39.00", desc: "Set of 4 hand-glazed ceramic mugs in earth tones." },
    ]
    const cardIds = products.map(() => ({ wrap: uid(), img: uid(), title: uid(), price: uid(), desc: uid(), btn: uid() }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Product Grid"),

      [cId]: mkNode(cId, "container", sId, [headId, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: "Featured Products", level: "h2", animation: "slide-up" }),

      [gridId]: mkNode(gridId, "grid", cId, cardIds.map((c) => c.wrap), {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "24px", width: "100%",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_3COL

    products.forEach((product, i) => {
      const { wrap, img, title, price, desc, btn } = cardIds[i]
      nodes[wrap] = mkNode(wrap, "flex", gridId, [img, title, price, desc, btn], {
        display: "flex", flexDirection: "column", gap: "12px",
        borderRadius: "12px", borderWidth: "1px", borderStyle: "solid", borderColor: N.border,
        overflow: "hidden",
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })
      nodes[img] = mkNode(img, "image", wrap, [], {
        width: "100%", height: "240px", borderRadius: "0px",
      }, { src: getPlaceholder("product", i), alt: product.title, objectFit: "cover" })
      nodes[title] = mkNode(title, "heading", wrap, [], {
        fontSize: "18px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
        paddingLeft: "16px", paddingRight: "16px",
      }, { text: product.title, level: "h3" })
      nodes[price] = mkNode(price, "heading", wrap, [], {
        fontSize: "20px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        paddingLeft: "16px", paddingRight: "16px",
      }, { text: product.price, level: "h4" })
      nodes[desc] = mkNode(desc, "text", wrap, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        lineHeight: "1.6", paddingLeft: "16px", paddingRight: "16px",
      }, { text: product.desc })
      nodes[btn] = mkNode(btn, "button", wrap, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "8px",
        whiteSpace: "nowrap", marginLeft: "16px", marginRight: "16px", marginBottom: "16px",
      }, { text: "Add to Cart", variant: "primary", size: "md" })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. Cart Summary
// ============================================================

const ecomCartSummary: ComponentDefinition = {
  id: "comp-ecom-cart-summary",
  name: "Cart Summary",
  category: "ecommerce",
  description: "Shopping cart summary with items, totals, and checkout button",
  build: () => {
    const sId = uid(), cId = uid(), cardId = uid(), headId = uid()
    const items = [
      { name: "Wireless Headphones", qty: "1", price: "$99.00" },
      { name: "Leather Backpack", qty: "2", price: "$258.00" },
      { name: "Minimalist Watch", qty: "1", price: "$249.00" },
    ]
    const itemIds = items.map(() => ({ row: uid(), img: uid(), info: uid(), name: uid(), qty: uid(), price: uid() }))
    const divId = uid(), totalRow = uid(), totalLabel = uid(), totalPrice = uid(), btnId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Cart Summary"),

      [cId]: mkNode(cId, "container", sId, [cardId], {
        display: "flex", flexDirection: "column", maxWidth: "560px", width: "100%",
        alignItems: "center",
      }),

      [cardId]: mkNode(cardId, "flex", cId, [headId, ...itemIds.map((it) => it.row), divId, totalRow, btnId], {
        display: "flex", flexDirection: "column", gap: "20px", width: "100%",
        paddingTop: "32px", paddingBottom: "32px", paddingLeft: "32px", paddingRight: "32px",
        backgroundColor: N.bg, borderRadius: "16px",
        boxShadow: N.cardShadow, borderWidth: "1px", borderStyle: "solid", borderColor: N.borderLight,
      }, { animation: "slide-up" }),

      [headId]: mkNode(headId, "heading", cardId, [], {
        fontSize: "24px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
      }, { text: "Your Cart", level: "h3" }),

      [divId]: mkNode(divId, "divider", cardId, [], {
        width: "100%",
      }, { dividerStyle: "solid" }),

      [totalRow]: mkNode(totalRow, "flex", cardId, [totalLabel, totalPrice], {
        display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "100%",
      }),
      [totalLabel]: mkNode(totalLabel, "heading", totalRow, [], {
        fontSize: "18px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
      }, { text: "Total", level: "h4" }),
      [totalPrice]: mkNode(totalPrice, "heading", totalRow, [], {
        fontSize: "20px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
      }, { text: "$606.00", level: "h4" }),

      [btnId]: mkNode(btnId, "button", cardId, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "8px",
        whiteSpace: "nowrap", width: "100%",
      }, { text: "Proceed to Checkout", variant: "primary", size: "md" }),
    }

    items.forEach((item, i) => {
      const { row, img, info, name, qty, price } = itemIds[i]
      nodes[row] = mkNode(row, "flex", cardId, [img, info, price], {
        display: "flex", flexDirection: "row", alignItems: "center", gap: "16px", width: "100%",
      })
      nodes[img] = mkNode(img, "image", row, [], {
        width: "56px", height: "56px", borderRadius: "8px",
      }, { src: getPlaceholder("product", i), alt: item.name, objectFit: "cover" })
      nodes[info] = mkNode(info, "flex", row, [name, qty], {
        display: "flex", flexDirection: "column", gap: "2px", flex: "1",
      })
      nodes[name] = mkNode(name, "text", info, [], {
        fontSize: "15px", fontWeight: "500", fontFamily: FONT, color: N.text,
      }, { text: item.name })
      nodes[qty] = mkNode(qty, "text", info, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
      }, { text: `Qty: ${item.qty}` })
      nodes[price] = mkNode(price, "text", row, [], {
        fontSize: "15px", fontWeight: "600", fontFamily: FONT, color: N.text,
      }, { text: item.price })
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[cardId].responsiveStyles = {
      mobile: { paddingLeft: "20px", paddingRight: "20px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 4. Checkout Steps
// ============================================================

const ecomCheckoutSteps: ComponentDefinition = {
  id: "comp-ecom-checkout-steps",
  name: "Checkout Steps",
  category: "ecommerce",
  description: "4-step checkout progress indicator with content area",
  build: () => {
    const sId = uid(), cId = uid(), stepsRow = uid(), contentArea = uid(), contentHead = uid(), contentDesc = uid()
    const steps = [
      { label: "Cart", icon: "shopping-cart", active: true },
      { label: "Shipping", icon: "truck", active: false },
      { label: "Payment", icon: "credit-card", active: false },
      { label: "Confirm", icon: "check", active: false },
    ]
    const stepIds = steps.map(() => ({ wrap: uid(), iconId: uid(), label: uid() }))
    const lineIds = [uid(), uid(), uid()]

    const stepsChildren: string[] = []
    steps.forEach((_, i) => {
      stepsChildren.push(stepIds[i].wrap)
      if (i < steps.length - 1) stepsChildren.push(lineIds[i])
    })

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Checkout Steps"),

      [cId]: mkNode(cId, "container", sId, [stepsRow, contentArea], {
        display: "flex", flexDirection: "column", maxWidth: "800px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [stepsRow]: mkNode(stepsRow, "flex", cId, stepsChildren, {
        display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center",
        width: "100%",
      }, { animation: "slide-up" }),

      [contentArea]: mkNode(contentArea, "flex", cId, [contentHead, contentDesc], {
        display: "flex", flexDirection: "column", gap: "16px", width: "100%",
        paddingTop: "40px", paddingBottom: "40px", paddingLeft: "32px", paddingRight: "32px",
        backgroundColor: N.bgAlt, borderRadius: "12px",
        borderWidth: "1px", borderStyle: "solid", borderColor: N.borderLight,
        alignItems: "center",
      }, { animation: "slide-up", animationDelay: "100ms" }),

      [contentHead]: mkNode(contentHead, "heading", contentArea, [], {
        fontSize: "24px", fontWeight: "600", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: "Review Your Cart", level: "h3" }),

      [contentDesc]: mkNode(contentDesc, "text", contentArea, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "480px",
      }, { text: "Review the items in your cart before proceeding to shipping." }),
    }

    steps.forEach((step, i) => {
      const { wrap, iconId, label } = stepIds[i]
      nodes[wrap] = mkNode(wrap, "flex", stepsRow, [iconId, label], {
        display: "flex", flexDirection: "column", alignItems: "center", gap: "8px",
      })
      nodes[iconId] = mkNode(iconId, "flex", wrap, [], {
        display: "flex", alignItems: "center", justifyContent: "center",
        width: "44px", height: "44px", borderRadius: "50%",
        backgroundColor: step.active ? N.primary : N.border,
      })
      // Add the icon inside the circle
      const innerIconId = uid()
      nodes[iconId].children = [innerIconId]
      nodes[innerIconId] = mkNode(innerIconId, "icon", iconId, [], {
        color: step.active ? N.textLight : N.textMuted,
      }, { iconName: step.icon, iconSize: 20 })
      nodes[label] = mkNode(label, "text", wrap, [], {
        fontSize: "13px", fontWeight: "500", fontFamily: FONT,
        color: step.active ? N.text : N.textMuted,
      }, { text: step.label })

      if (i < steps.length - 1) {
        nodes[lineIds[i]] = mkNode(lineIds[i], "divider", stepsRow, [], {
          flex: "1", width: "auto",
        }, { dividerStyle: "solid" })
      }
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[stepsRow].responsiveStyles = {
      mobile: { gap: "0px" },
    }
    nodes[contentArea].responsiveStyles = {
      mobile: { paddingLeft: "20px", paddingRight: "20px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 5. Product Reviews
// ============================================================

const ecomReviews: ComponentDefinition = {
  id: "comp-ecom-reviews",
  name: "Product Reviews",
  category: "ecommerce",
  description: "Product reviews section with average rating and review cards",
  build: () => {
    const sId = uid(), cId = uid(), headerArea = uid(), avgNum = uid(), avgLabel = uid()
    const avgStarsRow = uid()
    const avgStars = Array.from({ length: 5 }, () => uid())
    const gridId = uid()
    const reviews = [
      { stars: 5, text: "Absolutely love this product. The quality exceeded my expectations and it arrived quickly.", author: "Alex M.", date: "Jan 15, 2025" },
      { stars: 4, text: "Great value for the price. Minor packaging issue but the product itself is excellent.", author: "Jordan K.", date: "Feb 3, 2025" },
      { stars: 5, text: "Best purchase I have made this year. Already recommended it to friends and family.", author: "Sam W.", date: "Mar 12, 2025" },
    ]
    const reviewIds = reviews.map(() => ({
      card: uid(), starsRow: uid(), stars: Array.from({ length: 5 }, () => uid()),
      text: uid(), authorRow: uid(), author: uid(), date: uid(),
    }))

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Reviews"),

      [cId]: mkNode(cId, "container", sId, [headerArea, gridId], {
        display: "flex", flexDirection: "column", maxWidth: "1280px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headerArea]: mkNode(headerArea, "flex", cId, [avgNum, avgStarsRow, avgLabel], {
        display: "flex", flexDirection: "column", alignItems: "center", gap: "8px",
      }, { animation: "slide-up" }),

      [avgNum]: mkNode(avgNum, "heading", headerArea, [], {
        fontSize: "48px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
      }, { text: "4.8", level: "h2" }),

      [avgStarsRow]: mkNode(avgStarsRow, "flex", headerArea, avgStars, {
        display: "flex", flexDirection: "row", gap: "4px", alignItems: "center",
      }),

      [avgLabel]: mkNode(avgLabel, "text", headerArea, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
      }, { text: "Based on 128 reviews" }),

      [gridId]: mkNode(gridId, "grid", cId, reviewIds.map((r) => r.card), {
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "24px", width: "100%",
      }),
    }

    // Average stars
    avgStars.forEach((id) => {
      nodes[id] = mkNode(id, "icon", avgStarsRow, [], { color: N.primary }, { iconName: "star", iconSize: 20 })
    })

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[avgNum].responsiveStyles = {
      tablet: { fontSize: "40px" },
      mobile: { fontSize: "36px" },
    }
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_3COL

    reviews.forEach((review, i) => {
      const { card, starsRow, stars, text, authorRow, author, date } = reviewIds[i]
      nodes[card] = mkNode(card, "flex", gridId, [starsRow, text, authorRow], {
        display: "flex", flexDirection: "column", gap: "16px",
        paddingTop: "24px", paddingBottom: "24px", paddingLeft: "24px", paddingRight: "24px",
        backgroundColor: N.bg, borderRadius: "12px",
        boxShadow: N.cardShadow,
      }, { animation: "slide-up", animationDelay: `${(i + 1) * 100}ms` })
      nodes[starsRow] = mkNode(starsRow, "flex", card, stars, {
        display: "flex", flexDirection: "row", gap: "2px",
      })
      stars.forEach((starId, si) => {
        nodes[starId] = mkNode(starId, "icon", starsRow, [], {
          color: si < review.stars ? N.primary : N.border,
        }, { iconName: "star", iconSize: 16 })
      })
      nodes[text] = mkNode(text, "text", card, [], {
        fontSize: "14px", fontWeight: "400", fontFamily: FONT, color: N.text,
        lineHeight: "1.6",
      }, { text: review.text })
      nodes[authorRow] = mkNode(authorRow, "flex", card, [author, date], {
        display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "100%",
      })
      nodes[author] = mkNode(author, "text", authorRow, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT, color: N.text,
      }, { text: review.author })
      nodes[date] = mkNode(date, "text", authorRow, [], {
        fontSize: "13px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
      }, { text: review.date })
    })

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 6. Price Display
// ============================================================

const ecomPriceDisplay: ComponentDefinition = {
  id: "comp-ecom-price-display",
  name: "Price Display",
  category: "ecommerce",
  description: "Price section with discount badge and limited offer text",
  build: () => {
    const sId = uid(), cId = uid(), cardId = uid()
    const badgeId = uid(), badgeIcon = uid(), badgeText = uid()
    const priceRow = uid(), currentPrice = uid(), originalPrice = uid()
    const offerText = uid(), btnId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Price Display"),

      [cId]: mkNode(cId, "container", sId, [cardId], {
        display: "flex", flexDirection: "column", maxWidth: "480px", width: "100%",
        alignItems: "center",
      }),

      [cardId]: mkNode(cardId, "flex", cId, [badgeId, priceRow, offerText, btnId], {
        display: "flex", flexDirection: "column", gap: "20px", width: "100%",
        paddingTop: "40px", paddingBottom: "40px", paddingLeft: "32px", paddingRight: "32px",
        backgroundColor: N.bgAlt, borderRadius: "16px", alignItems: "center",
        borderWidth: "1px", borderStyle: "solid", borderColor: N.borderLight,
      }, { animation: "slide-up" }),

      // Discount badge
      [badgeId]: mkNode(badgeId, "flex", cardId, [badgeIcon, badgeText], {
        display: "flex", flexDirection: "row", gap: "6px", alignItems: "center",
        paddingTop: "6px", paddingBottom: "6px", paddingLeft: "12px", paddingRight: "12px",
        backgroundColor: N.primary, borderRadius: "999px",
      }),
      [badgeIcon]: mkNode(badgeIcon, "icon", badgeId, [], {
        color: N.textLight,
      }, { iconName: "tag", iconSize: 14 }),
      [badgeText]: mkNode(badgeText, "text", badgeId, [], {
        fontSize: "13px", fontWeight: "600", fontFamily: FONT, color: N.textLight,
      }, { text: "40% OFF" }),

      // Price row
      [priceRow]: mkNode(priceRow, "flex", cardId, [currentPrice, originalPrice], {
        display: "flex", flexDirection: "row", gap: "16px", alignItems: "baseline",
      }),
      [currentPrice]: mkNode(currentPrice, "heading", priceRow, [], {
        fontSize: "48px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
      }, { text: "$59.00", level: "h2", animation: "slide-up", animationDelay: "100ms" }),
      [originalPrice]: mkNode(originalPrice, "text", priceRow, [], {
        fontSize: "24px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textDecoration: "line-through",
      }, { text: "$99.00" }),

      // Offer text
      [offerText]: mkNode(offerText, "text", cardId, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT, color: N.textMuted,
        textAlign: "center",
      }, { text: "Limited offer — Ends in 48 hours", animation: "slide-up", animationDelay: "200ms" }),

      // CTA button
      [btnId]: mkNode(btnId, "button", cardId, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "8px",
        whiteSpace: "nowrap", width: "100%",
      }, { text: "Buy Now", variant: "primary", size: "md", animation: "slide-up", animationDelay: "300ms" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[currentPrice].responsiveStyles = {
      tablet: { fontSize: "40px" },
      mobile: { fontSize: "36px" },
    }
    nodes[cardId].responsiveStyles = {
      mobile: { paddingLeft: "20px", paddingRight: "20px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Registry
// ============================================================

export const ecommerceComponents: ComponentDefinition[] = [
  ecomProductCard,
  ecomProductGrid,
  ecomCartSummary,
  ecomCheckoutSteps,
  ecomReviews,
  ecomPriceDisplay,
]
