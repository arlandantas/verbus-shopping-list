import { useAuth } from '@/app/AuthProvider'
import { clearLocaleCache, browserLanguages, writeLocaleCache } from '@/app/localeCache'
import { setUserLocale } from '@/data/users'
import { fireAndForget } from '@/data/writeErrors'
import { resolveLocale, isLocale, type Locale } from '@/domain/locale'
import { Select } from '@/components/m3/Select'
import { LOCALES, LOCALE_NAMES, setLocale, strings } from '@/strings'

/** "Sua conta" section: UI language picker (S-153). `value` is the profile locale (null = automatic). */
export function LanguageSelect({ value }: { value: Locale | null }) {
  const { user } = useAuth()
  const t = strings.family.account

  function change(raw: string) {
    const next: Locale | null = isLocale(raw) ? raw : null
    if (next) writeLocaleCache(next)
    else clearLocaleCache()
    setLocale(resolveLocale(next, null, browserLanguages()))
    if (user) fireAndForget(setUserLocale(user.uid, next))
  }

  return (
    <section aria-labelledby="account-title" className="flex flex-col gap-2">
      <h2 id="account-title" className="group-row__title">
        {t.title}
      </h2>
      <Select label={t.language} value={value ?? ''} onChange={(e) => change(e.target.value)}>
        <option value="">{t.auto}</option>
        {LOCALES.map((l) => (
          <option key={l} value={l}>
            {LOCALE_NAMES[l]}
          </option>
        ))}
      </Select>
      <p className="auth-intro">{t.explain}</p>
    </section>
  )
}
