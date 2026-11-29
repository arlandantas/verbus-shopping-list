import {
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { fam, inv, leave, prof } from './leaveSupport'
import { asUser, seed, setupEnv } from './support'

// S-136 / ADR-0032: leave a group, archive on last member, shrink the ledger.
let env: RulesTestEnvironment

beforeAll(async () => {
  env = await setupEnv('demo-verbus-leave')
})
afterAll(async () => {
  await env.cleanup()
})

beforeEach(async () => {
  await env.clearFirestore()
  await seed(env, {
    'families/L': fam(['own', 'mid', 'new'], 'LLLL2345', 'own'),
    'families/S': fam(['solo'], 'SSSS2345'),
    'families/B': fam(['own', 'bia'], 'BBBB2345', 'bia'),
    'invites/LLLL2345': inv('L', 'own'),
    'invites/SSSS2345': inv('S', 'solo'),
    'invites/BBBB2345': inv('B', 'bia'),
    'users/own': prof({ groupIds: ['L', 'B'] }),
    'users/mid': prof({ groupIds: ['L'] }),
    'users/new': prof({ groupIds: ['L'] }),
    'users/solo': prof({ groupIds: ['S'] }),
    'users/bia': prof({ groupIds: ['B'] }),
    'users/leg': prof({ familyId: 'S2' }),
    'users/leg2': prof({ familyId: 'L', groupIds: ['L', 'B'] }),
    'families/S2': fam(['leg'], 'TTTT2345'),
    'invites/TTTT2345': inv('S2', 'leg'),
  })
})

describe('S-136 AC1: non-owner leaves', () => {
  it('allows the batch; then reading the family is denied', async () => {
    await assertFails(leave(env, 'mid', 'L', { members: ['own'] }))
    await assertSucceeds(
      leave(env, 'mid', 'L', { members: ['own', 'new'] }, { ledger: { groupIds: [] } }),
    )
    await assertFails(getDoc(doc(asUser(env, 'mid'), 'families/L')))
    await assertSucceeds(getDoc(doc(asUser(env, 'own'), 'families/L')))
  })
})

describe('S-136 AC2: owner leaves with other members', () => {
  it('requires ownerId == members[0] afterwards', async () => {
    const m = ['mid', 'new']
    await assertFails(leave(env, 'own', 'L', { members: m }))
    await assertFails(leave(env, 'own', 'L', { members: m, ownerId: 'own' }))
    await assertFails(leave(env, 'own', 'L', { members: m, ownerId: 'new' }))
    await assertSucceeds(leave(env, 'own', 'L', { members: m, ownerId: 'mid' }))
  })
  it('a non-owner cannot change ownerId while leaving', async () => {
    await assertFails(leave(env, 'mid', 'L', { members: ['own', 'new'], ownerId: 'mid' }))
    await assertFails(leave(env, 'mid', 'L', { members: ['own', 'new'], ownerId: 'new' }))
  })
})

describe('S-136 AC3: last member archives', () => {
  const last = { members: [], archived: true }
  it('needs archived true and the invite deleted in the same batch', async () => {
    await assertFails(leave(env, 'solo', 'S', { members: [] }, { deleteInvite: 'SSSS2345' }))
    await assertFails(
      leave(env, 'solo', 'S', { members: [], archived: false }, { deleteInvite: 'SSSS2345' }),
    )
    await assertFails(
      leave(env, 'solo', 'S', { members: [], archived: 'true' }, { deleteInvite: 'SSSS2345' }),
    )
    await assertFails(leave(env, 'solo', 'S', last))
    await assertSucceeds(
      leave(env, 'solo', 'S', last, { ledger: { groupIds: [] }, deleteInvite: 'SSSS2345' }),
    )
  })
  it('denies archived while members remain', async () => {
    await assertFails(
      leave(
        env,
        'mid',
        'L',
        { members: ['own', 'new'], archived: true },
        { deleteInvite: 'LLLL2345' },
      ),
    )
  })
})

describe('S-136 AC5: ledger shrink', () => {
  const upd = (uid: string, groupIds: unknown) =>
    updateDoc(doc(asUser(env, uid), `users/${uid}`), { groupIds })
  it('isolated: only an id of a group the user no longer belongs to', async () => {
    await assertFails(upd('own', ['B'])) // still a member of L
    await seed(env, { 'families/L': fam(['mid', 'new'], 'LLLL2345', 'mid') })
    await assertFails(upd('own', [])) // two ids
    await assertFails(upd('own', ['B'].concat(['X']))) // swap
    await assertFails(upd('own', ['B', 'L'])) // reorder / still member of B
    await assertSucceeds(upd('own', ['B']))
  })
  it('denies replacing one id with another and reordering', async () => {
    await seed(env, {
      'families/L': fam(['mid', 'new'], 'LLLL2345', 'mid'),
      'users/own': prof({ groupIds: ['L', 'B', 'Q'] }),
      'families/Q': fam(['own'], 'QQQQ2345'),
    })
    await assertFails(upd('own', ['B', 'Q', 'L']))
    await assertFails(upd('own', ['Q', 'B']))
    await assertFails(upd('own', ['B', 'Q', 'Z']))
    await assertSucceeds(upd('own', ['B', 'Q']))
  })
})

describe('S-136 AC6: legacy profile', () => {
  it('leaves with groupIds [] and familyId null; familyId null alone is denied', async () => {
    const db = asUser(env, 'leg')
    await assertFails(updateDoc(doc(db, 'users/leg'), { familyId: null }))
    await assertFails(updateDoc(doc(db, 'users/leg'), { groupIds: [] }))
    await assertSucceeds(
      leave(
        env,
        'leg',
        'S2',
        { members: [], archived: true },
        { ledger: { groupIds: [], familyId: null }, deleteInvite: 'TTTT2345' },
      ),
    )
  })
  it('a profile with groupIds and familyId leaves the familyId group', async () => {
    await seed(env, {
      'families/L': fam(['own', 'leg2'], 'LLLL2345', 'own'),
      'families/B': fam(['leg2', 'bia'], 'BBBB2345', 'bia'),
    })
    // dropping the ledger id but keeping familyId fails validUser (not a member any more)
    await assertFails(
      leave(env, 'leg2', 'L', { members: ['own'] }, { ledger: { groupIds: ['B'] } }),
    )
    await assertSucceeds(
      leave(
        env,
        'leg2',
        'L',
        { members: ['own'] },
        { ledger: { groupIds: ['B'], familyId: null } },
      ),
    )
  })
})
