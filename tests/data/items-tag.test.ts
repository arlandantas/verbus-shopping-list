import { disableNetwork, enableNetwork } from 'firebase/firestore'
import { db } from '@/data/firebase'
import { addItem, addItems, setItemPrice, setItemStatus, setItemTag } from '@/data/items'
import { checkout } from '@/data/checkout'
import { clearFirestore, logout } from './support'
import { flush, itemDoc, setup } from './itemsSupport'
import { collection, getDocs } from 'firebase/firestore'

beforeEach(async () => {
  await logout()
  await clearFirestore()
})

describe('S-147 AC3: setItemTag writes only tag', () => {
  it('sets then clears with null, other fields untouched', async () => {
    const { familyId } = await setup()
    const id = addItem(familyId, { name: 'Arroz', quantity: 1, unit: 'un' })
    await flush()
    setItemStatus(familyId, id, 'bought')
    setItemPrice(familyId, id, 990)
    await flush()
    const before = await itemDoc(familyId, id)
    setItemTag(familyId, id, 'urgent')
    await flush()
    expect(await itemDoc(familyId, id)).toEqual({ ...before, tag: 'urgent' })
    setItemTag(familyId, id, null)
    await flush()
    expect(await itemDoc(familyId, id)).toEqual({ ...before, tag: null })
  })
})

describe('S-147 AC4: creation and checkout never write tag', () => {
  it('addItem / addItems omit the key', async () => {
    const { familyId } = await setup()
    const one = addItem(familyId, { name: 'Arroz', quantity: 1, unit: 'un' })
    const [two] = addItems(familyId, [{ name: 'Feijão', quantity: 1, unit: 'un' }])
    await flush()
    expect(await itemDoc(familyId, one)).not.toHaveProperty('tag')
    expect(await itemDoc(familyId, two!)).not.toHaveProperty('tag')
  })

  it('purchaseLines have no tag even for a tagged item', async () => {
    const { familyId } = await setup()
    const id = addItem(familyId, { name: 'Arroz', quantity: 1, unit: 'un' })
    await flush()
    setItemTag(familyId, id, 'essential')
    setItemStatus(familyId, id, 'bought')
    await flush()
    const bought = await itemDoc(familyId, id)
    checkout(familyId, [{ ...(bought as object), id } as never], { market: null, categories: [] })
    await flush()
    const lines = await getDocs(collection(db, 'families', familyId, 'purchaseLines'))
    expect(lines.size).toBe(1)
    expect(lines.docs[0]!.data()).not.toHaveProperty('tag')
  })
})

describe('S-147 AC5: offline', () => {
  it('setItemTag offline does not block and syncs after reconnect', async () => {
    const { familyId } = await setup()
    const id = addItem(familyId, { name: 'Arroz', quantity: 1, unit: 'un' })
    await flush()
    await disableNetwork(db)
    expect(setItemTag(familyId, id, 'wish')).toBeUndefined()
    expect(await itemDoc(familyId, id)).toMatchObject({ tag: 'wish' })
    await enableNetwork(db)
    await flush()
    expect(await itemDoc(familyId, id)).toMatchObject({ tag: 'wish' })
  })
})
