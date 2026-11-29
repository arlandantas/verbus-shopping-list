import { doc, getDoc } from 'firebase/firestore'
import { db } from '@/data/firebase'
import { createFamily, joinFamilyByCode, watchMyGroups } from '@/data/families'
import { reconcileGroupLedger } from '@/data/leaveGroup'
import { removeMember } from '@/data/removeMember'
import { ensureUserProfile } from '@/data/users'
import { clearFirestore, loginAs, logout } from './support'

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

describe('S-130 AC2: owner removes a member', () => {
  it('removed loses access at once, reconciles groupIds later, name stays in history', async () => {
    const ana = await signUp('ana')
    const { familyId, inviteCode } = await createFamily('Casa')
    await logout()
    const bia = await signUp('bia')
    await joinFamilyByCode(inviteCode)
    await logout()
    await loginAs('ana')
    await removeMember(familyId, bia.uid)
    expect((await familyOf(familyId))?.members).toEqual([ana.uid])
    expect((await familyOf(familyId))?.ownerId).toBe(ana.uid)
    await logout()
    await loginAs('bia')
    expect(await familyOf(familyId).catch(() => 'denied')).toBe('denied')
    expect(await myGroups(bia.uid)).toEqual([])
    expect((await profileOf(bia.uid))?.groupIds).toEqual([familyId])
    await reconcileGroupLedger(bia.uid, [])
    expect((await profileOf(bia.uid))?.groupIds).toEqual([])
    await logout()
    await loginAs('ana')
    expect((await getDoc(doc(db, 'families', familyId, 'members', bia.uid))).exists()).toBe(true)
  })

  it('a non-owner cannot remove someone', async () => {
    const ana = await signUp('ana')
    const { familyId, inviteCode } = await createFamily('Casa')
    await logout()
    await signUp('bia')
    await joinFamilyByCode(inviteCode)
    await expect(removeMember(familyId, ana.uid)).rejects.toMatchObject({
      code: 'permission-denied',
    })
  })
})
