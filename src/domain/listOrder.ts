import { sortByName } from './categories'

/** Per-device item order (S-168): insertion order, alphabetical (default) or by tag. */
export const SORT_MODES = ['added', 'alpha', 'tag'] as const
export type SortMode = (typeof SORT_MODES)[number]

export const isSortMode = (v: unknown): v is SortMode =>
  (SORT_MODES as readonly unknown[]).includes(v)

interface Sortable {
  id: string
  name: string
  status: string
  tag?: string | null
  createdAt?: Date
}

const TAG_RANK: Record<string, number> = { urgent: 0, essential: 1, wish: 2 }
const tagRank = (t: string | null | undefined) => (t != null ? (TAG_RANK[t] ?? 3) : 3)
const time = (d: Date | undefined) => d?.getTime() ?? 0

/** Orders by `mode`; bought items always go after pending ones (stable within each part). */
export function sortItems<T extends Sortable>(items: readonly T[], mode: SortMode): T[] {
  const byName = sortByName(items)
  const ordered =
    mode === 'alpha'
      ? byName
      : mode === 'tag'
        ? byName.sort((a, b) => tagRank(a.tag) - tagRank(b.tag))
        : [...items].sort(
            (a, b) => time(a.createdAt) - time(b.createdAt) || a.id.localeCompare(b.id),
          )
  return ordered.sort((a, b) => Number(a.status === 'bought') - Number(b.status === 'bought'))
}
