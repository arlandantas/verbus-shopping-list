// Revisão do autor pendente (remover esta nota quando o autor aprovar o texto em espanhol).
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

export const es: Strings = {
  ...extras,
  suggest,
  historyOff,
  welcome,
  appTitle: 'Nosso Carrinho',
  offline: 'Sin conexión',
  loading: 'Cargando…',
  noCategory: 'Sin categoría',
  writeError: 'No se pudo sincronizar el cambio. Revisa tu conexión e inténtalo de nuevo.',
  dismiss: 'Descartar aviso',
  update: { available: 'Nueva versión disponible', action: 'Actualizar' },
  overlay: { close: 'Cerrar', cancel: 'Cancelar', confirm: 'Confirmar' },
  loadError: 'No se pudo cargar tu grupo. Revisa tu conexión.',
  retry: 'Reintentar',
  loadTimeout: 'La carga está tardando más de lo normal. Revisa tu conexión.',
  login,
  landing,
  family,
  groups,
  invite,
  install,
  nav: { label: 'Principal', list: 'Lista' },
  back: 'Volver',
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
