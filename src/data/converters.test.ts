import { itemConverter } from './converters'

const snap = (data: Record<string, unknown>) =>
  ({ id: 'i1', data: () => data, metadata: { hasPendingWrites: false } }) as never

const base = { name: 'a', nameKey: 'a', quantity: 1, unit: 'un', status: 'pending', createdBy: 'u' }
const read = (extra: Record<string, unknown>) =>
  itemConverter.fromFirestore(snap({ ...base, ...extra }), {})

describe('S-147 AC2: itemConverter tag', () => {
  it('absent key reads as null', () => expect(read({}).tag).toBeNull())
  it('stored value is returned', () => expect(read({ tag: 'wish' }).tag).toBe('wish'))
  it('null stays null', () => expect(read({ tag: null }).tag).toBeNull())
  it('unknown value reads as null', () => expect(read({ tag: 'bogus' }).tag).toBeNull())
})
