import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from '@/components/m3/Icon'
import { CollapsibleSection } from '@/components/m3/CollapsibleSection'
import { cartCount, groupByCategory, type CategoryLike } from '@/domain/categories'
import { sortItems, type SortMode } from '@/domain/listOrder'
import { strings } from '@/strings'

/** Items grouped under one collapsible header per non-empty category; the caller supplies the row. */
export function CategorySections<
  T extends {
    id: string
    name: string
    categoryId: string | null
    status: string
    tag?: string | null
    createdAt?: Date
  },
>({
  items,
  categories,
  renderItem,
  collapsed,
  onToggleCollapsed,
  hideBought,
  grouped = true,
  sort = 'alpha',
}: {
  items: readonly T[]
  categories: readonly CategoryLike[]
  renderItem: (item: T) => ReactNode
  /** Category ids (`'none'` for "Sem categoria") currently collapsed. */
  collapsed: readonly string[]
  onToggleCollapsed: (id: string) => void
  hideBought: boolean
  /** false = one flat list without category headers (S-168). */
  grouped?: boolean
  sort?: SortMode
}) {
  // Categories whose checked items were revealed by the toggle row; not persisted (S-175).
  const [state, setState] = useState<{ pref: boolean; ids: readonly string[] }>({
    pref: hideBought,
    ids: [],
  })
  // The preference changing in the gear resets every per-category reveal.
  if (state.pref !== hideBought) setState({ pref: hideBought, ids: [] })
  const revealed = state.pref === hideBought ? state.ids : []
  const focusId = useRef<string | null>(null)
  // The toggle moves in the DOM (end <-> between pending and checked); keep focus on it.
  useLayoutEffect(() => {
    if (focusId.current === null) return
    const id = focusId.current
    focusId.current = null
    document.querySelector<HTMLElement>(`[data-hidden-toggle="${CSS.escape(id)}"]`)?.focus()
  })
  const toggle = (id: string) => {
    focusId.current = id
    setState({
      pref: hideBought,
      ids: revealed.includes(id) ? revealed.filter((x) => x !== id) : [...revealed, id],
    })
  }
  // Bought ones stay at the end of their section (S-028), whatever the sort (S-168).
  const sorted = sortItems(items, sort)
  const sections = grouped
    ? groupByCategory(sorted, categories)
    : sorted.length > 0
      ? [{ id: null, name: '', items: sorted }]
      : []
  return (
    <>
      {sections.map((section) => {
        const id = section.id ?? 'none'
        const { done, total } = cartCount(section.items)
        const open = !collapsed.includes(id)
        const isRevealed = hideBought && revealed.includes(id)
        const hiding = hideBought && !isRevealed
        const pending = section.items.filter((i) => i.status !== 'bought')
        const bought = section.items.filter((i) => i.status === 'bought')
        const toggleRow = hideBought && done > 0 && (
          <li key="hidden-toggle">
            <button
              type="button"
              className="m3-section__hidden-row"
              data-hidden-toggle={id}
              aria-expanded={isRevealed}
              onClick={() => toggle(id)}
            >
              <Icon name={isRevealed ? 'visibility_off' : 'shopping_cart'} />
              <span>{isRevealed ? strings.market.hideRow : strings.market.hiddenRow(done)}</span>
            </button>
          </li>
        )
        const rows = isRevealed ? (
          <>
            {pending.map(renderItem)}
            {toggleRow}
            {bought.map(renderItem)}
          </>
        ) : (
          <>
            {(hiding ? pending : section.items).map(renderItem)}
            {toggleRow}
          </>
        )
        if (!grouped)
          return (
            <section
              key={id}
              aria-label={strings.listPrefs.flatList}
              className="m3-section m3-section--flat"
            >
              <ul className="m3-section__list">{rows}</ul>
            </section>
          )
        return (
          <CollapsibleSection
            key={id}
            title={section.name}
            count={`${done}/${total}`}
            done={done === total}
            open={open}
            onToggle={() => onToggleCollapsed(id)}
          >
            {rows}
          </CollapsibleSection>
        )
      })}
    </>
  )
}
