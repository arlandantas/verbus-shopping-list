import {
  arrayRemove,
  doc,
  getDoc,
  getDocFromServer,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import { auth, db } from '@/data/firebase'

/** Leaving needs a connection (ADR-0032/ADR-0004): nothing was written. */
export class LeaveOffline extends Error {
  constructor() {
    super('offline')
    this.name = 'LeaveOffline'
  }
}

const MAX_ATTEMPTS = 2

const codeOf = (e: unknown) => (e as { code?: string } | null)?.code

/** Ledger (ADR-0024): groupIds, else the legacy familyId, else empty. */
function ledgerOf(data: Record<string, unknown> | undefined): string[] {
  if (Array.isArray(data?.groupIds)) return data.groupIds as string[]
  return typeof data?.familyId === 'string' ? [data.familyId] : []
}

/** Profile patch without `id`; a legacy profile (no groupIds) also clears familyId. */
function ledgerPatch(data: Record<string, unknown> | undefined, id: string) {
  const patch: Record<string, unknown> = { groupIds: ledgerOf(data).filter((x) => x !== id) }
  if (!Array.isArray(data?.groupIds) && data?.familyId === id) patch.familyId = null
  return patch
}

/**
 * One batch (no transaction, ADR-0004): leave, hand over ownership or archive (last member).
 * Reads the group from the server first; a denied write (race, stale owner/members) rereads and
 * retries, at most MAX_ATTEMPTS times. Rejects with LeaveOffline when offline.
 */
export async function leaveGroup(familyId: string): Promise<void> {
  const uid = auth.currentUser?.uid
  if (!uid) throw new Error('not-signed-in')
  const familyRef = doc(db, 'families', familyId)
  const userRef = doc(db, 'users', uid)
  for (let attempt = 1; ; attempt++) {
    let family
    try {
      family = await getDocFromServer(familyRef)
    } catch (e) {
      if (codeOf(e) === 'unavailable') throw new LeaveOffline()
      if (codeOf(e) !== 'permission-denied') throw e
      family = null // no longer a member: only the profile is left to fix
    }
    const profile = await getDoc(userRef)
    const batch = writeBatch(db)
    const data = family?.exists() ? family.data() : undefined
    const members: string[] = data?.members ?? []
    if (data && members.includes(uid)) {
      const rest = members.filter((m) => m !== uid)
      batch.update(familyRef, {
        members: arrayRemove(uid),
        ...(rest.length === 0
          ? { archived: true }
          : data.ownerId === uid
            ? { ownerId: rest[0] }
            : {}),
      })
      if (rest.length === 0 && data.inviteCode) batch.delete(doc(db, 'invites', data.inviteCode))
    }
    batch.update(userRef, ledgerPatch(profile.data(), familyId))
    try {
      await batch.commit()
      return
    } catch (e) {
      if (codeOf(e) === 'unavailable') throw new LeaveOffline()
      if (attempt >= MAX_ATTEMPTS || codeOf(e) !== 'permission-denied') throw e
    }
  }
}

/**
 * Removes from the profile ledger every id that is not in `myGroupIds` (the array-contains query),
 * one id per write (rules, ADR-0032). A refused id is skipped so the rest still go through.
 */
export async function reconcileGroupLedger(uid: string, myGroupIds: string[]): Promise<void> {
  const userRef = doc(db, 'users', uid)
  const data = (await getDoc(userRef)).data()
  const orphans = ledgerOf(data).filter((id) => !myGroupIds.includes(id))
  let current = data
  for (const id of orphans) {
    const patch = ledgerPatch(current, id)
    try {
      await updateDoc(userRef, patch)
      current = { ...current, ...patch }
    } catch (e) {
      console.warn('ledger reconcile skipped', id, e)
    }
  }
}
