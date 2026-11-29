import { doc, getDoc, waitForPendingWrites } from 'firebase/firestore'
import { db } from '@/data/firebase'
import { userConverter } from '@/data/converters'
import { ensureUserProfile, setUserLocale } from '@/data/users'
import { clearFirestore, loginAs, logout } from './support'

beforeEach(async () => {
  await logout()
  await clearFirestore()
})

const raw = async (uid: string) => (await getDoc(doc(db, 'users', uid))).data()
const conv = async (uid: string) =>
  (await getDoc(doc(db, 'users', uid).withConverter(userConverter))).data()

describe('S-153 users.locale', () => {
  it('AC1: setUserLocale writes only locale; converter reads it (absent/invalid -> null)', async () => {
    const u = await loginAs('ana')
    await ensureUserProfile(u)
    expect((await conv(u.uid))?.locale).toBeNull()
    const before = await raw(u.uid)
    await setUserLocale(u.uid, 'en')
    await waitForPendingWrites(db)
    const after = await raw(u.uid)
    expect(after).toEqual({ ...before, locale: 'en' })
    expect((await conv(u.uid))?.locale).toBe('en')
    await setUserLocale(u.uid, null)
    await waitForPendingWrites(db)
    expect((await conv(u.uid))?.locale).toBeNull()
  })

  it('AC2: ensureUserProfile does not write or erase locale', async () => {
    const u = await loginAs('caio')
    await ensureUserProfile(u)
    expect(await raw(u.uid)).not.toHaveProperty('locale')
    await setUserLocale(u.uid, 'es')
    await waitForPendingWrites(db)
    await ensureUserProfile(u)
    expect((await raw(u.uid))?.locale).toBe('es')
  })
})
