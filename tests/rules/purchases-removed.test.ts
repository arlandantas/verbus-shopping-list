import {
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import { deleteDoc, deleteField, doc, setDoc, updateDoc, writeBatch } from 'firebase/firestore'
import { asUser, newPurchaseLine, seed, setupEnv } from './support'

let env: RulesTestEnvironment

beforeAll(async () => {
  env = await setupEnv('demo-verbus-purchases-removed')
})
afterAll(async () => {
  await env.cleanup()
})
beforeEach(async () => {
  await env.clearFirestore()
  await seed(env, {
    'families/F1': { name: 'Casa', members: ['alice'], ownerId: 'alice', createdAt: new Date() },
    'families/Z': {
      name: 'Velha',
      members: [],
      ownerId: 'alice',
      archived: true,
      createdAt: new Date(),
    },
    'families/Z/purchaseLines/L0': { ...(await newPurchaseLine()), purchasedAt: new Date() },
    'families/F2': { name: 'Outra', members: ['bob'], ownerId: 'bob', createdAt: new Date() },
    'families/F1/items/I1': { name: 'Leite' },
    'families/F1/purchaseLines/L0': { ...(await newPurchaseLine()), purchasedAt: new Date() },
    'families/F1/purchaseLines/L1': {
      ...(await newPurchaseLine()),
      removed: true,
      purchasedAt: new Date(),
    },
  })
})

const line = (user = 'alice', id = 'L0') =>
  doc(asUser(env, user), `families/F1/purchaseLines/${id}`)

describe('S-106: member marks a line removed', () => {
  it('allows removed: true alone', async () => {
    await assertSucceeds(updateDoc(line(), { removed: true }))
  })

  it('allows it in one batch with the item delete', async () => {
    const db = asUser(env, 'alice')
    const b = writeBatch(db)
    b.delete(doc(db, 'families/F1/items/I1'))
    b.update(doc(db, 'families/F1/purchaseLines/L0'), { removed: true })
    await assertSucceeds(b.commit())
  })

  it('is idempotent on an already removed line', async () => {
    await assertSucceeds(updateDoc(line('alice', 'L1'), { removed: true }))
  })

  it.each([false, 'true', 1, null])('denies removed = %s', async (v) => {
    await assertFails(updateDoc(line(), { removed: v }))
  })

  it('never un-removes (false, null, deleteField)', async () => {
    await assertFails(updateDoc(line('alice', 'L1'), { removed: false }))
    await assertFails(updateDoc(line('alice', 'L1'), { removed: deleteField() }))
  })

  it('denies mixing removed with any other field, including price edits', async () => {
    await assertFails(updateDoc(line(), { removed: true, priceCents: 1 }))
    await assertFails(updateDoc(line(), { removed: true, quantity: 2 }))
    await assertFails(updateDoc(line(), { removed: true, name: 'X' }))
    await assertFails(updateDoc(line(), { removed: true, extra: 1 }))
  })

  it('still denies delete, and create with removed', async () => {
    await assertFails(deleteDoc(line()))
    await assertFails(
      setDoc(doc(asUser(env, 'alice'), 'families/F1/purchaseLines/L9'), {
        ...(await newPurchaseLine()),
        removed: false,
      }),
    )
  })

  it('denies other family member and non-member', async () => {
    for (const uid of ['bob', 'eve']) await assertFails(updateDoc(line(uid), { removed: true }))
  })

  it('denies an archived group (no members) and unauthenticated callers', async () => {
    await assertFails(
      updateDoc(doc(asUser(env, 'alice'), 'families/Z/purchaseLines/L0'), { removed: true }),
    )
    await assertFails(
      updateDoc(doc(env.unauthenticatedContext().firestore(), 'families/F1/purchaseLines/L0'), {
        removed: true,
      }),
    )
  })
})
