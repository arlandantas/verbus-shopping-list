import { ITEM_TAGS, type ItemTag } from '@/domain/tags'
import { tags } from '@/strings/tags'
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
    { id: null, text: tags.none },
    ...ITEM_TAGS.map((t) => ({ id: t, text: tags.label[t] })),
  ]
  return (
    <div className="tag-picker" role="radiogroup" aria-label={tags.title}>
      <span className="tag-picker__legend" aria-hidden="true" style={{ width: '100%' }}>
        {tags.title}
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
