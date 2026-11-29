import type { Strings } from '..'
import { checkoutExtra } from './checkout'

export const list: Strings['list'] = {
  addLabel: 'Nuevo ítem',
  addPlaceholder: 'Agregar ítem',
  add: 'Agregar',
  empty: 'Tu lista está vacía.',
  emptyAction: 'Agregar primer ítem',
  pendingSync: 'pendiente de sincronizar',
  addedToCart: 'Ítem agregado al carrito',
  undo: 'Deshacer',
  edit: (name) => `Editar ${name}`,
  writeError: 'No se pudo guardar el cambio. Inténtalo de nuevo.',
  suggestionsLabel: 'Sugerencias',
  addAsNew: (text) => `Agregar “${text}” como nuevo`,
  paste: {
    title: 'Pegar lista',
    duplicate: 'Ya está en la lista',
    confirm: (n) => `Agregar (${n})`,
    truncated: 'Solo se leyeron los primeros 100 ítems',
    added: (n) => (n === 1 ? '1 ítem agregado' : `${n} ítems agregados`),
  },
}

export const markedBy: Strings['markedBy'] = {
  you: 'por ti',
  someone: 'por alguien',
  by: (name) => `por ${name}`,
}

export const market: Strings['market'] = {
  counter: (done, total) => `${done} de ${total} en el carrito`,
  allDone: '¡Lista completa! Todo está en el carrito.',
  hideInCart: 'Ocultar los del carrito',
  hiddenRow: (n) => `${n} ${n === 1 ? 'ítem' : 'ítems'} en el carrito · mostrar`,
}

export const checkout: Strings['checkout'] = {
  ...checkoutExtra,
  link: 'Terminar compra',
  title: 'Terminar compra',
  summary: (n) => (n === 1 ? '1 ítem en el carrito' : `${n} ítems en el carrito`),
  marketLabel: 'Tienda',
  marketHelper: 'Opcional',
  marketSuggestions: 'Tiendas usadas antes',
  priceFor: (name) => `Precio de ${name}`,
  total: (value) => `Total: ${value}`,
  finish: 'Terminar compra',
}

export const history: Strings['history'] = {
  title: 'Historial',
  link: 'Historial',
  empty: 'Aún no hay compras terminadas. Termina una compra para ver el historial aquí.',
  monthsLabel: 'Meses',
  itemCount: (n) => (n === 1 ? '1 ítem' : `${n} ítems`),
  purchasesTitle: 'Compras',
  purchasesLabel: 'Compras del mes',
  noMarket: 'Tienda no indicada',
  linesLabel: 'Ítems comprados',
  noPrice: '—',
  categorySumTitle: 'Gasto por categoría',
  total: 'Total',
  unpriced: (n) => (n === 1 ? '1 ítem sin precio' : `${n} ítems sin precio`),
  cycleEmpty: 'Sin compras este mes.',
  noValues: 'sin montos',
  groupLabel: 'Agrupar por',
  byCategory: 'Por categoría',
  byPurchase: 'Por compra',
  unknownPurchase: 'Compra sin detalles',
  readdFor: (name) => `Volver a agregar ${name} a la lista`,
  readded: (name) => `${name} agregado de nuevo a la lista`,
  inListFor: (name) => `Ya está en la lista: ${name}`,
  editFor: (name) => `Editar ${name}`,
  editTitle: 'Editar ítem comprado',
  purchaseInfo: 'Compra',
}
