import type { Strings } from '..'

export const welcome: Strings['welcome'] = {
  skip: 'Omitir',
  next: 'Siguiente',
  back: 'Volver',
  done: 'Empezar',
  stepOf: (n, total) => `Paso ${n} de ${total}`,
  steps: [
    {
      title: 'Agrega ítems',
      text: 'Escribe lo que necesitas en el campo de la lista. También puedes pegar una lista completa de una vez, desde WhatsApp o Notas.',
    },
    {
      title: 'Marca en la tienda',
      text: 'En la tienda, toca un ítem para tacharlo. Todos en el grupo ven al instante lo que ya se tomó.',
    },
    {
      title: 'Despensa',
      text: 'Guarda en la Despensa lo que siempre compras, como arroz y café. Cuando se acabe, solo márcalo como "Falta" y pasa a la lista.',
    },
  ],
  activate: 'Usar la Despensa',
  activated: 'Despensa activada.',
  activateHint: 'Está desactivada para este grupo. Puedes activarla ahora.',
}
