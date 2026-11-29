import {
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import {
  arrayUnion,
  deleteField,
  doc,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import { anon, asUser, seed, setupEnv } from './support'

let env: RulesTestEnvironment

beforeAll(async () => {
  env = await setupEnv('demo-verbus-prices-toggle')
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
      pricesEnabled: false,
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

describe('S-139 AC1: families.pricesEnabled on create', () => {
  it('accepts true, false or absent', async () => {
    await assertSucceeds(create({ pricesEnabled: false }))
    await reseed()
    await assertSucceeds(create({ pricesEnabled: true }))
    await reseed()
    await assertSucceeds(create())
  })

  it('denies a non-boolean value', async () => {
    await assertFails(create({ pricesEnabled: 'yes' }))
    await assertFails(create({ pricesEnabled: 1 }))
    await assertFails(create({ pricesEnabled: null }))
  })
})

describe('S-139 AC2: member toggles pricesEnabled', () => {
  it('toggles true<->false and absent->false', async () => {
    await assertSucceeds(
      updateDoc(doc(asUser(env, 'bob'), 'families/F1'), { pricesEnabled: false }),
    )
    await assertSucceeds(
      updateDoc(doc(asUser(env, 'alice'), 'families/F2'), { pricesEnabled: true }),
    )
    await assertSucceeds(
      updateDoc(doc(asUser(env, 'alice'), 'families/F2'), { pricesEnabled: false }),
    )
  })

  it('denies a non-member, a member of another group and anonymous', async () => {
    await assertFails(updateDoc(doc(asUser(env, 'carol'), 'families/F1'), { pricesEnabled: false }))
    await assertFails(updateDoc(doc(asUser(env, 'dave'), 'families/F1'), { pricesEnabled: false }))
    await assertFails(updateDoc(doc(anon(env), 'families/F1'), { pricesEnabled: false }))
  })
})

describe('S-139 AC3: the toggle does not widen the update', () => {
  it('denies non-boolean values', async () => {
    const ref = doc(asUser(env, 'alice'), 'families/F1')
    await assertFails(updateDoc(ref, { pricesEnabled: 'no' }))
    await assertFails(updateDoc(ref, { pricesEnabled: null }))
    await assertFails(updateDoc(ref, { pricesEnabled: 0 }))
  })

  it('denies pricesEnabled combined with any other key', async () => {
    const ref = doc(asUser(env, 'alice'), 'families/F1')
    await assertFails(updateDoc(ref, { pricesEnabled: false, name: 'X' }))
    await assertFails(updateDoc(ref, { pricesEnabled: false, members: ['alice', 'bob', 'eve'] }))
    await assertFails(updateDoc(ref, { pricesEnabled: false, recurringEnabled: false }))
    await assertFails(updateDoc(ref, { pricesEnabled: false, ownerId: 'bob' }))
    await assertFails(updateDoc(ref, { pricesEnabled: false, archived: true }))
  })

  it('denies a joiner smuggling pricesEnabled into a join', async () => {
    const ref = doc(asUser(env, 'carol'), 'families/F1')
    await assertFails(updateDoc(ref, { members: arrayUnion('carol'), pricesEnabled: false }))
  })
})

describe('S-139 AC4: group with pricesEnabled false keeps working', () => {
  it('a member can still leave it', async () => {
    await assertSucceeds(updateDoc(doc(asUser(env, 'bob'), 'families/F2'), { members: ['alice'] }))
  })

  it('a newcomer can still join it', async () => {
    const db = asUser(env, 'carol')
    const b = writeBatch(db)
    b.update(doc(db, 'families/F2'), { members: ['alice', 'bob', 'carol'], joinCode: 'KFFC2345' })
    b.update(doc(db, 'users/carol'), { groupIds: ['F2'] })
    await assertSucceeds(b.commit())
  })

  it('the owner can still remove a member, and a non-owner cannot', async () => {
    await assertFails(updateDoc(doc(asUser(env, 'bob'), 'families/F2'), { members: ['bob'] }))
    await assertSucceeds(
      updateDoc(doc(asUser(env, 'alice'), 'families/F2'), { members: ['alice'] }),
    )
  })

  it('denies deleting the key', async () => {
    await assertFails(
      updateDoc(doc(asUser(env, 'alice'), 'families/F2'), { pricesEnabled: deleteField() }),
    )
  })

  it('denies toggling a removed member (stale) and an archived non-member view', async () => {
    await assertFails(updateDoc(doc(asUser(env, 'carol'), 'families/F2'), { pricesEnabled: true }))
  })
})
