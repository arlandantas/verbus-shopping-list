import { sortByName } from './categories'
import { stripAccents } from './units'

interface PurchaseLike {
  cycle: string
  market: string | null
  itemCount: number
  totalCents: number | null
  purchasedAt: Date
}

export interface CycleSummary {
  cycle: string
  totalCents: number
  purchaseCount: number
  itemCount: number
}

/**
 * Distinct months, newest first. Quick overview only: it sums `totalCents`, which the rules do not
 * tie to the lines (ADR-0016). Detail screens must use `cycleTotalCents` over the lines.
 */
export function cyclesFrom(purchases: readonly PurchaseLike[]): CycleSummary[] {
  const byCycle = new Map<string, CycleSummary>()
  for (const p of purchases) {
    const s = byCycle.get(p.cycle) ?? {
      cycle: p.cycle,
      totalCents: 0,
      purchaseCount: 0,
      itemCount: 0,
    }
    s.totalCents += p.totalCents ?? 0
    s.purchaseCount += 1
    s.itemCount += p.itemCount
    byCycle.set(p.cycle, s)
  }
  return [...byCycle.values()].sort((a, b) => b.cycle.localeCompare(a.cycle))
}

/** Authoritative total: sum of the informed line prices (ADR-0016). */
export function cycleTotalCents(lines: readonly { priceCents: number | null }[]): number {
  return lines.reduce((sum, l) => sum + (l.priceCents ?? 0), 0)
}

const marketKey = (name: string) => stripAccents(name).toLowerCase().trim().replace(/\s+/g, ' ')

/** Distinct market names (case/accent-insensitive), most recently used first, no nulls. */
export function knownMarkets(purchases: readonly PurchaseLike[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  const sorted = [...purchases].sort((a, b) => b.purchasedAt.getTime() - a.purchasedAt.getTime())
  for (const { market } of sorted) {
    const name = market?.trim()
    if (!name) continue
    const key = marketKey(name)
    if (seen.has(key)) continue
    seen.add(key)
    out.push(name)
  }
  return out
}

export interface PurchaseGroup<L> {
  /** Purchase id; null for lines whose purchase is not in the cache. */
  id: string | null
  purchasedAt: Date | null
  market: string | null
  /** Sum of the informed line prices; null when none has a price. */
  totalCents: number | null
  itemCount: number
  lines: L[]
}

/** One group per purchase, newest first; lines of unknown purchases go last (partial cache). */
export function groupByPurchase<
  L extends { purchaseId: string; name: string; priceCents: number | null; removed?: boolean },
>(
  lines: readonly L[],
  purchases: readonly { id: string; market: string | null; purchasedAt: Date }[],
): PurchaseGroup<L>[] {
  // ADR-0035: removed lines keep counting in the total but leave the list and the item count.
  const build = (id: string | null, rest: Partial<PurchaseGroup<L>>, mine: L[]) => {
    const visible = mine.filter((l) => !l.removed)
    return {
      id,
      purchasedAt: null,
      market: null,
      ...rest,
      totalCents: mine.some((l) => l.priceCents !== null) ? cycleTotalCents(mine) : null,
      itemCount: visible.length,
      lines: sortByName(visible),
    }
  }
  const known = new Set(purchases.map((p) => p.id))
  const groups = [...purchases]
    .sort((a, b) => b.purchasedAt.getTime() - a.purchasedAt.getTime())
    .map((p) =>
      build(
        p.id,
        { purchasedAt: p.purchasedAt, market: p.market },
        lines.filter((l) => l.purchaseId === p.id),
      ),
    )
  const orphans = lines.filter((l) => !known.has(l.purchaseId))
  if (orphans.length > 0) groups.push(build(null, {}, orphans))
  return groups
}

/**
 * Ids of the lines (already limited to the current cycle) a deleted item hides (ADR-0035): only
 * items that were in the cart (`bought`); a pending item never reached the history.
 */
export function lineIdsToRemove(
  item: { status: string; nameKey: string },
  lines: readonly { id: string; nameKey: string; removed?: boolean }[],
): string[] {
  if (item.status !== 'bought') return []
  return lines.filter((l) => l.nameKey === item.nameKey && !l.removed).map((l) => l.id)
}
