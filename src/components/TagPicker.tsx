import { ITEM_TAGS, type ItemTag } from '@/domain/tags'
import { strings } from '@/strings'
import './tag-chip.css'

/** Single-choice group: "Sem etiqueta" + the three tags (ADR-0038). */
export function TagPicker({
  value,
  onChange,
}: {
  value: ItemTag | null
  onChange: (tag: ItemTag | null) => void
}) {
  const options: { id: ItemTag | null; text: string }[] = [
    { id: null, text: strings.tags.none },
    ...ITEM_TAGS.map((t) => ({ id: t, text: strings.tags.label[t] })),
  ]
  return (
    <div className="tag-picker" role="radiogroup" aria-label={strings.tags.title}>
      <span className="tag-picker__legend" aria-hidden="true" style={{ width: '100%' }}>
        {strings.tags.title}
      </span>
      {options.map((o) => (
        <button
          key={o.id ?? 'none'}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          className="tag-picker__option"
          onClick={() => onChange(o.id)}
        >
          {o.text}
        </button>
      ))}
    </div>
  )
}
