import type { FontConfig, GoogleFont } from "@/types/fonts"

// ---- Build Google Fonts URL ----

export function buildGoogleFontsUrl(fonts: FontConfig[]): string | null {
  const googleFonts = fonts.filter((f) => f.source === "google")
  if (googleFonts.length === 0) return null

  const families = googleFonts.map((f) => {
    const weights = f.weights.join(";")
    return `family=${encodeURIComponent(f.family)}:wght@${weights}`
  })

  return `https://fonts.googleapis.com/css2?${families.join("&")}&display=swap`
}

// ---- Fetch Google Fonts list ----

const CACHE_KEY = "google-fonts-list"
const CACHE_DURATION = 24 * 60 * 60 * 1000 // 24 hours

let fontsCache: GoogleFont[] | null = null

export async function fetchGoogleFontsList(): Promise<GoogleFont[]> {
  // Memory cache
  if (fontsCache) return fontsCache

  // LocalStorage cache
  if (typeof window !== "undefined") {
    try {
      const cached = localStorage.getItem(CACHE_KEY)
      if (cached) {
        const { data, timestamp } = JSON.parse(cached)
        if (Date.now() - timestamp < CACHE_DURATION) {
          fontsCache = data
          return data
        }
      }
    } catch {
      // ignore
    }
  }

  // Fetch from Google Fonts API (no key needed for webfonts API)
  try {
    const res = await fetch(
      "https://www.googleapis.com/webfonts/v1/webfonts?key=AIzaSyBwIX97bVWr3-6AIUvGkcNnmFgirefZ-20&sort=popularity"
    )
    if (!res.ok) {
      // Fallback: return a curated list of popular fonts
      return getPopularFontsFallback()
    }
    const json = await res.json()
    const fonts: GoogleFont[] = json.items.map((item: { family: string; variants: string[]; category: string }) => ({
      family: item.family,
      variants: item.variants,
      category: item.category,
    }))

    // Cache
    fontsCache = fonts
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ data: fonts, timestamp: Date.now() }))
      } catch {
        // Storage full
      }
    }

    return fonts
  } catch {
    return getPopularFontsFallback()
  }
}

// ---- Search fonts ----

export function searchFonts(fonts: GoogleFont[], query: string): GoogleFont[] {
  const q = query.toLowerCase().trim()
  if (!q) return fonts.slice(0, 50) // Return first 50 popular fonts
  return fonts.filter((f) => f.family.toLowerCase().includes(q)).slice(0, 30)
}

// ---- Filter by category ----

export function filterFontsByCategory(fonts: GoogleFont[], category: string): GoogleFont[] {
  if (category === "all") return fonts
  return fonts.filter((f) => f.category === category)
}

// ---- Fallback popular fonts ----

function getPopularFontsFallback(): GoogleFont[] {
  return [
    { family: "Inter", variants: ["300", "400", "500", "600", "700"], category: "sans-serif" },
    { family: "Roboto", variants: ["300", "400", "500", "700"], category: "sans-serif" },
    { family: "Open Sans", variants: ["300", "400", "600", "700"], category: "sans-serif" },
    { family: "Lato", variants: ["300", "400", "700"], category: "sans-serif" },
    { family: "Montserrat", variants: ["300", "400", "500", "600", "700"], category: "sans-serif" },
    { family: "Poppins", variants: ["300", "400", "500", "600", "700"], category: "sans-serif" },
    { family: "Source Sans 3", variants: ["300", "400", "600", "700"], category: "sans-serif" },
    { family: "Nunito", variants: ["300", "400", "600", "700"], category: "sans-serif" },
    { family: "Raleway", variants: ["300", "400", "500", "600", "700"], category: "sans-serif" },
    { family: "DM Sans", variants: ["400", "500", "700"], category: "sans-serif" },
    { family: "Space Grotesk", variants: ["300", "400", "500", "600", "700"], category: "sans-serif" },
    { family: "Plus Jakarta Sans", variants: ["300", "400", "500", "600", "700"], category: "sans-serif" },
    { family: "Outfit", variants: ["300", "400", "500", "600", "700"], category: "sans-serif" },
    { family: "Manrope", variants: ["300", "400", "500", "600", "700"], category: "sans-serif" },
    { family: "Playfair Display", variants: ["400", "500", "600", "700"], category: "serif" },
    { family: "Merriweather", variants: ["300", "400", "700"], category: "serif" },
    { family: "Lora", variants: ["400", "500", "600", "700"], category: "serif" },
    { family: "Cormorant Garamond", variants: ["300", "400", "500", "600", "700"], category: "serif" },
    { family: "Libre Baskerville", variants: ["400", "700"], category: "serif" },
    { family: "DM Serif Display", variants: ["400"], category: "serif" },
    { family: "JetBrains Mono", variants: ["300", "400", "500", "600", "700"], category: "monospace" },
    { family: "Fira Code", variants: ["300", "400", "500", "600", "700"], category: "monospace" },
    { family: "Space Mono", variants: ["400", "700"], category: "monospace" },
    { family: "Pacifico", variants: ["400"], category: "handwriting" },
    { family: "Caveat", variants: ["400", "500", "600", "700"], category: "handwriting" },
    { family: "Bebas Neue", variants: ["400"], category: "display" },
    { family: "Oswald", variants: ["300", "400", "500", "600", "700"], category: "display" },
    { family: "Anton", variants: ["400"], category: "display" },
  ]
}
