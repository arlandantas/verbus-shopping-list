import type { ItemTag } from '@/domain/tags'
import { tags } from '@/strings/tags'
import './tag-chip.css'

/** Small read-only chip with the tag label; color comes from M3 tokens, text is always shown. */
export function TagChip({ tag }: { tag: ItemTag }) {
  return <span className={`tag-chip tag-chip--${tag}`}>{tags.label[tag]}</span>
}
