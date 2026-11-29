import { cartProgress } from './cartProgress'

const it = (status: 'pending' | 'bought', quantity = 1, unit = 'un') => ({ status, quantity, unit })

describe('S-096 AC1: cartProgress', () => {
  test('empty list', () => {
    expect(cartProgress([])).toEqual({ inCart: 0, total: 0 })
  })
  test('counts 1 per item regardless of quantity and unit', () => {
    expect(cartProgress([it('bought', 5, 'kg'), it('pending', 2), it('bought', 0.3, 'l')])).toEqual(
      {
        inCart: 2,
        total: 3,
      },
    )
  })
})
