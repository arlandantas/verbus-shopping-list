import { useState, type ReactNode } from 'react'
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
  // Categories whose hidden rows were revealed by tapping their last row; not persisted.
  const [revealed, setRevealed] = useState<readonly string[]>([])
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
        const hiding = hideBought && !revealed.includes(id)
        const visible = hiding ? section.items.filter((i) => i.status !== 'bought') : section.items
        const hiddenRow = hiding && done > 0 && (
          <li>
            <button
              type="button"
              className="m3-section__hidden-row"
              onClick={() => setRevealed([...revealed, id])}
            >
              <Icon name="shopping_cart" />
              <span>{strings.market.hiddenRow(done)}</span>
            </button>
          </li>
        )
        if (!grouped)
          return (
            <section
              key={id}
              aria-label={strings.listPrefs.flatList}
              className="m3-section m3-section--flat"
            >
              <ul className="m3-section__list">
                {visible.map(renderItem)}
                {hiddenRow}
              </ul>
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
            {visible.map(renderItem)}
            {hiddenRow}
          </CollapsibleSection>
        )
      })}
    </>
  )
}
