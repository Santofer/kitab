import type { GlobalStyles } from "@/types"

export interface ThemePreset {
  id: string
  name: string
  description: string
  preview: { bg: string; primary: string; secondary: string; text: string }
  globalStyles: Partial<GlobalStyles>
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "minimal",
    name: "Minimal",
    description: "Clean and modern with subtle accents",
    preview: { bg: "#ffffff", primary: "#111111", secondary: "#6b7280", text: "#111111" },
    globalStyles: {
      colors: {
        primary: "#111111",
        secondary: "#6b7280",
        accent: "#3b82f6",
        background: "#ffffff",
        foreground: "#111111",
        muted: "#f9fafb",
      },
      fonts: {
        heading: "Inter",
        body: "Inter",
        accent: "Inter",
      },
      spacing: { sectionPadding: "80px 24px", maxWidth: "1200px" },
    },
  },
  {
    id: "corporate",
    name: "Corporate",
    description: "Professional and trustworthy",
    preview: { bg: "#ffffff", primary: "#1e40af", secondary: "#1e3a5f", text: "#1e293b" },
    globalStyles: {
      colors: {
        primary: "#1e40af",
        secondary: "#1e3a5f",
        accent: "#0ea5e9",
        background: "#ffffff",
        foreground: "#1e293b",
        muted: "#f1f5f9",
      },
      fonts: {
        heading: "Merriweather",
        body: "Source Sans 3",
        accent: "Source Sans 3",
      },
      spacing: { sectionPadding: "80px 24px", maxWidth: "1200px" },
    },
  },
  {
    id: "creative",
    name: "Creative",
    description: "Bold colors and playful typography",
    preview: { bg: "#faf5ff", primary: "#7c3aed", secondary: "#ec4899", text: "#1e1b4b" },
    globalStyles: {
      colors: {
        primary: "#7c3aed",
        secondary: "#ec4899",
        accent: "#f59e0b",
        background: "#faf5ff",
        foreground: "#1e1b4b",
        muted: "#f3e8ff",
      },
      fonts: {
        heading: "Space Grotesk",
        body: "DM Sans",
        accent: "Space Grotesk",
      },
      spacing: { sectionPadding: "96px 24px", maxWidth: "1280px" },
    },
  },
  {
    id: "bold",
    name: "Bold",
    description: "High contrast and impactful",
    preview: { bg: "#0f172a", primary: "#f97316", secondary: "#06b6d4", text: "#f8fafc" },
    globalStyles: {
      colors: {
        primary: "#f97316",
        secondary: "#06b6d4",
        accent: "#22d3ee",
        background: "#0f172a",
        foreground: "#f8fafc",
        muted: "#1e293b",
      },
      fonts: {
        heading: "Outfit",
        body: "Inter",
        accent: "Outfit",
      },
      spacing: { sectionPadding: "96px 24px", maxWidth: "1280px" },
      darkMode: true,
    },
  },
  {
    id: "luxury",
    name: "Luxury",
    description: "Elegant with serif typography",
    preview: { bg: "#0c0a09", primary: "#d4a574", secondary: "#a8a29e", text: "#fafaf9" },
    globalStyles: {
      colors: {
        primary: "#d4a574",
        secondary: "#a8a29e",
        accent: "#c2855a",
        background: "#0c0a09",
        foreground: "#fafaf9",
        muted: "#1c1917",
      },
      fonts: {
        heading: "Playfair Display",
        body: "Lora",
        accent: "Playfair Display",
      },
      spacing: { sectionPadding: "100px 32px", maxWidth: "1100px" },
      darkMode: true,
    },
  },
  {
    id: "tech",
    name: "Tech",
    description: "Modern startup aesthetic",
    preview: { bg: "#09090b", primary: "#a855f7", secondary: "#6366f1", text: "#fafafa" },
    globalStyles: {
      colors: {
        primary: "#a855f7",
        secondary: "#6366f1",
        accent: "#22d3ee",
        background: "#09090b",
        foreground: "#fafafa",
        muted: "#18181b",
      },
      fonts: {
        heading: "Sora",
        body: "Inter",
        accent: "JetBrains Mono",
      },
      spacing: { sectionPadding: "80px 24px", maxWidth: "1200px" },
      darkMode: true,
    },
  },
  {
    id: "nature",
    name: "Nature",
    description: "Organic and earthy tones",
    preview: { bg: "#fefce8", primary: "#16a34a", secondary: "#854d0e", text: "#1a2e05" },
    globalStyles: {
      colors: {
        primary: "#16a34a",
        secondary: "#854d0e",
        accent: "#ea580c",
        background: "#fefce8",
        foreground: "#1a2e05",
        muted: "#ecfccb",
      },
      fonts: {
        heading: "Fraunces",
        body: "Nunito",
        accent: "Fraunces",
      },
      spacing: { sectionPadding: "80px 24px", maxWidth: "1200px" },
    },
  },
  {
    id: "warm",
    name: "Warm",
    description: "Cozy and inviting with warm colors",
    preview: { bg: "#fffbeb", primary: "#ea580c", secondary: "#b45309", text: "#451a03" },
    globalStyles: {
      colors: {
        primary: "#ea580c",
        secondary: "#b45309",
        accent: "#dc2626",
        background: "#fffbeb",
        foreground: "#451a03",
        muted: "#fef3c7",
      },
      fonts: {
        heading: "Crimson Text",
        body: "Lato",
        accent: "Crimson Text",
      },
      spacing: { sectionPadding: "80px 24px", maxWidth: "1200px" },
    },
  },
  {
    id: "ocean",
    name: "Ocean",
    description: "Cool blues with a calm feel",
    preview: { bg: "#f0f9ff", primary: "#0284c7", secondary: "#0369a1", text: "#082f49" },
    globalStyles: {
      colors: {
        primary: "#0284c7",
        secondary: "#0369a1",
        accent: "#14b8a6",
        background: "#f0f9ff",
        foreground: "#082f49",
        muted: "#e0f2fe",
      },
      fonts: {
        heading: "Poppins",
        body: "Open Sans",
        accent: "Poppins",
      },
      spacing: { sectionPadding: "80px 24px", maxWidth: "1200px" },
    },
  },
  {
    id: "mono",
    name: "Monochrome",
    description: "Grayscale sophistication",
    preview: { bg: "#ffffff", primary: "#171717", secondary: "#525252", text: "#171717" },
    globalStyles: {
      colors: {
        primary: "#171717",
        secondary: "#525252",
        accent: "#737373",
        background: "#ffffff",
        foreground: "#171717",
        muted: "#f5f5f5",
      },
      fonts: {
        heading: "Archivo",
        body: "Roboto",
        accent: "Archivo",
      },
      spacing: { sectionPadding: "80px 24px", maxWidth: "1200px" },
    },
  },
  {
    id: "startup",
    name: "Startup",
    description: "Vibrant gradient-inspired startup vibe",
    preview: { bg: "#f8faff", primary: "#6366f1", secondary: "#8b5cf6", text: "#1e1b4b" },
    globalStyles: {
      colors: {
        primary: "#6366f1",
        secondary: "#8b5cf6",
        accent: "#06b6d4",
        background: "#f8faff",
        foreground: "#1e1b4b",
        muted: "#eef2ff",
      },
      fonts: {
        heading: "Plus Jakarta Sans",
        body: "Inter",
        accent: "Plus Jakarta Sans",
      },
      spacing: { sectionPadding: "80px 24px", maxWidth: "1200px" },
    },
  },
  {
    id: "magazine",
    name: "Magazine",
    description: "Editorial elegance with serif headings",
    preview: { bg: "#fafaf9", primary: "#dc2626", secondary: "#171717", text: "#0a0a0a" },
    globalStyles: {
      colors: {
        primary: "#dc2626",
        secondary: "#171717",
        accent: "#dc2626",
        background: "#fafaf9",
        foreground: "#0a0a0a",
        muted: "#f5f5f4",
      },
      fonts: {
        heading: "DM Serif Display",
        body: "Source Serif 4",
        accent: "DM Serif Display",
      },
      spacing: { sectionPadding: "80px 24px", maxWidth: "1200px" },
    },
  },
  {
    id: "retro",
    name: "Retro",
    description: "Warm nostalgic palette with rounded shapes",
    preview: { bg: "#fef7ed", primary: "#c2410c", secondary: "#a16207", text: "#431407" },
    globalStyles: {
      colors: {
        primary: "#c2410c",
        secondary: "#a16207",
        accent: "#15803d",
        background: "#fef7ed",
        foreground: "#431407",
        muted: "#fff7ed",
      },
      fonts: {
        heading: "Bricolage Grotesque",
        body: "Nunito",
        accent: "Bricolage Grotesque",
      },
      spacing: { sectionPadding: "80px 24px", maxWidth: "1200px" },
    },
  },
  {
    id: "neon",
    name: "Neon",
    description: "Dark with vibrant neon accents",
    preview: { bg: "#0a0a0a", primary: "#22d3ee", secondary: "#a855f7", text: "#fafafa" },
    globalStyles: {
      colors: {
        primary: "#22d3ee",
        secondary: "#a855f7",
        accent: "#f472b6",
        background: "#0a0a0a",
        foreground: "#fafafa",
        muted: "#171717",
      },
      fonts: {
        heading: "Space Grotesk",
        body: "Inter",
        accent: "JetBrains Mono",
      },
      spacing: { sectionPadding: "80px 24px", maxWidth: "1200px" },
      darkMode: true,
    },
  },
  {
    id: "pastel",
    name: "Pastel",
    description: "Soft pastel palette with gentle tones",
    preview: { bg: "#fdf4ff", primary: "#c084fc", secondary: "#f9a8d4", text: "#581c87" },
    globalStyles: {
      colors: {
        primary: "#c084fc",
        secondary: "#f9a8d4",
        accent: "#67e8f9",
        background: "#fdf4ff",
        foreground: "#581c87",
        muted: "#fae8ff",
      },
      fonts: {
        heading: "Quicksand",
        body: "Nunito Sans",
        accent: "Quicksand",
      },
      spacing: { sectionPadding: "80px 24px", maxWidth: "1200px" },
    },
  },
  {
    id: "brutalist",
    name: "Brutalist",
    description: "Raw and bold with high contrast",
    preview: { bg: "#ffffff", primary: "#000000", secondary: "#000000", text: "#000000" },
    globalStyles: {
      colors: {
        primary: "#000000",
        secondary: "#000000",
        accent: "#ff0000",
        background: "#ffffff",
        foreground: "#000000",
        muted: "#f0f0f0",
      },
      fonts: {
        heading: "Space Mono",
        body: "IBM Plex Mono",
        accent: "Space Mono",
      },
      spacing: { sectionPadding: "80px 24px", maxWidth: "1200px" },
    },
  },
]
