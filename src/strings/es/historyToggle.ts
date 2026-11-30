import type { Strings } from '..'

export const historyToggle: Strings['family']['historyToggle'] = {
  label: 'Registrar historial de compras',
  explain:
    'Al terminar la compra, esta pasa al historial. Si lo desactivas, marcar un ítem lo completa al instante, sin Terminar ni historial; lo ya guardado se conserva.',
  blocked: 'Termina la compra actual antes de desactivar el historial',
  pricesNeedHistory: 'Activa el historial para registrar precios',
}
