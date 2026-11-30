import { useState } from 'react'
import { Switch } from '@/components/m3/Switch'
import { setHistoryEnabled } from '@/data/families'
import { fireAndForget } from '@/data/writeErrors'
import { useItems } from '@/screens/List/useItems'
import { strings } from '@/strings'
import { GroupRow } from './GroupRow'

interface Props {
  familyId: string
  checked: boolean
}

/** "Registrar histórico de compras" row of the Grupo screen (ADR-0040); off is blocked while items are in the cart. */
export function HistoryToggle({ familyId, checked }: Props) {
  const t = strings.family.historyToggle
  const items = useItems(familyId)
  const [blocked, setBlocked] = useState(false)
  function change(value: boolean) {
    if (!value && items?.some((i) => i.status === 'bought')) {
      setBlocked(true)
      return
    }
    setBlocked(false)
    fireAndForget(setHistoryEnabled(familyId, value))
  }
  return (
    <>
      <GroupRow
        icon="history"
        title={t.label}
        supporting={t.explain}
        asLabel
        trailing={
          <Switch
            label=""
            aria-label={t.label}
            checked={checked}
            onChange={(e) => change(e.target.checked)}
          />
        }
      />
      {blocked && (
        <p role="alert" className="auth-error">
          {t.blocked}
        </p>
      )}
    </>
  )
}
