import type { ItemTag } from '@/domain/tags'
import type { Strings } from '..'

export const progress: Strings['progress'] = {
  label: 'Items in cart',
  text: (inCart, total) => `${inCart} of ${total} in cart`,
  allDone: 'Everything in the cart',
}

export const tags: Strings['tags'] = {
  title: 'Tag',
  none: 'No tag',
  label: { urgent: 'Urgent', essential: 'Essential', wish: 'Wish' } satisfies Record<
    ItemTag,
    string
  >,
}

export const historyRemoved: Strings['historyRemoved'] = {
  allRemoved: 'Items removed. The amount still counts toward the total.',
}

export const extras = { progress, tags, historyRemoved }
