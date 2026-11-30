import { Switch } from '@/components/m3/Switch'
import { strings } from '@/strings'
import { GroupRow } from './GroupRow'

interface Props {
  checked: boolean
  onChange: (value: boolean) => void
  disabled?: boolean
}

/** "Usar a Despensa" card row (ADR-0028); shared by create form and Grupo screen. */
export function RecurringToggle({ checked, onChange, disabled }: Props) {
  const t = strings.family.recurring
  return (
    <GroupRow
      icon="kitchen"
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
