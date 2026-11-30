import {
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import { deleteDoc, doc, serverTimestamp, setDoc, writeBatch } from 'firebase/firestore'
import { entry, seedCatalogFamilies } from './catalogSupport'
import { newItem, seedItem } from './itemsSupport'
import { asUser, seed, setupEnv } from './support'

let env: RulesTestEnvironment

beforeAll(async () => {
  env = await setupEnv('demo-verbus-conclude-item')
})
afterAll(async () => {
  await env.cleanup()
})
beforeEach(async () => {
  await seedCatalogFamilies(env)
  await seed(env, {
    'families/F1/items/x': seedItem({ tag: 'urgent' }),
    'families/F2/items/y': seedItem({ createdBy: 'bob' }),
  })
})

function conclude(uid: string, fam: string, itemId: string, catalog = entry()) {
  const db = asUser(env, uid)
  const b = writeBatch(db)
  b.delete(doc(db, `families/${fam}/items/${itemId}`))
  b.set(doc(db, `families/${fam}/catalog/leite`), catalog, { merge: true })
  return b.commit()
}

describe('S-169 AC4: conclude (delete item + merge catalog)', () => {
  it('a member concludes in one batch', async () => {
    await assertSucceeds(conclude('alice', 'F1', 'x'))
  })

  it('denies the same batch in another group', async () => {
    await assertFails(conclude('alice', 'F2', 'y'))
    await assertFails(conclude('dave', 'F2', 'y'))
  })

  it('denies a catalog merge with an extra key', async () => {
    await assertFails(conclude('alice', 'F1', 'x', entry({ extra: 1 })))
    await assertFails(conclude('alice', 'F1', 'x', entry({ markedBy: 'alice' })))
  })

  it('denies a stale lastUsedAt', async () => {
    await assertFails(conclude('alice', 'F1', 'x', entry({ lastUsedAt: new Date(0) })))
  })
})

describe('S-169 AC5: undo (recreate with the same id)', () => {
  const restore = (uid: string, over: Record<string, unknown> = {}, id = 'gone') =>
    setDoc(
      doc(asUser(env, uid), `families/F1/items/${id}`),
      newItem({ createdBy: uid, tag: 'urgent', ...over }),
    )

  it('recreates pending with null price/mark, own createdBy and tag kept', async () => {
    await assertSucceeds(restore('alice'))
    await assertSucceeds(restore('dave', {}, 'gone2'))
  })

  it('denies status bought, a price or someone else as createdBy', async () => {
    await assertFails(restore('alice', { status: 'bought' }))
    await assertFails(restore('alice', { priceCents: 1290 }))
    await assertFails(restore('alice', { markedBy: 'alice' }))
    await assertFails(restore('alice', { markedAt: serverTimestamp() }))
    await assertFails(restore('alice', { createdBy: 'dave' }))
  })

  it('denies a non-member restoring and a stale createdAt', async () => {
    await assertFails(restore('bob'))
    await assertFails(restore('alice', { createdAt: new Date(0) }))
  })

  it('conclude then undo works end to end', async () => {
    await assertSucceeds(conclude('alice', 'F1', 'x'))
    await assertSucceeds(
      setDoc(doc(asUser(env, 'alice'), 'families/F1/items/x'), newItem({ tag: 'urgent' })),
    )
    await assertSucceeds(deleteDoc(doc(asUser(env, 'alice'), 'families/F1/items/x')))
  })
})
