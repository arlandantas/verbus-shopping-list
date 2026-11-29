/** Items in the cart over all items (1 per item; quantity and unit do not weigh), S-096. */
export function cartProgress(items: readonly { status: string }[]): {
  inCart: number
  total: number
} {
  return { inCart: items.filter((i) => i.status === 'bought').length, total: items.length }
}
