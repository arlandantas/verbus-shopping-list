import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/m3/Button'
import { InstallHint } from '@/components/InstallHint'
import { Icon, type IconName } from '@/components/m3/Icon'
import { TextField } from '@/components/m3/TextField'
import { LIST_PATH } from '@/app/paths'
import {
  clearLocaleCache,
  browserLanguages,
  readLocaleCache,
  writeLocaleCache,
} from '@/app/localeCache'
import { isLocale, resolveLocale } from '@/domain/locale'
import { LOCALES, LOCALE_NAMES, setLocale, strings } from '@/strings'
import { parseInvite } from './parseInvite'
import './landing.css'

function InviteForm(): ReactNode {
  const t = strings.landing
  const navigate = useNavigate()
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | undefined>()

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const code = parseInvite(value)
    if (!code) return setError(t.inviteInvalid)
    navigate(`/convite/${code}`)
  }

  return (
    <form className="landing-invite" onSubmit={onSubmit} aria-labelledby="landing-invite-title">
      <h2 id="landing-invite-title" className="landing-invite__title">
        {t.inviteTitle}
      </h2>
      <TextField
        label={t.inviteLabel}
        helper={t.inviteHint}
        error={error}
        value={value}
        autoComplete="off"
        autoCapitalize="characters"
        onChange={(e) => {
          setValue(e.target.value)
          setError(undefined)
        }}
      />
      <Button type="submit" variant="tonal" disabled={!value.trim()}>
        {t.inviteContinue}
      </Button>
    </form>
  )
}

function PhoneMock(): ReactNode {
  const t = strings.landing
  return (
    <div className="landing-phone" aria-hidden="true">
      <div className="landing-phone__bar">{t.mockTitle}</div>
      <ul className="landing-phone__list">
        {t.mockItems.map((item, i) => (
          <li key={item} className={i < 2 ? 'is-done' : undefined}>
            <span className="landing-phone__check">{i < 2 && <Icon name="check" size={16} />}</span>
            <span>
              <span className="landing-phone__name">{item}</span>
              {i === 0 && <small>{t.mockWho}</small>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Guest-only compact language control: icon + short code over a transparent native select (S-177). */
function LanguagePicker(): ReactNode {
  const t = strings.landing
  const value = readLocaleCache() ?? ''
  const onChange = (v: string) => {
    if (isLocale(v)) {
      writeLocaleCache(v)
      setLocale(v)
    } else {
      clearLocaleCache()
      setLocale(resolveLocale(null, null, browserLanguages()))
    }
  }
  return (
    <span className="landing-lang">
      <Icon name="language" size={20} />
      {value && <span className="landing-lang__code">{value.split('-')[0]!.toUpperCase()}</span>}
      <select
        className="landing-lang__select"
        aria-label={t.language}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">{t.languageAuto}</option>
        {LOCALES.map((l) => (
          <option key={l} value={l}>
            {LOCALE_NAMES[l]}
          </option>
        ))}
      </select>
    </span>
  )
}

export interface LandingUser {
  name?: string
}

/** Signed-in browser mode (ADR-0036): greeting + a single "open my list" CTA. */
export function LandingScreen({ user }: { user?: LandingUser }): ReactNode {
  const t = strings.landing
  const navigate = useNavigate()
  const [inviteOpen, setInviteOpen] = useState(false)
  const [revealTick, setRevealTick] = useState(0)
  const panelRef = useRef<HTMLDivElement>(null)
  const signedIn = user !== undefined
  const toLogin = () => navigate(signedIn ? LIST_PATH : '/entrar')

  // Footer CTA: open the form and bring it into view (it lives in the hero, far above).
  useEffect(() => {
    if (revealTick === 0) return
    const panel = panelRef.current
    panel?.scrollIntoView?.({ behavior: 'smooth', block: 'center' })
    panel?.querySelector('input')?.focus({ preventScroll: true })
  }, [revealTick])

  return (
    <div className="landing">
      <header className="landing-top">
        <span className="landing-brand">
          <Icon name="shopping_cart" size={24} />
          {t.brand}
        </span>
        {signedIn ? (
          <span className="landing-user">{user.name}</span>
        ) : (
          <span className="landing-top__actions">
            <LanguagePicker />
            <Button variant="text" onClick={toLogin}>
              {t.signIn}
            </Button>
          </span>
        )}
      </header>
      <InstallHint />
      <main>
        <section className="landing-hero">
          <div className="landing-hero__copy">
            {signedIn && (
              <p className="landing-greeting">
                {user.name ? t.greeting(user.name) : t.greetingAnon}
              </p>
            )}
            <h1>{t.heroTitle}</h1>
            <p className="landing-lead">{t.heroSubtitle}</p>
            <div className="landing-cta">
              {signedIn ? (
                <Button icon="shopping_cart" onClick={toLogin}>
                  {t.openList}
                </Button>
              ) : (
                <>
                  <Button icon="add" onClick={toLogin}>
                    {t.createAccount}
                  </Button>
                  <Button
                    variant="outlined"
                    aria-expanded={inviteOpen}
                    aria-controls="landing-invite-panel"
                    onClick={() => setInviteOpen((o) => !o)}
                  >
                    {t.haveInvite}
                  </Button>
                </>
              )}
            </div>
            <div id="landing-invite-panel" ref={panelRef}>
              {inviteOpen && <InviteForm />}
            </div>
            <p className="landing-note">{t.heroNote}</p>
          </div>
          <PhoneMock />
        </section>

        <section className="landing-section" aria-labelledby="landing-features">
          <h2 id="landing-features">{t.featuresTitle}</h2>
          <ul className="landing-grid">
            {t.features.map((f) => (
              <li key={f.title} className="landing-card">
                <span className="landing-card__icon">
                  <Icon name={f.icon as IconName} size={24} />
                </span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="landing-section" aria-labelledby="landing-steps">
          <h2 id="landing-steps">{t.stepsTitle}</h2>
          <ol className="landing-steps">
            {t.steps.map((s) => (
              <li key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="landing-offline">
          <h2>{t.offlineTitle}</h2>
          <p>{t.offlineText}</p>
        </section>

        <section className="landing-final">
          <h2>{t.finalTitle}</h2>
          <div className="landing-cta">
            {signedIn ? (
              <Button icon="shopping_cart" onClick={toLogin}>
                {t.openList}
              </Button>
            ) : (
              <>
                <Button icon="add" onClick={toLogin}>
                  {t.createAccount}
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => {
                    setInviteOpen(true)
                    setRevealTick((n) => n + 1)
                  }}
                >
                  {t.haveInvite}
                </Button>
              </>
            )}
          </div>
        </section>
      </main>
      <footer className="landing-footer">
        <p>{t.footer}</p>
        <p>
          {t.developedBy}{' '}
          <a href={t.developerUrl} target="_blank" rel="noopener noreferrer">
            {t.developerName}
          </a>
        </p>
      </footer>
    </div>
  )
}
