// Revisão do autor pendente (remove this note once the author approves the English copy).
import type { Strings } from '..'
import { authErrors, login } from './auth'
import { emptyState } from './emptyState'
import { checkout, history, list, market, markedBy } from './list'
import { extras } from './extras'
import { family, groups, install, invite } from './family'
import { landing } from './landing'
import { categories, item, pantry } from './pantry'
import { suggest } from './suggest'
import { historyOff } from './historyOff'
import { welcome } from './welcome'

export const en: Strings = {
  ...extras,
  suggest,
  historyOff,
  welcome,
  appTitle: 'Nosso Carrinho',
  offline: 'No connection',
  loading: 'Loading…',
  noCategory: 'No category',
  writeError: 'Could not sync the change. Check your connection and try again.',
  dismiss: 'Dismiss notice',
  update: { available: 'New version available', action: 'Update' },
  overlay: { close: 'Close', cancel: 'Cancel', confirm: 'Confirm' },
  loadError: 'Could not load your group. Check your connection.',
  retry: 'Try again',
  loadTimeout: 'Loading is taking longer than usual. Check your connection.',
  login,
  landing,
  family,
  groups,
  invite,
  install,
  nav: { label: 'Main', list: 'List' },
  back: 'Back',
  list,
  emptyState,
  markedBy,
  market,
  checkout,
  history,
  pantry,
  item,
  categories,
  authErrors,
}
