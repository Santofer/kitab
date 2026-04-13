/**
 * ACSS (Automatic CSS) variable categories for the context menu.
 * Organized to match Automatic.css panel structure.
 */

export interface AcssVariable {
  name: string       // e.g. "--text-s"
  label: string      // e.g. "Text S"
  cssValue: string   // e.g. "var(--text-s)"
}

export interface AcssCategory {
  id: string
  label: string
  icon?: string
  variables: AcssVariable[]
}

function v(name: string, label: string): AcssVariable {
  return { name, label, cssValue: `var(${name})` }
}

export const ACSS_CATEGORIES: AcssCategory[] = [
  {
    id: "typography",
    label: "Typography",
    variables: [
      v("--text-xs", "Text XS"),
      v("--text-s", "Text S"),
      v("--text-m", "Text M"),
      v("--text-l", "Text L"),
      v("--text-xl", "Text XL"),
      v("--text-xxl", "Text XXL"),
      v("--text-xxxl", "Text XXXL"),
      v("--h1", "H1"),
      v("--h2", "H2"),
      v("--h3", "H3"),
      v("--h4", "H4"),
      v("--h5", "H5"),
      v("--h6", "H6"),
    ],
  },
  {
    id: "colors-primary",
    label: "Primary",
    variables: [
      v("--primary", "Primary"),
      v("--primary-light", "Primary Light"),
      v("--primary-dark", "Primary Dark"),
      v("--primary-ultra-light", "Primary Ultra Light"),
      v("--primary-ultra-dark", "Primary Ultra Dark"),
      v("--primary-hover", "Primary Hover"),
      v("--primary-medium", "Primary Medium"),
      v("--primary-trans-10", "Primary 10%"),
      v("--primary-trans-20", "Primary 20%"),
      v("--primary-trans-30", "Primary 30%"),
      v("--primary-trans-50", "Primary 50%"),
      v("--primary-trans-70", "Primary 70%"),
      v("--primary-trans-90", "Primary 90%"),
      v("--primary-trans-40", "Primary 40%"),
      v("--primary-trans-60", "Primary 60%"),
      v("--primary-trans-80", "Primary 80%"),
      v("--primary-light-trans", "Primary Light Trans"),
      v("--primary-ultra-light-trans", "Primary UL Trans"),
      v("--primary-dark-trans", "Primary Dark Trans"),
      v("--primary-ultra-dark-trans", "Primary UD Trans"),
    ],
  },
  {
    id: "colors-secondary",
    label: "Secondary",
    variables: [
      v("--secondary", "Secondary"),
      v("--secondary-light", "Secondary Light"),
      v("--secondary-dark", "Secondary Dark"),
      v("--secondary-ultra-light", "Sec. Ultra Light"),
      v("--secondary-ultra-dark", "Sec. Ultra Dark"),
      v("--secondary-hover", "Secondary Hover"),
      v("--secondary-medium", "Secondary Medium"),
      v("--secondary-trans-10", "Secondary 10%"),
      v("--secondary-trans-30", "Secondary 30%"),
      v("--secondary-trans-50", "Secondary 50%"),
      v("--secondary-trans-70", "Secondary 70%"),
      v("--secondary-trans-90", "Secondary 90%"),
      v("--secondary-trans-20", "Secondary 20%"),
      v("--secondary-trans-40", "Secondary 40%"),
      v("--secondary-trans-60", "Secondary 60%"),
      v("--secondary-trans-80", "Secondary 80%"),
      v("--secondary-light-trans", "Secondary Light Trans"),
      v("--secondary-ultra-light-trans", "Secondary UL Trans"),
      v("--secondary-dark-trans", "Secondary Dark Trans"),
      v("--secondary-ultra-dark-trans", "Secondary UD Trans"),
    ],
  },
  {
    id: "colors-accent",
    label: "Accent",
    variables: [
      v("--accent", "Accent"),
      v("--accent-light", "Accent Light"),
      v("--accent-dark", "Accent Dark"),
      v("--accent-ultra-light", "Accent Ultra Light"),
      v("--accent-ultra-dark", "Accent Ultra Dark"),
      v("--accent-hover", "Accent Hover"),
      v("--accent-medium", "Accent Medium"),
      v("--accent-trans-10", "Accent 10%"),
      v("--accent-trans-30", "Accent 30%"),
      v("--accent-trans-50", "Accent 50%"),
      v("--accent-trans-70", "Accent 70%"),
      v("--accent-trans-90", "Accent 90%"),
      v("--accent-trans-20", "Accent 20%"),
      v("--accent-trans-40", "Accent 40%"),
      v("--accent-trans-60", "Accent 60%"),
      v("--accent-trans-80", "Accent 80%"),
      v("--accent-light-trans", "Accent Light Trans"),
      v("--accent-ultra-light-trans", "Accent UL Trans"),
      v("--accent-dark-trans", "Accent Dark Trans"),
      v("--accent-ultra-dark-trans", "Accent UD Trans"),
    ],
  },
  {
    id: "colors-base",
    label: "Base & Neutral",
    variables: [
      v("--base", "Base"),
      v("--base-light", "Base Light"),
      v("--base-dark", "Base Dark"),
      v("--base-ultra-light", "Base Ultra Light"),
      v("--base-ultra-dark", "Base Ultra Dark"),
      v("--neutral", "Neutral"),
      v("--neutral-light", "Neutral Light"),
      v("--neutral-dark", "Neutral Dark"),
      v("--neutral-ultra-light", "Neutral Ultra Light"),
      v("--neutral-ultra-dark", "Neutral Ultra Dark"),
      v("--base-trans-10", "Base 10%"),
      v("--base-trans-30", "Base 30%"),
      v("--base-trans-50", "Base 50%"),
      v("--neutral-trans-10", "Neutral 10%"),
      v("--neutral-trans-30", "Neutral 30%"),
      v("--neutral-trans-50", "Neutral 50%"),
      v("--background", "Background"),
      v("--foreground", "Foreground"),
      v("--muted", "Muted"),
    ],
  },
  {
    id: "colors-status",
    label: "Status",
    variables: [
      v("--success", "Success"),
      v("--success-light", "Success Light"),
      v("--success-dark", "Success Dark"),
      v("--danger", "Danger"),
      v("--danger-light", "Danger Light"),
      v("--danger-dark", "Danger Dark"),
      v("--warning", "Warning"),
      v("--warning-light", "Warning Light"),
      v("--info", "Info"),
      v("--info-light", "Info Light"),
    ],
  },
  {
    id: "colors-bw",
    label: "Black & White",
    variables: [
      v("--white", "White"),
      v("--black", "Black"),
      v("--white-trans-10", "White 10%"),
      v("--white-trans-20", "White 20%"),
      v("--white-trans-30", "White 30%"),
      v("--white-trans-50", "White 50%"),
      v("--white-trans-70", "White 70%"),
      v("--black-trans-10", "Black 10%"),
      v("--black-trans-20", "Black 20%"),
      v("--black-trans-30", "Black 30%"),
      v("--black-trans-50", "Black 50%"),
      v("--black-trans-70", "Black 70%"),
    ],
  },
  {
    id: "spacing",
    label: "Space",
    variables: [
      v("--space-xxs", "Space XXS"),
      v("--space-xs", "Space XS"),
      v("--space-s", "Space S"),
      v("--space-m", "Space M"),
      v("--space-l", "Space L"),
      v("--space-xl", "Space XL"),
      v("--space-xxl", "Space XXL"),
    ],
  },
  {
    id: "section",
    label: "Section",
    variables: [
      v("--section-space-s", "Section S"),
      v("--section-space-m", "Section M"),
      v("--section-space-l", "Section L"),
    ],
  },
  {
    id: "gaps",
    label: "Gaps",
    variables: [
      v("--container-gap", "Container Gap"),
      v("--grid-gap", "Grid Gap"),
      v("--content-gap", "Content Gap"),
      v("--section-gap", "Section Gap"),
    ],
  },
  {
    id: "width",
    label: "Width",
    variables: [
      v("--width-xs", "Width XS"),
      v("--width-s", "Width S"),
      v("--width-m", "Width M"),
      v("--width-l", "Width L"),
      v("--width-xl", "Width XL"),
      v("--content-width", "Content Width"),
      v("--website-width", "Website Width"),
      v("--grid-width", "Grid Width"),
    ],
  },
  {
    id: "radius",
    label: "Radius",
    variables: [
      v("--radius-xs", "Radius XS"),
      v("--radius-s", "Radius S"),
      v("--radius-m", "Radius M"),
      v("--radius-l", "Radius L"),
      v("--radius-xl", "Radius XL"),
      v("--radius-circle", "Circle"),
      v("--radius-pill", "Pill"),
    ],
  },
  {
    id: "header",
    label: "Header",
    variables: [
      v("--header-height", "Header Height"),
    ],
  },
  {
    id: "fonts",
    label: "Fonts",
    variables: [
      v("--gs-font-heading", "Heading Font"),
      v("--gs-font-body", "Body Font"),
    ],
  },
]

/** Flat list of all ACSS variables for search */
export const ALL_ACSS_VARIABLES: AcssVariable[] = ACSS_CATEGORIES.flatMap(
  (cat) => cat.variables
)
