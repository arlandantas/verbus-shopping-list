export const LOCALES = ['pt-BR', 'en', 'es'] as const
export type Locale = (typeof LOCALES)[number]

export function isLocale(v: unknown): v is Locale {
  return typeof v === 'string' && (LOCALES as readonly string[]).includes(v)
}

function fromBrowser(languages: readonly string[]): Locale | null {
  for (const raw of languages) {
    const l = raw.toLowerCase()
    if (l.startsWith('pt')) return 'pt-BR'
    if (l.startsWith('en')) return 'en'
    if (l.startsWith('es')) return 'es'
  }
  return null
}

/** Profile > device cache > first matching browser language (by prefix) > pt-BR (ADR-0039). */
export function resolveLocale(
  profileLocale: unknown,
  cached: unknown,
  navigatorLanguages: readonly string[],
): Locale {
  if (isLocale(profileLocale)) return profileLocale
  if (isLocale(cached)) return cached
  return fromBrowser(navigatorLanguages) ?? 'pt-BR'
}
