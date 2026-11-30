import { collection, doc, getDocs, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from '@/data/firebase'
import { addItem } from '@/data/items'
import { setItemTag } from '@/data/items'
import { concludeItem, restoreItem } from '@/data/conclude'
import { auth } from '@/data/firebase'
import { clearFirestore, logout } from './support'
import { catDoc, flush, itemDoc, setup } from './itemsSupport'

beforeEach(async () => {
  await logout()
  await clearFirestore()
})

const base = (id: string, over = {}) => ({
  id,
  name: 'Arroz',
  nameKey: 'arroz',
  quantity: 2,
  unit: 'kg' as const,
  categoryId: null,
  ...over,
})

describe('S-170 AC3: concludeItem', () => {
  it('removes the item, merges the catalog and keeps recurring; no history writes', async () => {
    const { familyId } = await setup()
    const id = addItem(familyId, { name: 'Arroz', quantity: 2, unit: 'kg', recurring: true })
    await flush()
    const before = (await catDoc(familyId, 'arroz'))!
    concludeItem(familyId, base(id))
    await flush()
    expect(await itemDoc(familyId, id)).toBeUndefined()
    const after = (await catDoc(familyId, 'arroz'))!
    expect(after).toMatchObject({ name: 'Arroz', quantity: 2, unit: 'kg', recurring: true })
    expect(after.lastUsedAt.toMillis()).toBeGreaterThanOrEqual(before.lastUsedAt.toMillis())
    for (const c of ['purchases', 'purchaseLines', 'cycles']) {
      expect((await getDocs(collection(db, 'families', familyId, c))).size).toBe(0)
    }
  })
})

describe('S-170 AC4: legacy item without catalog entry', () => {
  it('creates the entry without recurring', async () => {
    const { familyId } = await setup()
    // Legacy: item written alone, never had a catalog entry.
    const ref = doc(collection(db, 'families', familyId, 'items'))
    await setDoc(ref, {
      name: 'Arroz',
      nameKey: 'arroz',
      quantity: 2,
      unit: 'kg',
      note: null,
      categoryId: null,
      recurring: false,
      status: 'pending',
      markedBy: null,
      markedAt: null,
      priceCents: null,
      createdBy: auth.currentUser!.uid,
      createdAt: serverTimestamp(),
    })
    const id = ref.id
    expect(await catDoc(familyId, 'arroz')).toBeUndefined()
    concludeItem(familyId, base(id))
    await flush()
    const entry = (await catDoc(familyId, 'arroz'))!
    expect(entry).toMatchObject({ name: 'Arroz', quantity: 2, unit: 'kg' })
    expect('recurring' in entry).toBe(false)
  })
})

describe('S-170 AC5: restoreItem', () => {
  it('recreates the same id as pending with current user as creator', async () => {
    const { familyId, user } = await setup()
    const id = addItem(familyId, { name: 'Arroz', quantity: 2, unit: 'kg', recurring: true })
    setItemTag(familyId, id, 'urgent')
    await flush()
    const copy = (await itemDoc(familyId, id))!
    concludeItem(familyId, base(id))
    await flush()
    restoreItem(familyId, {
      ...base(id),
      note: copy.note,
      recurring: true,
      tag: 'urgent',
    })
    await flush()
    const back = (await itemDoc(familyId, id))!
    expect(back).toMatchObject({
      name: 'Arroz',
      nameKey: 'arroz',
      quantity: 2,
      unit: 'kg',
      note: null,
      recurring: true,
      tag: 'urgent',
      status: 'pending',
      markedBy: null,
      markedAt: null,
      priceCents: null,
      createdBy: user.uid,
    })
    expect(auth.currentUser?.uid).toBe(user.uid)
  })
})
