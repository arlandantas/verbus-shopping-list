import {
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import {
  alice as aliceOf,
  itemRef,
  newItem,
  seedItem,
  seedItems,
  setupItemsEnv,
} from './itemsSupport'
import { asUser } from './support'

let env: RulesTestEnvironment

beforeAll(async () => {
  env = await setupItemsEnv('demo-verbus-items-tag')
})
afterAll(async () => {
  await env.cleanup()
})
beforeEach(async () => {
  await seedItems(env)
})

const alice = () => aliceOf(env)
const newRef = (db = alice()) => doc(db, 'families/F1/items/n')
const TAGS = ['urgent', 'essential', 'wish']
const BAD: [string, unknown][] = [
  ['Urgent', 'Urgent'],
  ['urgente', 'urgente'],
  ['empty string', ''],
  ['other', 'other'],
  ['number', 1],
  ['boolean', true],
  ['list', ['urgent']],
  ['map', {}],
  ['1000 chars', 'a'.repeat(1000)],
]

describe('S-146 AC1: create with tag', () => {
  it('allows create without tag', async () => {
    await assertSucceeds(setDoc(newRef(), newItem()))
  })
  it('allows create with tag null', async () => {
    await assertSucceeds(setDoc(newRef(), newItem({ tag: null })))
  })
  it.each(TAGS)('allows create with tag %s', async (tag) => {
    await assertSucceeds(setDoc(newRef(), newItem({ tag })))
  })
})

describe('S-146 AC2: tag outside the enum is denied', () => {
  it.each(BAD)('denies create with %s', async (_n, tag) => {
    await assertFails(setDoc(newRef(), newItem({ tag })))
  })
  it.each(BAD)('denies update with %s', async (_n, tag) => {
    await assertFails(updateDoc(itemRef(alice()), { tag }))
  })
})

describe('S-146 AC3: member changes only tag', () => {
  it.each(['x', 'bought'])('sets, changes and clears tag on %s', async (id) => {
    const ref = itemRef(alice(), id)
    await assertSucceeds(updateDoc(ref, { tag: 'urgent' }))
    await assertSucceeds(updateDoc(ref, { tag: 'wish' }))
    await assertSucceeds(updateDoc(ref, { tag: null }))
  })
  it('lets another member set tag', async () => {
    await assertSucceeds(updateDoc(itemRef(asUser(env, 'dave')), { tag: 'essential' }))
  })
})

describe('S-146 AC4: legacy item without tag', () => {
  beforeEach(async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'families/F1/items/legacy'), seedItem())
    })
  })
  it('accepts priceCents, status and name updates', async () => {
    const ref = itemRef(alice(), 'legacy')
    await assertSucceeds(updateDoc(ref, { priceCents: 500 }))
    await assertSucceeds(updateDoc(ref, { name: 'Leite B', nameKey: 'leite b' }))
    await assertSucceeds(
      updateDoc(ref, { status: 'bought', markedBy: 'alice', markedAt: serverTimestamp() }),
    )
  })
})

describe('S-146 AC5: access and ownership', () => {
  it('denies non-member and other-group member', async () => {
    await assertFails(updateDoc(itemRef(asUser(env, 'bob')), { tag: 'urgent' }))
    await assertFails(updateDoc(itemRef(asUser(env, 'zed')), { tag: 'urgent' }))
    await assertFails(setDoc(newRef(asUser(env, 'bob')), newItem({ tag: 'urgent' })))
  })
  it('denies tag update together with createdBy or createdAt change', async () => {
    await assertFails(updateDoc(itemRef(alice()), { tag: 'urgent', createdBy: 'dave' }))
    await assertFails(updateDoc(itemRef(alice()), { tag: 'urgent', createdAt: new Date() }))
  })
  it('denies extra unknown keys alongside tag', async () => {
    await assertFails(updateDoc(itemRef(alice()), { tag: 'urgent', extra: 1 }))
  })
})
