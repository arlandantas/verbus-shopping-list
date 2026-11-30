import { doc, serverTimestamp, writeBatch } from 'firebase/firestore'
import { auth, db } from '@/data/firebase'
import type { Item } from './converters'
import { fireAndForget } from './writeErrors'

/**
 * History off (ADR-0040): one batch, not awaited. Deletes the item and merges its catalog entry
 * (no `recurring`: it stays as is), so the Despensa state derives from catalog + list (ADR-0010).
 */
export function concludeItem(
  familyId: string,
  item: Pick<Item, 'id' | 'name' | 'nameKey' | 'quantity' | 'unit' | 'categoryId'>,
): void {
  const batch = writeBatch(db)
  batch.delete(doc(db, 'families', familyId, 'items', item.id))
  batch.set(
    doc(db, 'families', familyId, 'catalog', item.nameKey),
    {
      name: item.name,
      nameKey: item.nameKey,
      quantity: item.quantity,
      unit: item.unit,
      categoryId: item.categoryId,
      lastUsedAt: serverTimestamp(),
    },
    { merge: true },
  )
  fireAndForget(batch.commit())
}

/** Undo of `concludeItem`: recreates the item with the same id, pending and unpriced (ADR-0040). */
export function restoreItem(
  familyId: string,
  item: Pick<
    Item,
    'id' | 'name' | 'nameKey' | 'quantity' | 'unit' | 'note' | 'categoryId' | 'recurring' | 'tag'
  >,
): void {
  const uid = auth.currentUser?.uid
  if (!uid) throw new Error('not-signed-in')
  const batch = writeBatch(db)
  batch.set(doc(db, 'families', familyId, 'items', item.id), {
    name: item.name,
    nameKey: item.nameKey,
    quantity: item.quantity,
    unit: item.unit,
    note: item.note,
    categoryId: item.categoryId,
    recurring: item.recurring,
    tag: item.tag,
    status: 'pending',
    markedBy: null,
    markedAt: null,
    priceCents: null,
    createdBy: uid,
    createdAt: serverTimestamp(),
  })
  fireAndForget(batch.commit())
}
