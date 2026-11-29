import type { Strings } from '..'

export const checkoutExtra: Pick<Strings['checkout'], 'informPrices' | 'useMarket'> = {
  informPrices: 'Indicar los precios de los ítems',
  useMarket: (text) => `Usar “${text}”`,
}
