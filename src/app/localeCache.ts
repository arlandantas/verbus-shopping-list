import { isLocale, resolveLocale, type Locale } from '@/domain/locale'
import { setLocale } from '@/strings'

const KEY = 'ns-locale'

/** Per-device locale cache (ADR-0039): avoids a pt-BR flash while the profile loads. */
export function readLocaleCache(): Locale | null {
  try {
    const v = localStorage.getItem(KEY)
    return isLocale(v) ? v : null
  } catch {
    return null
  }
}

export function writeLocaleCache(l: Locale): void {
  try {
    localStorage.setItem(KEY, l)
  } catch {
    // storage unavailable: the choice lasts for this session only
  }
}

export function clearLocaleCache(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // storage unavailable: nothing to clear
  }
}

export function browserLanguages(): readonly string[] {
  return typeof navigator === 'undefined' ? [] : (navigator.languages ?? [])
}

/** Boot (before login): cache > browser > pt-BR. */
export function initLocale(): void {
  setLocale(resolveLocale(null, readLocaleCache(), browserLanguages()))
}
