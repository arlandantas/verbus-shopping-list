import { useEffect } from 'react'
import { useLocalPref } from '@/hooks/useLocalPref'
import { isSortMode } from '@/domain/listOrder'

const isBool = (v: unknown): v is boolean => typeof v === 'boolean'

/** Pre-S-160 "Ocultar no carrinho" choice, read once as the default of the new key. */
function legacyShowChecked(): boolean {
  try {
    return window.localStorage.getItem('verbus.ui.hideBought') !== 'true'
  } catch {
    return true
  }
}

export const vibrateSupported = () =>
  typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'

export const wakeLockSupported = () => typeof navigator !== 'undefined' && 'wakeLock' in navigator

/** Per-device list preferences (S-160, localStorage, no Firestore). */
export function useListPrefs() {
  const [showChecked, setShowChecked] = useLocalPref(
    'verbus.ui.showChecked',
    legacyShowChecked(),
    isBool,
  )
  const [showProgress, setShowProgress] = useLocalPref('verbus.ui.showProgress', true, isBool)
  const [keepAwake, setKeepAwake] = useLocalPref('verbus.ui.keepAwake', false, isBool)
  const [showTags, setShowTags] = useLocalPref('verbus.ui.showTags', true, isBool)
  const [showQuantities, setShowQuantities] = useLocalPref('verbus.ui.showQuantities', true, isBool)
  const [groupByCategory, setGroupByCategory] = useLocalPref(
    'verbus.ui.groupByCategory',
    true,
    isBool,
  )
  const [sort, setSort] = useLocalPref('verbus.ui.sort', 'alpha', isSortMode)
  const [vibrate, setVibrate] = useLocalPref('verbus.ui.vibrate', false, isBool)
  return {
    groupByCategory,
    setGroupByCategory,
    sort,
    setSort,
    vibrate: vibrate && vibrateSupported(),
    setVibrate,
    showChecked,
    setShowChecked,
    showProgress,
    setShowProgress,
    keepAwake: keepAwake && wakeLockSupported(),
    setKeepAwake,
    showTags,
    setShowTags,
    showQuantities,
    setShowQuantities,
  }
}

/** Holds a Screen Wake Lock while `on`; re-acquires on tab return, releases on off/unmount. */
export function useWakeLock(on: boolean) {
  useEffect(() => {
    if (!on || !wakeLockSupported()) return
    let lock: WakeLockSentinel | null = null
    let dead = false
    const acquire = () => {
      if (dead || document.visibilityState !== 'visible') return
      if (lock && !lock.released) return
      navigator.wakeLock
        .request('screen')
        .then((l) => {
          if (dead) void l.release()
          else {
            const prev = lock
            lock = l
            void prev?.release().catch(() => undefined)
          }
        })
        .catch(() => undefined)
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible') acquire()
    }
    acquire()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      dead = true
      document.removeEventListener('visibilitychange', onVisible)
      void lock?.release().catch(() => undefined)
    }
  }, [on])
}
