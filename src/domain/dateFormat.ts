import { getLocale, type Locale } from '@/strings'

const cache = new Map<string, Intl.DateTimeFormat>()

/** Date formatter for the active UI locale (or an explicit one); cached per locale + options. */
export function dateFormatter(
  options: Intl.DateTimeFormatOptions,
  locale: Locale = getLocale(),
): Intl.DateTimeFormat {
  const key = `${locale}|${JSON.stringify(options)}`
  let f = cache.get(key)
  if (!f) {
    f = new Intl.DateTimeFormat(locale, options)
    cache.set(key, f)
  }
  return f
}
