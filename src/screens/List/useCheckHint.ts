import { useEffect, useState } from 'react'
import type { Item } from '@/data/converters'
import { usePurchases } from '@/hooks/useHistory'
import { useLocalPref } from '@/hooks/useLocalPref'

const KEY = 'verbus.ui.checkHintSeen'
const isBool = (v: unknown): v is boolean => typeof v === 'boolean'

/** The flag as stored now, so another tab (or an earlier session) that saw the hint counts. */
function storedSeen(): boolean {
  try {
    return window.localStorage.getItem(KEY) === 'true'
  } catch {
    return false
  }
}

/**
 * One-time "what is Finish" hint on the first check of a device (S-164, ADR-0029 pattern:
 * localStorage flag per device). Devices that already checked something or whose group has
 * history are not shown it; the flag is then born as seen.
 */
export function useCheckHint(familyId: string, items: Item[] | null) {
  const [seen, setSeen] = useLocalPref(KEY, false, isBool)
  const [wanted, setWanted] = useState(false)
  const purchases = usePurchases(seen ? undefined : familyId)
  const history = purchases !== null && purchases.length > 0
  const open = wanted && purchases !== null && !history

  useEffect(() => {
    if (wanted && history) setSeen(true)
  }, [wanted, history, setSeen])

  return {
    open,
    /** Call when an item goes from pending to bought. */
    onChecked: () => {
      if (seen || open || wanted) return
      if (storedSeen()) return setSeen(true)
      if ((items ?? []).some((i) => i.status === 'bought')) setSeen(true)
      else setWanted(true)
    },
    close: () => {
      setWanted(false)
      setSeen(true)
    },
  }
}
