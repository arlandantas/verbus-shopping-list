/** A starter list: categories with item names (S-111, spec 13). */
export interface ListModel {
  id: string
  name: string
  categories: { name: string; items: string[]; startUnchecked?: boolean }[]
}
