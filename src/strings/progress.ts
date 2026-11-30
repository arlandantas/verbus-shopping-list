/** Cart progress bar on the list (S-096, ADR-0037). */
export const progress = {
  label: 'Itens no carrinho',
  text: (inCart: number, total: number) => `${inCart} de ${total} no carrinho`,
  allDone: 'Tudo no carrinho',
  finish: 'Finalizar',
  finishLabel: 'Finalizar compra',
} as const
