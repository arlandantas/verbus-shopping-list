import { Switch } from '@/components/m3/Switch'
import { strings } from '@/strings'
import { GroupRow } from './GroupRow'

interface Props {
  checked: boolean
  onChange: (value: boolean) => void
  disabled?: boolean
  /** Replaces the explanation (e.g. why it is disabled). */
  note?: string
}

/** "Registrar preços e mercado" card row (ADR-0034); shared by create form and Grupo screen. */
export function PricesToggle({ checked, onChange, disabled, note }: Props) {
  const t = strings.family.prices
  return (
    <GroupRow
      icon="storefront"
      title={t.label}
      supporting={note ?? t.explain}
      asLabel
      trailing={
        <Switch
          label=""
          aria-label={t.label}
          checked={checked}
          disabled={disabled}
          onChange={(e) => !disabled && onChange(e.target.checked)}
        />
      }
    />
  )
}
