import type { ItemTag } from '@/domain/tags'
import type { Strings } from '..'
import { checkHint } from './checkHint'
import { listPrefs } from './listPrefs'

export const progress: Strings['progress'] = {
  label: 'Ítems en el carrito',
  text: (inCart, total) => `${inCart} de ${total} en el carrito`,
  allDone: 'Todo en el carrito',
  finish: 'Terminar',
  finishLabel: 'Terminar compra',
}

export const tags: Strings['tags'] = {
  title: 'Etiqueta',
  none: 'Sin etiqueta',
  label: { urgent: 'Urgente', essential: 'Esencial', wish: 'Deseo' } satisfies Record<
    ItemTag,
    string
  >,
}

export const historyRemoved: Strings['historyRemoved'] = {
  allRemoved: 'Ítems eliminados. El monto sigue contando en el total.',
}

export const extras = { checkHint, listPrefs, progress, tags, historyRemoved }
