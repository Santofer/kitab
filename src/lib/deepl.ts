// ============================================================
// DeepL API Free — Translation service
// ============================================================

const DEEPL_API_URL = "https://api-free.deepl.com/v2/translate"
const DEEPL_AUTH_KEY = "ca65f52f-6fe0-174d-e77d-b9a71b6ffac3:fx"

// Map short language codes to DeepL target codes
const LANG_MAP: Record<string, string> = {
  fr: "FR",
  en: "EN",
  ar: "AR",
  es: "ES",
  de: "DE",
  it: "IT",
  pt: "PT-PT",
  nl: "NL",
  tr: "TR",
  zh: "ZH",
  ja: "JA",
  ko: "KO",
  ru: "RU",
  pl: "PL",
  sv: "SV",
  da: "DA",
  fi: "FI",
  el: "EL",
  cs: "CS",
  ro: "RO",
  hu: "HU",
  bg: "BG",
  sk: "SK",
  sl: "SL",
  lt: "LT",
  lv: "LV",
  et: "ET",
}

/**
 * Translate an array of texts using the DeepL API Free.
 * Preserves HTML tags with `tag_handling: "html"`.
 *
 * @param texts - Array of strings to translate (can contain HTML)
 * @param targetLang - Target language code (e.g. "en", "fr", "ar")
 * @param sourceLang - Optional source language code (auto-detected if omitted)
 * @returns Array of translated strings (same length as input)
 */
export async function translateWithDeepL(
  texts: string[],
  targetLang: string,
  sourceLang?: string
): Promise<string[]> {
  if (texts.length === 0) return []

  // Filter out empty texts but remember their positions
  const indexedTexts = texts.map((t, i) => ({ index: i, text: t }))
  const nonEmpty = indexedTexts.filter(({ text }) => text && text.trim().length > 0)

  if (nonEmpty.length === 0) return texts // all empty

  const deepLTarget = LANG_MAP[targetLang] || targetLang.toUpperCase()
  const deepLSource = sourceLang ? (LANG_MAP[sourceLang] || sourceLang.toUpperCase()) : undefined

  try {
    const body: Record<string, unknown> = {
      text: nonEmpty.map(({ text }) => text),
      target_lang: deepLTarget,
      tag_handling: "html",
      split_sentences: "nonewlines",
    }
    if (deepLSource) {
      body.source_lang = deepLSource
    }

    const res = await fetch(DEEPL_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `DeepL-Auth-Key ${DEEPL_AUTH_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    })

    if (!res.ok) {
      const errorText = await res.text().catch(() => "unknown")
      console.error(`DeepL API error ${res.status}: ${errorText}`)
      return texts // fallback: return originals
    }

    const data = await res.json()
    const translations = data.translations as { text: string }[]

    // Rebuild the full array
    const result = [...texts]
    nonEmpty.forEach(({ index }, i) => {
      if (translations[i]?.text) {
        result[index] = translations[i].text
      }
    })

    return result
  } catch (error) {
    console.error("DeepL translation failed:", error)
    return texts // fallback: return originals
  }
}
