import type { CatalogEntry } from '@/data/converters'
import { formatQuantity } from '@/domain/itemText'
import { Icon } from '@/components/m3/Icon'
import { strings } from '@/strings/pt-BR'

/** In-flow listbox rendered inside the expanded add-bar (S-123); the last row always adds the typed text as new. */
export function Suggestions({
  id,
  entries,
  active,
  typed,
  onPick,
  onAddNew,
}: {
  id: string
  entries: CatalogEntry[]
  active: number
  typed: string
  onPick: (entry: CatalogEntry) => void
  onAddNew: () => void
}) {
  const cls = (i: number) => `add-bar__option${i === active ? ' add-bar__option--active' : ''}`
  // Keep focus in the field so the tap does not blur it first.
  const keepFocus = (ev: { preventDefault: () => void }) => ev.preventDefault()
  return (
    <ul id={id} role="listbox" aria-label={strings.list.suggestionsLabel} className="add-bar__list">
      {entries.map((e, i) => (
        <li
          id={`${id}-${i}`}
          key={e.nameKey}
          role="option"
          aria-selected={i === active}
          tabIndex={-1}
          onMouseDown={keepFocus}
          onClick={() => onPick(e)}
          className={cls(i)}
        >
          <Icon name="history" />
          {`${e.name} · ${formatQuantity(e.quantity, e.unit)}`}
        </li>
      ))}
      <li
        id={`${id}-${entries.length}`}
        role="option"
        aria-selected={entries.length === active}
        tabIndex={-1}
        onMouseDown={keepFocus}
        onClick={onAddNew}
        className={cls(entries.length)}
      >
        <Icon name="add" />
        {strings.list.addAsNew(typed)}
      </li>
    </ul>
  )
}
