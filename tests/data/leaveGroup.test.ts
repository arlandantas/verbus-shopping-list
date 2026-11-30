import { arrayRemove, doc, getDoc, updateDoc } from 'firebase/firestore'
import { db } from '@/data/firebase'
import {
  createFamily,
  getInvitePreview,
  InviteNotFound,
  joinFamilyByCode,
  watchMyGroups,
} from '@/data/families'
import { leaveGroup, reconcileGroupLedger } from '@/data/leaveGroup'
import { ensureUserProfile } from '@/data/users'
import { clearFirestore, loginAs, logout } from './support'
import { FIRESTORE_URL } from '../support/ports.ts'

beforeEach(async () => {
  await logout()
  await clearFirestore()
})

async function signUp(name: string) {
  const user = await loginAs(name)
  await ensureUserProfile(user)
  return user
}

const familyOf = async (id: string) => (await getDoc(doc(db, 'families', id))).data()
const profileOf = async (uid: string) => (await getDoc(doc(db, 'users', uid))).data()
const myGroups = (uid: string) =>
  new Promise<string[]>((resolve) => {
    const off = watchMyGroups(uid, (g) => {
      off()
      resolve(g.map((x) => x.id))
    })
  })

/** Owner creates a group; each name in `others` joins in order. Leaves the last joiner signed in. */
async function setup(owner: string, others: string[]) {
  const o = await signUp(owner)
  const { familyId, inviteCode } = await createFamily('Casa')
  const uids = [o.uid]
  for (const n of others) {
    await logout()
    uids.push((await signUp(n)).uid)
    await joinFamilyByCode(inviteCode)
  }
  return { familyId, inviteCode, uids }
}

describe('S-137 AC1: non-owner leaves', () => {
  it('drops uid from members and groupIds, keeps ownerId', async () => {
    const { familyId, uids } = await setup('ana', ['bia'])
    await leaveGroup(familyId)
    await logout()
    await loginAs('ana')
    expect((await familyOf(familyId))?.members).toEqual([uids[0]])
    expect((await familyOf(familyId))?.ownerId).toBe(uids[0])
    await logout()
    await loginAs('bia')
    expect((await profileOf(uids[1]))?.groupIds).toEqual([])
    expect(await myGroups(uids[1])).toEqual([])
  })
})

describe('S-137 AC2: owner leaves with others', () => {
  it('ownerId becomes the oldest remaining member', async () => {
    const { familyId, uids } = await setup('ana', ['bia', 'caio'])
    await logout()
    await loginAs('ana')
    await leaveGroup(familyId)
    await logout()
    await loginAs('bia')
    const f = await familyOf(familyId)
    expect(f?.members).toEqual([uids[1], uids[2]])
    expect(f?.ownerId).toBe(uids[1])
  })
})

describe('S-137 AC3: last member archives', () => {
  it('archives, empties members and removes the invite', async () => {
    await signUp('ana')
    const { familyId, inviteCode } = await createFamily('Casa')
    await leaveGroup(familyId)
    const raw = await fetch(
      `${FIRESTORE_URL}/v1/projects/demo-verbus/databases/(default)/documents/families/${familyId}`,
      { headers: { Authorization: 'Bearer owner' } },
    ).then((r) => r.json())
    expect(raw.fields.archived.booleanValue).toBe(true)
    expect(raw.fields.members.arrayValue.values ?? []).toEqual([])
    await expect(getInvitePreview(inviteCode)).rejects.toBeInstanceOf(InviteNotFound)
  })
})

describe('S-137 AC4: legacy profile leaves', () => {
  it('writes groupIds [] and familyId null', async () => {
    const user = await signUp('ana')
    const { familyId } = await createFamily('Casa')
    const res = await fetch(
      `${FIRESTORE_URL}/v1/projects/demo-verbus/databases/(default)/documents/users/${user.uid}`,
      {
        method: 'PATCH',
        headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: {
            displayName: { stringValue: 'X' },
            email: { stringValue: 'ana@example.test' },
            createdAt: { timestampValue: new Date().toISOString() },
            familyId: { stringValue: familyId },
          },
        }),
      },
    )
    expect(res.ok).toBe(true)
    await leaveGroup(familyId)
    expect(await profileOf(user.uid)).toMatchObject({ groupIds: [], familyId: null })
  })
})

describe('S-137 AC5: two members leave one after the other', () => {
  it('both end out and the group is archived (sequential; the SDK has one current user)', async () => {
    const { familyId, uids } = await setup('ana', ['bia'])
    await leaveGroup(familyId)
    await logout()
    await loginAs('ana')
    await leaveGroup(familyId)
    expect(await familyOf(familyId).catch(() => undefined)).toBeUndefined() // unreadable once archived
    expect((await profileOf(uids[0]))?.groupIds).toEqual([])
    await logout()
    await loginAs('bia')
    expect((await profileOf(uids[1]))?.groupIds).toEqual([])
  })
})

