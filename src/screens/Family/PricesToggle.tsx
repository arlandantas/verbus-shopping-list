import { Switch } from '@/components/m3/Switch'
import { strings } from '@/strings'
import { GroupRow } from './GroupRow'

interface Props {
  checked: boolean
  onChange: (value: boolean) => void
  disabled?: boolean
  /** Replaces the explanation (e.g. why it is disabled). */
  note?: string
  /** Render as a Grupo-screen card row instead of a plain switch. */
  asRow?: boolean
}

/** "Registrar preços e mercado" switch with its explanation (ADR-0034); shared by create form and Grupo screen. */
export function PricesToggle({ checked, onChange, disabled, note, asRow }: Props) {
  const t = strings.family.prices
  if (asRow) {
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
  return (
    <div className="flex flex-col gap-1">
      <Switch
        label={t.label}
        checked={checked}
        disabled={disabled}
        onChange={(e) => !disabled && onChange(e.target.checked)}
      />
      <p className="m-0 text-sm text-on-surface-variant">{note ?? t.explain}</p>
    </div>
  )
}
