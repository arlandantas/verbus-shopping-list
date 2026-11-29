import type { PurchaseLine } from '@/data/converters'
import { groupByPurchase } from '@/domain/history'
import { dateFormatter } from '@/domain/dateFormat'
import { formatBRL } from '@/domain/price'
import { getLocale, strings } from '@/strings'
import { LineRow } from './LineRow'

/** "sáb, 14 de nov" (pt-BR), "Sat, Nov 14" (en), in the active locale. */
export function formatPurchaseDay(d: Date): string {
  const f = dateFormatter({ weekday: 'short', day: 'numeric', month: 'short' })
  if (getLocale() !== 'pt-BR') return f.format(d).replace(/\./g, '')
  const p = Object.fromEntries(f.formatToParts(d).map((x) => [x.type, x.value.replace('.', '')]))
  return `${p.weekday}, ${p.day} de ${p.month}`
}

interface Props {
  lines: PurchaseLine[]
  purchases: { id: string; market: string | null; purchasedAt: Date }[]
  pendingKeys: Set<string>
  onAdd: (line: PurchaseLine) => void
  onEdit: (line: PurchaseLine) => void
}

export function PurchaseCards({ lines, purchases, pendingKeys, onAdd, onEdit }: Props) {
  const groups = groupByPurchase(lines, purchases)
  return (
    <>
      {groups.map((g) => {
        const title = g.purchasedAt
          ? formatPurchaseDay(g.purchasedAt)
          : strings.history.unknownPurchase
        return (
          <section
            key={g.id ?? 'unknown'}
            aria-label={`${title}${g.purchasedAt ? ` · ${g.market ?? strings.history.noMarket}` : ''}`}
            className="history-summary"
          >
            <p className="history-summary__total">
              <span>{title}</span>
              <span>
                {g.totalCents === null ? strings.history.noValues : formatBRL(g.totalCents)}
              </span>
            </p>
            {g.purchasedAt && (
              <p className="history-summary__note">{g.market ?? strings.history.noMarket}</p>
            )}
            {g.purchasedAt && g.itemCount === 0 && (
              <p className="history-summary__note">{strings.historyRemoved.allRemoved}</p>
            )}
            <ul className="history-list">
              {g.lines.map((l) => (
                <LineRow
                  key={l.id}
                  line={l}
                  pending={pendingKeys.has(l.nameKey)}
                  onAdd={onAdd}
                  onEdit={onEdit}
                />
              ))}
            </ul>
          </section>
        )
      })}
    </>
  )
}