describe('S-137 AC6: reconcileGroupLedger', () => {
  it('removes only orphan ids, one per write, keeping order', async () => {
    const bia = await signUp('bia')
    const b = await createFamily('B')
    await logout()
    const ana = await signUp('ana')
    const a = await createFamily('A')
    const c = await joinFamilyByCode(
      (await familyOf(b.familyId).catch(() => undefined))?.inviteCode ?? b.inviteCode,
    )
    const d = await createFamily('D')
    // ana leaves B on the family doc only (as a failed second half of a leave would)
    await updateDoc(doc(db, 'families', b.familyId), { members: arrayRemove(ana.uid) })
    void bia
    await reconcileGroupLedger(ana.uid, [a.familyId, d.familyId])
    expect((await profileOf(ana.uid))?.groupIds).toEqual([a.familyId, d.familyId])
    void c
  })

  it('writes nothing without orphans and skips ids the rules refuse', async () => {
    const user = await signUp('ana')
    const a = await createFamily('A')
    const b = await createFamily('B')
    await reconcileGroupLedger(user.uid, [a.familyId, b.familyId])
    expect((await profileOf(user.uid))?.groupIds).toEqual([a.familyId, b.familyId])
    await reconcileGroupLedger(user.uid, [a.familyId]) // still a member of b: refused, skipped
    expect((await profileOf(user.uid))?.groupIds).toEqual([a.familyId, b.familyId])
  })
})

/** A second SDK instance (named app: own auth state and db) so two users can act at once. */
async function secondClient(name: string) {
  vi.resetModules()
  vi.doMock('@/data/firebase', async () => {
    const { initializeApp } = await import('firebase/app')
    const a = await import('firebase/auth')
    const f = await import('firebase/firestore')
    const { AUTH_URL, FIRESTORE_PORT, HOST } = await import('../support/ports.ts')
    const app = initializeApp({ apiKey: 'k', projectId: 'demo-verbus', appId: 'demo' }, 'second')
    const auth = a.getAuth(app)
    const db = f.getFirestore(app)
    a.connectAuthEmulator(auth, AUTH_URL, { disableWarnings: true })
    f.connectFirestoreEmulator(db, HOST, FIRESTORE_PORT)
    return { app, auth, db }
  })
  const fb = await import('@/data/firebase')
  const lg = await import('@/data/leaveGroup')
  const { signInWithEmailAndPassword } = await import('firebase/auth')
  await signInWithEmailAndPassword(fb.auth, `${name}@example.test`, 'test-password-123')
  vi.doUnmock('@/data/firebase')
  return { leaveGroup: lg.leaveGroup, uid: fb.auth.currentUser?.uid }
}

describe('S-159 AC1: two members leave concurrently', () => {
  it.each([1, 2, 3])('round %i: both out, group archived, no unhandled error', async () => {
    const { familyId, uids } = await setup('ana', ['bia'])
    const b = await secondClient('bia') // own SDK instance, signed in as bia
    expect(b.uid).toBe(uids[1])
    await logout()
    await loginAs('ana')
    const results = await Promise.allSettled([leaveGroup(familyId), b.leaveGroup(familyId)])
    expect(results.map((r) => r.status)).toEqual(['fulfilled', 'fulfilled'])
    const base = `${FIRESTORE_URL}/v1/projects/demo-verbus/databases/(default)/documents`
    const headers = { Authorization: 'Bearer owner' }
    const fam = await fetch(`${base}/families/${familyId}`, { headers }).then((r) => r.json())
    expect(fam.fields.members.arrayValue.values ?? []).toEqual([])
    expect(fam.fields.archived.booleanValue).toBe(true)
    for (const uid of uids) {
      const p = await fetch(`${base}/users/${uid}`, { headers }).then((r) => r.json())
      expect(p.fields.groupIds.arrayValue.values ?? []).toEqual([])
    }
  })
})

describe('S-159 AC2: retry after a real partial failure', () => {
  it('family half already done (member removed), profile still lists it: retry fixes once', async () => {
    const { familyId, uids } = await setup('ana', ['bia', 'caio'])
    // caio (signed in) drops from the family doc only, as a failed second half of a leave would
    await updateDoc(doc(db, 'families', familyId), { members: arrayRemove(uids[2]!) })
    expect((await profileOf(uids[2]!))?.groupIds).toEqual([familyId])
    await leaveGroup(familyId)
    await leaveGroup(familyId) // idempotent: a second retry changes nothing
    expect((await profileOf(uids[2]!))?.groupIds).toEqual([])
    await logout()
    await loginAs('ana')
    const f = await familyOf(familyId)
    expect(f?.members).toEqual([uids[0], uids[1]])
    expect(f?.ownerId).toBe(uids[0])
    expect(f?.archived).toBeFalsy()
  })
})
