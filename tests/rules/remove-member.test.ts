import {
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { fam, inv, leave, prof } from './leaveSupport'
import { asUser, seed, setupEnv } from './support'

// S-130 / ADR-0032: the owner removes exactly one other member; the ledger is cleaned by the removed user.
let env: RulesTestEnvironment

beforeAll(async () => {
  env = await setupEnv('demo-verbus-remove-member')
})
afterAll(async () => {
  await env.cleanup()
})

beforeEach(async () => {
  await env.clearFirestore()
  await seed(env, {
    'families/L': fam(['own', 'mid', 'new'], 'LLLL2345', 'own'),
    'invites/LLLL2345': inv('L', 'own'),
    'users/own': prof({ groupIds: ['L'] }),
    'users/mid': prof({ groupIds: ['L'] }),
    'users/new': prof({ groupIds: ['L'] }),
    'users/out': prof({ groupIds: ['L'] }),
  })
})

const remove = (uid: string, patch: Record<string, unknown>) => leave(env, uid, 'L', patch)

describe('S-130 AC1: owner removes a member', () => {
  it('allows removing one other member, keeping order and ownerId', async () => {
    await assertSucceeds(remove('own', { members: ['own', 'new'] }))
    await assertFails(getDoc(doc(asUser(env, 'mid'), 'families/L')))
    await assertSucceeds(getDoc(doc(asUser(env, 'own'), 'families/L')))
  })
  it('allows removing the last-joined and the middle member', async () => {
    await assertSucceeds(remove('own', { members: ['own', 'mid'] }))
  })
  it('denies a non-owner removing someone else', async () => {
    await assertFails(remove('mid', { members: ['own', 'mid'] }))
    await assertFails(remove('mid', { members: ['mid', 'new'] }))
  })
  it('denies a non-member removing anyone', async () => {
    await assertFails(remove('out', { members: ['own', 'new'] }))
  })
  it('denies removing two members at once', async () => {
    await assertFails(remove('own', { members: ['own'] }))
  })
  it('denies the owner removing self through this path (needs the leave rule)', async () => {
    await assertFails(remove('own', { members: ['mid', 'new'] }))
  })
  it('denies removing and changing ownerId', async () => {
    await assertFails(remove('own', { members: ['own', 'new'], ownerId: 'new' }))
    await assertFails(remove('own', { members: ['own', 'new'], ownerId: 'mid' }))
    await assertFails(remove('own', { members: ['new', 'own'], ownerId: 'new' }))
  })
  it('denies reordering, adding or replacing members', async () => {
    await assertFails(remove('own', { members: ['new', 'own'] }))
    await assertFails(remove('own', { members: ['own', 'mid', 'new'].reverse() }))
    await assertFails(remove('own', { members: ['own', 'mid', 'x'] }))
    await assertFails(remove('own', { members: ['own', 'new', 'x'] }))
    await assertFails(remove('own', { members: ['own', 'new', 'new'] }))
  })
  it('denies touching other fields in the same write', async () => {
    await assertFails(remove('own', { members: ['own', 'new'], archived: true }))
    await assertFails(remove('own', { members: ['own', 'new'], name: 'X' }))
    await assertFails(remove('own', { members: ['own', 'new'], inviteCode: 'ZZZZ2345' }))
    await assertFails(remove('own', { members: ['own', 'new'], recurringEnabled: false }))
  })
  it('denies a non-list members value', async () => {
    await assertFails(remove('own', { members: 'own' }))
  })
  it('denies on an archived group', async () => {
    await seed(env, { 'families/L': fam(['own', 'mid'], 'LLLL2345', 'own', { archived: true }) })
    await assertFails(remove('own', { members: ['own'] }))
  })
  it('denies the removed user rewriting the family afterwards', async () => {
    await remove('own', { members: ['own', 'new'] })
    await assertFails(
      updateDoc(doc(asUser(env, 'mid'), 'families/L'), { members: ['own', 'new', 'mid'] }),
    )
  })
})

describe('S-130 AC2: the removed user cleans the ledger on next open', () => {
  const upd = (uid: string, groupIds: unknown) =>
    updateDoc(doc(asUser(env, uid), `users/${uid}`), { groupIds })
  it('only after being removed; the owner cannot edit someone else profile', async () => {
    await assertFails(upd('mid', [])) // still a member
    await assertFails(updateDoc(doc(asUser(env, 'own'), 'users/mid'), { groupIds: [] }))
    await remove('own', { members: ['own', 'new'] })
    await assertSucceeds(upd('mid', []))
  })
})
