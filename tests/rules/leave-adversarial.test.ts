import {
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore'
import { fam, inv, leave, prof } from './leaveSupport'
import { asUser, seed, setupEnv } from './support'

// S-136 AC4 (adversarial): everything here must be denied; controls prove the happy path.
let env: RulesTestEnvironment

beforeAll(async () => {
  env = await setupEnv('demo-verbus-leave-adv')
})
afterAll(async () => {
  await env.cleanup()
})

beforeEach(async () => {
  await env.clearFirestore()
  await seed(env, {
    'families/L': fam(['own', 'mid', 'new'], 'LLLL2345', 'own'),
    'families/Z': fam([], 'ZZZZ2345', 'own', { archived: true }),
    'invites/LLLL2345': inv('L', 'own'),
    'users/own': prof({ groupIds: ['L'] }),
    'users/mid': prof({ groupIds: ['L'] }),
    'users/new': prof({ groupIds: ['L'] }),
    'users/out': prof({ groupIds: [] }),
    'users/ex': prof({ groupIds: [] }),
  })
})

describe('S-136 AC4: adversarial leave', () => {
  it('denies removing someone else or yourself plus another', async () => {
    await assertFails(leave(env, 'mid', 'L', { members: ['own', 'mid'] }))
    await assertFails(leave(env, 'mid', 'L', { members: ['own'] }))
    await assertFails(leave(env, 'own', 'L', { members: ['new'], ownerId: 'new' }))
    await assertSucceeds(leave(env, 'mid', 'L', { members: ['own', 'new'] }))
  })
  it('denies a non-member "leaving"', async () => {
    await assertFails(leave(env, 'out', 'L', { members: ['own', 'mid', 'new'] }))
    await assertFails(leave(env, 'out', 'L', { members: ['own', 'mid'] }))
  })
  it('denies changing name, inviteCode or recurringEnabled while leaving', async () => {
    const m = ['own', 'new']
    await assertFails(leave(env, 'mid', 'L', { members: m, name: 'X' }))
    await assertFails(leave(env, 'mid', 'L', { members: m, inviteCode: 'NNNN2345' }))
    await assertFails(leave(env, 'mid', 'L', { members: m, recurringEnabled: false }))
    await assertFails(leave(env, 'mid', 'L', { members: m, joinCode: 'LLLL2345' }))
    await assertSucceeds(leave(env, 'mid', 'L', { members: m }))
  })
  it('denies reordering members while leaving', async () => {
    await assertFails(leave(env, 'mid', 'L', { members: ['new', 'own'] }))
    await assertFails(leave(env, 'own', 'L', { members: ['new', 'mid'], ownerId: 'new' }))
    await assertSucceeds(leave(env, 'own', 'L', { members: ['mid', 'new'], ownerId: 'mid' }))
  })
  it('denies leaving an archived group and joining one', async () => {
    await assertFails(leave(env, 'own', 'Z', { members: [] }))
    await assertFails(leave(env, 'own', 'Z', { members: [], archived: true }))
    const db = asUser(env, 'ex')
    const b = writeBatch(db)
    b.update(doc(db, 'families/Z'), { members: ['ex'], joinCode: 'LLLL2345' })
    b.update(doc(db, 'users/ex'), { groupIds: ['Z'] })
    await assertFails(b.commit())
  })
  it('denies creating a group that is already archived', async () => {
    const db = asUser(env, 'ex')
    const b = writeBatch(db)
    b.set(doc(db, 'families/N'), {
      ...fam(['ex'], 'NNNN2345'),
      createdAt: serverTimestamp(),
      archived: true,
    })
    b.set(doc(db, 'invites/NNNN2345'), { ...inv('N', 'ex'), createdAt: serverTimestamp() })
    b.update(doc(db, 'users/ex'), { groupIds: ['N'] })
    await assertFails(b.commit())
  })
})
