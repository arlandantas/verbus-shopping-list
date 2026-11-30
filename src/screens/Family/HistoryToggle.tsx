import { useState } from 'react'
import { Switch } from '@/components/m3/Switch'
import { setHistoryEnabled } from '@/data/families'
import { fireAndForget } from '@/data/writeErrors'
import { useItems } from '@/screens/List/useItems'
import { strings } from '@/strings'
import { GroupRow } from './GroupRow'

interface RowProps {
  checked: boolean
  onChange: (value: boolean) => void
  disabled?: boolean
}

/** Presentation of the history row; used by the create form and by `HistoryToggle`. */
export function HistoryRow({ checked, onChange, disabled }: RowProps) {
  const t = strings.family.historyToggle
  return (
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
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
      }
    />
  )
}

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
    // Items still loading: can't tell whether any is in the cart, so turning off waits.
    if (!value && (items === null || items.some((i) => i.status === 'bought'))) {
      setBlocked(items !== null)
      return
    }
    setBlocked(false)
    fireAndForget(setHistoryEnabled(familyId, value))
  }
  return (
    <>
      <HistoryRow checked={checked} disabled={checked && items === null} onChange={change} />
      {blocked && (
        <p role="alert" className="auth-error">
          {t.blocked}
        </p>
      )}
    </>
  )
}
