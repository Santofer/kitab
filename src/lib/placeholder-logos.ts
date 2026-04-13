// Inline SVG data URI placeholder logos — 12 distinct designs
// Used as default src for logo-type images in component library

const svg = (content: string, w = 120, h = 40) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${content}</svg>`)}`

export const LOGO_PLACEHOLDERS: string[] = [
  // 1. Circle + text
  svg(`<rect fill="#f0f0f0" width="120" height="40" rx="4"/><circle cx="20" cy="20" r="10" fill="#bbb"/><rect x="38" y="14" width="60" height="12" rx="3" fill="#ccc"/>`),
  // 2. Square + text
  svg(`<rect fill="#ebebeb" width="120" height="40" rx="4"/><rect x="10" y="10" width="20" height="20" rx="3" fill="#aaa"/><rect x="38" y="14" width="55" height="12" rx="3" fill="#c0c0c0"/>`),
  // 3. Diamond + text
  svg(`<rect fill="#f5f5f5" width="120" height="40" rx="4"/><rect x="10" y="10" width="16" height="16" rx="2" fill="#b0b0b0" transform="rotate(45 18 18)"/><rect x="38" y="14" width="65" height="12" rx="3" fill="#ccc"/>`),
  // 4. Two bars + text
  svg(`<rect fill="#e8e8e8" width="120" height="40" rx="4"/><rect x="10" y="10" width="8" height="20" rx="2" fill="#aaa"/><rect x="22" y="14" width="8" height="12" rx="2" fill="#bbb"/><rect x="38" y="14" width="58" height="12" rx="3" fill="#c5c5c5"/>`),
  // 5. Triangle + text
  svg(`<rect fill="#f2f2f2" width="120" height="40" rx="4"/><polygon points="20,8 32,32 8,32" fill="#b5b5b5"/><rect x="40" y="14" width="60" height="12" rx="3" fill="#ccc"/>`),
  // 6. Stacked lines + text
  svg(`<rect fill="#ededed" width="120" height="40" rx="4"/><rect x="10" y="10" width="20" height="4" rx="2" fill="#aaa"/><rect x="10" y="18" width="16" height="4" rx="2" fill="#bbb"/><rect x="10" y="26" width="20" height="4" rx="2" fill="#aaa"/><rect x="38" y="14" width="50" height="12" rx="3" fill="#c0c0c0"/>`),
  // 7. Dot grid + text
  svg(`<rect fill="#f0f0f0" width="120" height="40" rx="4"/><circle cx="14" cy="14" r="3" fill="#aaa"/><circle cx="24" cy="14" r="3" fill="#bbb"/><circle cx="14" cy="24" r="3" fill="#bbb"/><circle cx="24" cy="24" r="3" fill="#aaa"/><rect x="38" y="14" width="62" height="12" rx="3" fill="#ccc"/>`),
  // 8. Hexagon + text
  svg(`<rect fill="#e8e8e8" width="120" height="40" rx="4"/><polygon points="20,6 30,13 30,27 20,34 10,27 10,13" fill="#b0b0b0"/><rect x="38" y="14" width="55" height="12" rx="3" fill="#c5c5c5"/>`),
  // 9. Ring + text
  svg(`<rect fill="#f5f5f5" width="120" height="40" rx="4"/><circle cx="20" cy="20" r="10" fill="none" stroke="#aaa" stroke-width="3"/><rect x="38" y="14" width="60" height="12" rx="3" fill="#ccc"/>`),
  // 10. Arrow + text
  svg(`<rect fill="#ebebeb" width="120" height="40" rx="4"/><polygon points="10,20 22,10 22,16 32,16 32,24 22,24 22,30" fill="#b5b5b5"/><rect x="40" y="14" width="58" height="12" rx="3" fill="#c0c0c0"/>`),
  // 11. Star + text
  svg(`<rect fill="#f2f2f2" width="120" height="40" rx="4"/><polygon points="20,6 23,16 34,16 25,22 28,32 20,26 12,32 15,22 6,16 17,16" fill="#b0b0b0"/><rect x="40" y="14" width="55" height="12" rx="3" fill="#ccc"/>`),
  // 12. Pill + text
  svg(`<rect fill="#ededed" width="120" height="40" rx="4"/><rect x="8" y="12" width="24" height="16" rx="8" fill="#aaa"/><rect x="40" y="14" width="60" height="12" rx="3" fill="#c5c5c5"/>`),
]

export function getLogoPlaceholder(index: number): string {
  return LOGO_PLACEHOLDERS[index % LOGO_PLACEHOLDERS.length]
}
