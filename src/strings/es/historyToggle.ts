import type { Strings } from '..'

export const historyToggle: Strings['family']['historyToggle'] = {
  label: 'Registrar historial de compras',
  explain:
    'Al tocar Terminar compra, la compra pasa al Historial; si lo desactivas, marcar un ítem lo quita de la lista al instante.',
  blocked: 'Termina la compra actual antes de desactivar el historial',
  pricesNeedHistory: 'Activa el historial para registrar precios',
}
