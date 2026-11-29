/** Optional item tag (ADR-0038). Must equal the `tag in [...]` list in `firestore.rules`. */
export const ITEM_TAGS = ['urgent', 'essential', 'wish'] as const

export type ItemTag = (typeof ITEM_TAGS)[number]

/** Defensive parse: anything that is not a known tag reads as no tag. */
export function parseItemTag(v: unknown): ItemTag | null {
  return (ITEM_TAGS as readonly unknown[]).includes(v) ? (v as ItemTag) : null
}
