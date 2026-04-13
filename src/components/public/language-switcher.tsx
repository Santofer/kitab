"use client"

import { useSearchParams, usePathname, useRouter } from "next/navigation"

const LANGUAGE_LABELS: Record<string, string> = {
  fr: "FR",
  en: "EN",
  ar: "AR",
  es: "ES",
}

interface LanguageSwitcherProps {
  availableLanguages: string[] // ["fr", "en", "ar"]
  currentLanguage: string
}

export function LanguageSwitcher({ availableLanguages, currentLanguage }: LanguageSwitcherProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  if (availableLanguages.length <= 1) return null

  const switchLanguage = (lang: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set("lang", lang)
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-1 bg-white/90 backdrop-blur rounded-full shadow-lg border px-2 py-1">
      {availableLanguages.map((lang) => (
        <button
          key={lang}
          onClick={() => switchLanguage(lang)}
          className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
            lang === currentLanguage
              ? "bg-primary text-white"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {LANGUAGE_LABELS[lang] || lang.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
