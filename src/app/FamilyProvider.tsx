import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useAuth } from '@/app/AuthProvider'
import type { Family, UserProfile } from '@/data/converters'
import { watchMyGroups } from '@/data/families'
import { reconcileGroupLedger } from '@/data/leaveGroup'
import { ensureMemberProfile } from '@/data/members'
import { watchUser } from '@/data/users'
import { resolveLocale, type Locale } from '@/domain/locale'
import { browserLanguages, clearLocaleCache, writeLocaleCache } from '@/app/localeCache'
import { getLocale, setLocale } from '@/strings'

export type FamilyState = {
  /** All groups the user belongs to, oldest first (ADR-0024). */
  groups: Family[]
  /** Switches the active group and remembers it on this device. */
  setActiveGroup: (id: string) => void
  /** Forgets the remembered choice of `id` (after leaving it) so the next group takes over. */
  forgetGroup: (id: string) => void
  /** UI language saved on the profile; null = automatic (ADR-0039). */
  locale: Locale | null
} & (
  | { status: 'loading'; family: null }
  | { status: 'none'; family: null }
  | { status: 'ready'; family: Family }
  | { status: 'error'; family: null; retry: () => void }
)

const NO_GROUPS = {
  groups: [] as Family[],
  setActiveGroup: () => undefined,
  forgetGroup: () => undefined,
  locale: null as Locale | null,
}
const LOADING: FamilyState = { ...NO_GROUPS, status: 'loading', family: null }
const FamilyContext = createContext<FamilyState>(LOADING)

const storageKey = (uid: string) => `activeGroup:${uid}`
function readStored(uid: string | undefined): string | null {
  if (!uid) return null
  try {
    return localStorage.getItem(storageKey(uid))
  } catch {
    return null
  }
}

/** Resolves the signed-in user's active group among watchMyGroups (ADR-0024). Mount only when signed in. */
export function FamilyProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const uid = user?.uid
  const [profile, setProfile] = useState<UserProfile | null | undefined>(undefined)
  const [groups, setGroups] = useState<Family[] | undefined>(undefined)
  const [preferred, setPreferred] = useState<string | null>(() => readStored(uid))
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const ensured = useRef(new Set<string>())
  const reconciled = useRef(false)

  useEffect(() => {
    if (!uid) return
    return watchUser(uid, setProfile)
  }, [uid])

  useEffect(() => {
    if (!uid) return
    return watchMyGroups(
      uid,
      (list, meta) => {
        setGroups(list)
        // Once per session, and only from a server snapshot: a partial cache must not drop ids.
        if (meta?.fromServer && !reconciled.current) {
          reconciled.current = true
          void reconcileGroupLedger(uid, meta.ids).catch((e: unknown) =>
            console.warn('ledger reconcile failed', e),
          )
        }
      },
      () => setFailed(true),
    )
  }, [uid, attempt])

  const profileLocale = profile ? profile.locale : undefined
  useEffect(() => {
    if (profileLocale === undefined) return
    // The profile wins; "automatic" (null) drops the device cache and follows the browser.
    if (profileLocale) writeLocaleCache(profileLocale)
    else clearLocaleCache()
    const target = resolveLocale(profileLocale, null, browserLanguages())
    if (target !== getLocale()) setLocale(target)
  }, [profileLocale])

  const displayName = profile?.displayName ?? ''
  const resolved = groups && profile ? groups : undefined
  const active =
    resolved &&
    (resolved.find((g) => g.id === preferred) ??
      resolved.find((g) => g.id === profile?.familyId) ??
      resolved[0] ??
      null)
  const activeId = active?.id

  useEffect(() => {
    if (!uid || !activeId || !displayName || ensured.current.has(`${uid}/${activeId}`)) return
    ensured.current.add(`${uid}/${activeId}`)
    void ensureMemberProfile(activeId, uid, displayName)
  }, [uid, activeId, displayName])

  const retry = () => {
    setFailed(false)
    setAttempt((n) => n + 1)
  }
  const setActiveGroup = (id: string) => {
    if (id === activeId) return
    setPreferred(id)
    if (uid) {
      try {
        localStorage.setItem(storageKey(uid), id)
      } catch {
        // storage unavailable: the choice lasts for this session only
      }
    }
  }

  const forgetGroup = (id: string) => {
    if (preferred === id) setPreferred(null)
    if (uid && readStored(uid) === id) {
      try {
        localStorage.removeItem(storageKey(uid))
      } catch {
        // storage unavailable: nothing remembered to forget
      }
    }
  }

  const common = {
    groups: resolved ?? [],
    setActiveGroup,
    forgetGroup,
    locale: profileLocale ?? null,
  }
  let state: FamilyState = LOADING
  if (active === null) state = { ...common, status: 'none', family: null }
  else if (active) state = { ...common, status: 'ready', family: active }
  else if (failed) state = { ...common, status: 'error', family: null, retry }
  return <FamilyContext.Provider value={state}>{children}</FamilyContext.Provider>
}

export function useFamily(): FamilyState {
  return useContext(FamilyContext)
}
