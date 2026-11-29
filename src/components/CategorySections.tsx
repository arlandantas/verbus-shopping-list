import { useState, type ReactNode } from 'react'
import { Icon } from '@/components/m3/Icon'
import { CollapsibleSection } from '@/components/m3/CollapsibleSection'
import { cartCount, groupByCategory, sortByName, type CategoryLike } from '@/domain/categories'
import { strings } from '@/strings/pt-BR'

/** Items grouped under one collapsible header per non-empty category; the caller supplies the row. */
export function CategorySections<
  T extends { id: string; name: string; categoryId: string | null; status: string },
>({
  items,
  categories,
  renderItem,
  collapsed,
  onToggleCollapsed,
  hideBought,
}: {
  items: readonly T[]
  categories: readonly CategoryLike[]
  renderItem: (item: T) => ReactNode
  /** Category ids (`'none'` for "Sem categoria") currently collapsed. */
  collapsed: readonly string[]
  onToggleCollapsed: (id: string) => void
  hideBought: boolean
}) {
  // Categories whose hidden rows were revealed by tapping their last row; not persisted.
  const [revealed, setRevealed] = useState<readonly string[]>([])
  return (
    <>
      {groupByCategory(
        // Alphabetical, bought ones stay at the end of their section (S-028).
        [...sortByName(items)].sort(
          (a, b) => Number(a.status === 'bought') - Number(b.status === 'bought'),
        ),
        categories,
      ).map((section) => {
        const id = section.id ?? 'none'
        const { done, total } = cartCount(section.items)
        const open = !collapsed.includes(id)
        const hiding = hideBought && !revealed.includes(id)
        const visible = hiding ? section.items.filter((i) => i.status !== 'bought') : section.items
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
            {hiding && done > 0 && (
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
            )}
          </CollapsibleSection>
        )
      })}
    </>
  )
}
