import { describe, expect, it } from 'vitest'
import { parseQuantity } from './quantity'

describe('S-021 AC3: parseQuantity', () => {
  it('accepts decimal comma and dot within (0, 9999]', () => {
    expect(parseQuantity('1,5')).toBe(1.5)
    expect(parseQuantity('2.5')).toBe(2.5)
    expect(parseQuantity('9999')).toBe(9999)
  })
  it('rejects empty, zero, too big and junk', () => {
    for (const v of ['', '  ', '0', '10000', 'abc', '-1']) expect(parseQuantity(v)).toBeNull()
  })
})
