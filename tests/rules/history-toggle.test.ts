import {
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import { arrayUnion, doc, serverTimestamp, updateDoc, writeBatch } from 'firebase/firestore'
import { anon, asUser, seed, setupEnv } from './support'

let env: RulesTestEnvironment

beforeAll(async () => {
  env = await setupEnv('demo-verbus-history-toggle')
})
afterAll(async () => {
  await env.cleanup()
})
beforeEach(async () => {
  await env.clearFirestore()
  await seed(env, {
    'families/F1': {
      name: 'Casa',
      members: ['alice', 'bob'],
      ownerId: 'alice',
      createdAt: new Date(),
    },
    'families/F2': {
      name: 'Off',
      members: ['alice', 'bob'],
      ownerId: 'alice',
      historyEnabled: false,
      createdAt: new Date(),
    },
    'families/G': {
      name: 'Outro',
      members: ['dave'],
      ownerId: 'dave',
      createdAt: new Date(),
    },
    'users/alice': { displayName: 'A', email: 'a@x.com', groupIds: ['F1'], createdAt: new Date() },
    'users/bob': {
      displayName: 'B',
      email: 'b@x.com',
      groupIds: ['F1', 'F2'],
      createdAt: new Date(),
    },
    'users/carol': { displayName: 'C', email: 'c@x.com', groupIds: [], createdAt: new Date() },
    'invites/KFFC2345': {
      familyId: 'F2',
      familyName: 'Off',
      createdBy: 'alice',
      createdAt: new Date(),
    },
  })
})

function create(over: Record<string, unknown> = {}) {
  const db = asUser(env, 'carol')
  const b = writeBatch(db)
  b.set(doc(db, 'families/F3'), {
    name: 'Nova',
    members: ['carol'],
    ownerId: 'carol',
    inviteCode: 'ABCD2345',
    createdAt: serverTimestamp(),
    ...over,
  })
  b.set(doc(db, 'invites/ABCD2345'), {
    familyId: 'F3',
    familyName: 'Nova',
    createdBy: 'carol',
    createdAt: serverTimestamp(),
  })
  b.update(doc(db, 'users/carol'), { groupIds: ['F3'] })
  return b.commit()
}

const reseed = async () => {
  await env.clearFirestore()
  await seed(env, {
    'users/carol': { displayName: 'C', email: 'c@x.com', groupIds: [], createdAt: new Date() },
  })
}

describe('S-169 AC1: families.historyEnabled on create', () => {
  it('accepts true, false or absent', async () => {
    await assertSucceeds(create({ historyEnabled: false }))
    await reseed()
    await assertSucceeds(create({ historyEnabled: true }))
    await reseed()
    await assertSucceeds(create())
  })

  it('denies a non-boolean value', async () => {
    await assertFails(create({ historyEnabled: 'false' }))
    await assertFails(create({ historyEnabled: 0 }))
    await assertFails(create({ historyEnabled: null }))
  })
})

describe('S-169 AC2: member toggles historyEnabled', () => {
  it('toggles absent->false and false->true', async () => {
    await assertSucceeds(
      updateDoc(doc(asUser(env, 'bob'), 'families/F1'), { historyEnabled: false }),
    )
    await assertSucceeds(
      updateDoc(doc(asUser(env, 'alice'), 'families/F2'), { historyEnabled: true }),
    )
  })
})

describe('S-169 AC3: negations', () => {
  it('denies a non-member, a member of another group and anonymous', async () => {
    await assertFails(
      updateDoc(doc(asUser(env, 'carol'), 'families/F1'), { historyEnabled: false }),
    )
    await assertFails(updateDoc(doc(asUser(env, 'dave'), 'families/F1'), { historyEnabled: false }))
    await assertFails(updateDoc(doc(anon(env), 'families/F1'), { historyEnabled: false }))
  })

  it('denies non-boolean values', async () => {
    const ref = doc(asUser(env, 'alice'), 'families/F1')
    await assertFails(updateDoc(ref, { historyEnabled: 'no' }))
    await assertFails(updateDoc(ref, { historyEnabled: null }))
    await assertFails(updateDoc(ref, { historyEnabled: 0 }))
  })

  it('denies historyEnabled combined with any other key', async () => {
    const ref = doc(asUser(env, 'alice'), 'families/F1')
    await assertFails(updateDoc(ref, { historyEnabled: false, name: 'X' }))
    await assertFails(updateDoc(ref, { historyEnabled: false, members: ['alice', 'bob', 'eve'] }))
    await assertFails(updateDoc(ref, { historyEnabled: false, pricesEnabled: false }))
    await assertFails(updateDoc(ref, { historyEnabled: false, recurringEnabled: false }))
    await assertFails(updateDoc(ref, { historyEnabled: false, ownerId: 'bob' }))
    await assertFails(updateDoc(ref, { historyEnabled: false, inviteCode: 'ABCD2345' }))
    await assertFails(updateDoc(ref, { historyEnabled: false, archived: true }))
  })

  it('denies a joiner smuggling historyEnabled into a join', async () => {
    const ref = doc(asUser(env, 'carol'), 'families/F1')
    await assertFails(updateDoc(ref, { members: arrayUnion('carol'), historyEnabled: false }))
  })

  it('denies toggling an archived group (no members left)', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await updateDoc(doc(ctx.firestore() as never, 'families/F1'), {
        members: [],
        archived: true,
      })
    })
    await assertFails(
      updateDoc(doc(asUser(env, 'alice'), 'families/F1'), { historyEnabled: false }),
    )
  })
})
