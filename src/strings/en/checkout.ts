import type { Strings } from '..'

export const checkoutExtra: Pick<Strings['checkout'], 'informPrices' | 'useMarket'> = {
  informPrices: 'Enter item prices',
  useMarket: (text) => `Use “${text}”`,
}
