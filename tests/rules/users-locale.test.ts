import {
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { asUser, seed, setupEnv } from './support'

let env: RulesTestEnvironment

beforeAll(async () => {
  env = await setupEnv('demo-verbus-users-locale')
})
afterAll(async () => {
  await env.cleanup()
})

const T0 = new Date('2026-01-01T00:00:00Z')
const family = (members: string[]) => ({
  name: 'F',
  members,
  ownerId: members[0],
  inviteCode: 'ABCDEFGH',
  createdAt: T0,
})
const stored = (over: Record<string, unknown> = {}) => ({
  displayName: 'Alice',
  email: '',
  groupIds: ['F1'],
  createdAt: T0,
  ...over,
})

beforeEach(async () => {
  await env.clearFirestore()
  await seed(env, {
    'families/F1': family(['alice', 'carol']),
    'families/F2': family(['bob']),
    'users/alice': stored(),
    'users/carol': stored({ displayName: 'Carol', locale: 'es' }),
  })
})

const alice = () => asUser(env, 'alice')
const aliceRef = () => doc(alice(), 'users/alice')
const VALID = ['pt-BR', 'en', 'es', null]
const INVALID: [string, unknown][] = [
  ['pt', 'pt'],
  ['pt-br', 'pt-br'],
  ['EN', 'EN'],
  ['fr', 'fr'],
  ['empty string', ''],
  ['number', 1],
  ['boolean', true],
  ['list', ['en']],
  ['map', {}],
]
const newProfile = (over: Record<string, unknown> = {}) => ({
  displayName: 'Dave',
  email: '',
  groupIds: [] as string[],
  createdAt: serverTimestamp(),
  ...over,
})

describe('S-149 AC1: owner updates locale', () => {
  it.each(VALID)('accepts locale %s alone', async (v) => {
    await assertSucceeds(updateDoc(aliceRef(), { locale: v }))
  })

  it('accepts locale on a legacy profile (familyId, no groupIds)', async () => {
    await seed(env, {
      'users/alice': {
        displayName: 'Alice',
        email: '',
        familyId: 'F1',
        createdAt: T0,
      },
    })
    for (const v of VALID) await assertSucceeds(updateDoc(aliceRef(), { locale: v }))
  })
})

describe('S-149 AC2: invalid locale values are denied', () => {
  it.each(INVALID)('denies update with %s', async (_n, v) => {
    await assertFails(updateDoc(aliceRef(), { locale: v }))
  })
})

describe('S-149 AC3: create', () => {
  it('accepts create without locale', async () => {
    await assertSucceeds(setDoc(doc(asUser(env, 'dave'), 'users/dave'), newProfile()))
  })

  it.each(VALID)('accepts create with locale %s', async (v) => {
    await assertSucceeds(setDoc(doc(asUser(env, 'dave'), 'users/dave'), newProfile({ locale: v })))
  })

  it.each(INVALID)('denies create with %s', async (_n, v) => {
    await assertFails(setDoc(doc(asUser(env, 'dave'), 'users/dave'), newProfile({ locale: v })))
  })
})

describe('S-149 AC4: other users cannot read or write locale', () => {
  it('denies a group mate and a stranger', async () => {
    for (const uid of ['carol', 'bob']) {
      const ref = doc(asUser(env, uid), 'users/alice')
      await assertFails(getDoc(ref))
      await assertFails(updateDoc(ref, { locale: 'en' }))
      await assertFails(setDoc(ref, stored({ locale: 'en' })))
    }
  })
})

describe('S-149 AC5: locale cannot smuggle a ledger or identity change', () => {
  it('denies appending a group the user is not a member of', async () => {
    await assertFails(updateDoc(aliceRef(), { locale: 'en', groupIds: ['F1', 'F2'] }))
  })

  it('denies swapping groupIds for a foreign group', async () => {
    await assertFails(updateDoc(aliceRef(), { locale: 'en', groupIds: ['F2'] }))
  })

  it('denies setting familyId to a foreign family', async () => {
    await assertFails(updateDoc(aliceRef(), { locale: 'en', familyId: 'F2' }))
  })

  it('denies changing createdAt', async () => {
    await assertFails(updateDoc(aliceRef(), { locale: 'en', createdAt: new Date(0) }))
  })

  it('denies an email different from the token', async () => {
    await assertFails(updateDoc(aliceRef(), { locale: 'en', email: 'evil@x.com' }))
  })

  it('denies an extra key next to locale', async () => {
    await assertFails(updateDoc(aliceRef(), { locale: 'en', role: 'admin' }))
  })
})
