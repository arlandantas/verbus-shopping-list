import { familyConverter, itemConverter, userConverter } from './converters'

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

describe('S-153 AC1: userConverter locale', () => {
  const readUser = (extra: Record<string, unknown>) =>
    userConverter.fromFirestore(
      snap({ displayName: 'A', email: 'a@x', createdAt: { toDate: () => new Date(0) }, ...extra }),
      {},
    )
  it('absent reads as null', () => expect(readUser({}).locale).toBeNull())
  it('valid value is returned', () => expect(readUser({ locale: 'es' }).locale).toBe('es'))
  it('invalid values read as null', () => {
    for (const v of ['fr', 'EN', '', 1, {}]) expect(readUser({ locale: v }).locale).toBeNull()
  })
})

describe('S-170 AC1: historyEnabled in familyConverter', () => {
  const read = (extra: Record<string, unknown>) =>
    familyConverter.fromFirestore(
      {
        id: 'F',
        data: () => ({
          name: 'Casa',
          members: ['u'],
          ownerId: 'u',
          inviteCode: 'ABCD2345',
          createdAt: { toDate: () => new Date(0) },
          ...extra,
        }),
      } as never,
      {},
    )
  it('absent is true; stored value otherwise', () => {
    expect(read({}).historyEnabled).toBe(true)
    expect(read({ historyEnabled: false }).historyEnabled).toBe(false)
    expect(read({ historyEnabled: true }).historyEnabled).toBe(true)
  })
})
