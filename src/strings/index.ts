import { LOCALES, type Locale } from '@/domain/locale'
import { en } from './en'
import { strings as ptBR } from './pt-BR'

export { LOCALES, type Locale }
export { devStrings } from './pt-BR'

type Widen<T> = T extends string
  ? string
  : T extends (...a: infer A) => infer R
    ? (...a: A) => Widen<R>
    : T extends readonly (infer U)[]
      ? readonly Widen<U>[]
      : T extends object
        ? { -readonly [K in keyof T]: Widen<T[K]> }
        : T

/** Shape of every dictionary; pt-BR is the source (ADR-0039). */
export type Strings = Widen<typeof ptBR>

/** Language names, always in their own language and never translated (ADR-0039). */
export const LOCALE_NAMES: Record<Locale, string> = {
  'pt-BR': 'Português (Brasil)',
  en: 'English',
  es: 'Español',
}

// es registers here in S-152; until then it falls back to pt-BR.
const dictionaries: Partial<Record<Locale, Strings>> = { 'pt-BR': ptBR, en }

/** Locales that have a dictionary of their own. */
export function registeredLocales(): Locale[] {
  return LOCALES.filter((l) => dictionaries[l])
}

export function getDictionary(l: Locale): Strings | undefined {
  return dictionaries[l]
}

/** Live binding: importers see the new object after `setLocale`. */
export let strings: Strings = ptBR

let current: Locale = 'pt-BR'
const subscribers = new Set<() => void>()

export function getLocale(): Locale {
  return current
}

export function setLocale(l: Locale): void {
  if (!LOCALES.includes(l)) l = 'pt-BR'
  current = l
  strings = dictionaries[l] ?? ptBR
  if (typeof document !== 'undefined') document.documentElement.lang = l
  subscribers.forEach((cb) => cb())
}

export function subscribeLocale(cb: () => void): () => void {
  subscribers.add(cb)
  return () => subscribers.delete(cb)
}

/** Test hook: registers a dictionary for a locale. */
export function registerStrings(l: Locale, dict: Strings): void {
  dictionaries[l] = dict
}
