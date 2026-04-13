// ============================================================
// Element Usage Tracker — localStorage-based favorites & recents
// ============================================================

const STORAGE_KEY = "kitab-element-usage"

export interface ElementUsage {
  type: string       // NodeType
  count: number      // total times used
  lastUsed: number   // timestamp
  favorited: boolean // user explicitly favorited
}

// ---- Internal helpers ----

function loadUsages(): Record<string, ElementUsage> {
  if (typeof window === "undefined") return {}
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    return JSON.parse(raw) as Record<string, ElementUsage>
  } catch {
    return {}
  }
}

function saveUsages(usages: Record<string, ElementUsage>): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(usages))
  } catch {
    // localStorage full or unavailable — silently ignore
  }
}

function ensureEntry(usages: Record<string, ElementUsage>, type: string): ElementUsage {
  if (!usages[type]) {
    usages[type] = { type, count: 0, lastUsed: 0, favorited: false }
  }
  return usages[type]
}

// ---- Public API ----

/** Record that an element type was used (added to canvas) */
export function trackElementUsage(type: string): void {
  const usages = loadUsages()
  const entry = ensureEntry(usages, type)
  entry.count += 1
  entry.lastUsed = Date.now()
  saveUsages(usages)
}

/** Get all element usage records */
export function getElementUsages(): ElementUsage[] {
  return Object.values(loadUsages())
}

/** Get recently used element types, sorted by lastUsed descending */
export function getRecentElements(limit = 6): string[] {
  const usages = Object.values(loadUsages())
    .filter((u) => u.lastUsed > 0)
    .sort((a, b) => b.lastUsed - a.lastUsed)
    .slice(0, limit)
  return usages.map((u) => u.type)
}

/** Get most frequently used element types, sorted by count descending */
export function getFrequentElements(limit = 6): string[] {
  const usages = Object.values(loadUsages())
    .filter((u) => u.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
  return usages.map((u) => u.type)
}

/** Get all favorited element types */
export function getFavoriteElements(): string[] {
  return Object.values(loadUsages())
    .filter((u) => u.favorited)
    .map((u) => u.type)
}

/** Toggle favorite state for an element type. Returns new favorite state. */
export function toggleFavorite(type: string): boolean {
  const usages = loadUsages()
  const entry = ensureEntry(usages, type)
  entry.favorited = !entry.favorited
  saveUsages(usages)
  return entry.favorited
}

/** Check if an element type is favorited */
export function isFavorite(type: string): boolean {
  const usages = loadUsages()
  return usages[type]?.favorited ?? false
}
