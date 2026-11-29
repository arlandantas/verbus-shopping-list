import { useRef, type KeyboardEvent } from 'react'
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
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const checked = options.findIndex((o) => o.id === value)
  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const n = options.length
    const next =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? (i + 1) % n
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? (i - 1 + n) % n
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? n - 1
              : -1
    if (next < 0) return
    e.preventDefault()
    refs.current[next]?.focus()
    onChange(options[next].id)
  }
  return (
    <div className="tag-picker" role="radiogroup" aria-label={strings.tags.title}>
      <span className="tag-picker__legend" aria-hidden="true">
        {strings.tags.title}
      </span>
      {options.map((o, i) => (
        <button
          key={o.id ?? 'none'}
          type="button"
          role="radio"
          ref={(el) => {
            refs.current[i] = el
          }}
          tabIndex={i === (checked < 0 ? 0 : checked) ? 0 : -1}
          aria-checked={value === o.id}
          className="tag-picker__option"
          onClick={() => onChange(o.id)}
          onKeyDown={(e) => onKeyDown(e, i)}
        >
          {o.text}
        </button>
      ))}
    </div>
  )
}
