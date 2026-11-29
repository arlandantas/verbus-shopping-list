import type { Strings } from '..'
import { checkoutExtra } from './checkout'

export const list: Strings['list'] = {
  addLabel: 'New item',
  addPlaceholder: 'Add item',
  add: 'Add',
  empty: 'Your list is empty.',
  emptyAction: 'Add first item',
  pendingSync: 'pending sync',
  addedToCart: 'Item added to cart',
  undo: 'Undo',
  edit: (name) => `Edit ${name}`,
  writeError: 'Could not save the change. Please try again.',
  suggestionsLabel: 'Suggestions',
  addAsNew: (text) => `Add “${text}” as new`,
  paste: {
    title: 'Paste list',
    duplicate: 'Already on the list',
    confirm: (n) => `Add (${n})`,
    truncated: 'Only the first 100 items were read',
    added: (n) => (n === 1 ? '1 item added' : `${n} items added`),
  },
}

export const markedBy: Strings['markedBy'] = {
  you: 'by you',
  someone: 'by someone',
  by: (name) => `by ${name}`,
}

export const market: Strings['market'] = {
  counter: (done, total) => `${done} of ${total} in cart`,
  allDone: 'List complete! Everything is in the cart.',
  hideInCart: 'Hide in cart',
  hiddenRow: (n) => `${n} ${n === 1 ? 'item' : 'items'} in cart · show`,
}

export const checkout: Strings['checkout'] = {
  ...checkoutExtra,
  link: 'Finish shopping',
  title: 'Finish shopping',
  summary: (n) => (n === 1 ? '1 item in cart' : `${n} items in cart`),
  marketLabel: 'Store',
  marketHelper: 'Optional',
  marketSuggestions: 'Stores used before',
  priceFor: (name) => `Price of ${name}`,
  total: (value) => `Total: ${value}`,
  finish: 'Finish shopping',
}

export const history: Strings['history'] = {
  title: 'History',
  link: 'History',
  empty: 'No finished purchases yet. Finish a shopping trip to see the history here.',
  monthsLabel: 'Months',
  itemCount: (n) => (n === 1 ? '1 item' : `${n} items`),
  purchasesTitle: 'Purchases',
  purchasesLabel: "Month's purchases",
  noMarket: 'Store not specified',
  linesLabel: 'Purchased items',
  noPrice: '—',
  categorySumTitle: 'Spending by category',
  total: 'Total',
  unpriced: (n) => (n === 1 ? '1 item without a price' : `${n} items without a price`),
  cycleEmpty: 'No purchases this month.',
  noValues: 'no amounts',
  groupLabel: 'Group by',
  byCategory: 'By category',
  byPurchase: 'By purchase',
  unknownPurchase: 'Purchase without details',
  readdFor: (name) => `Add ${name} back to the list`,
  readded: (name) => `${name} added back to the list`,
  inListFor: (name) => `Already on the list: ${name}`,
  editFor: (name) => `Edit ${name}`,
  editTitle: 'Edit purchased item',
  purchaseInfo: 'Purchase',
}
