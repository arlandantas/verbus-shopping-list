import { Switch } from '@/components/m3/Switch'
import { strings } from '@/strings/pt-BR'
import { GroupRow } from './GroupRow'

interface Props {
  checked: boolean
  onChange: (value: boolean) => void
  disabled?: boolean
  /** Render as a Grupo-screen card row instead of a plain switch. */
  asRow?: boolean
}

/** "Registrar preços e mercado" switch with its explanation (ADR-0034); shared by create form and Grupo screen. */
export function PricesToggle({ checked, onChange, disabled, asRow }: Props) {
  const t = strings.family.prices
  if (asRow) {
    return (
      <GroupRow
        icon="storefront"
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
  return (
    <div className="flex flex-col gap-1">
      <Switch
        label={t.label}
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <p className="m-0 text-sm text-on-surface-variant">{t.explain}</p>
    </div>
  )
}
