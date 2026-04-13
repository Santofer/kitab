export interface Breakpoint {
  id: string
  label: string
  width: number
  isBase?: boolean
}

export const DEFAULT_BREAKPOINTS: Breakpoint[] = [
  { id: "desktop", label: "Desktop", width: 1200, isBase: true },
  { id: "laptop", label: "Laptop", width: 1024 },
  { id: "tablet", label: "Tablet", width: 810 },
  { id: "mobile-l", label: "Mobile L", width: 480 },
  { id: "mobile", label: "Mobile", width: 390 },
]
