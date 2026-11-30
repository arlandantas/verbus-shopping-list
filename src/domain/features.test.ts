import { pricesOn } from './features'

describe('S-170 AC6: pricesOn', () => {
  it.each([
    [true, true, true],
    [true, false, false],
    [false, true, false],
    [false, false, false],
  ])('prices %s + history %s = %s', (pricesEnabled, historyEnabled, expected) => {
    expect(pricesOn({ pricesEnabled, historyEnabled })).toBe(expected)
  })
})
