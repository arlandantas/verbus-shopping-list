import { arrayRemove, doc, updateDoc } from 'firebase/firestore'
import { db } from '@/data/firebase'

/**
 * Owner removes another member (S-130, ADR-0032): only `members` changes. The removed user loses
 * access at once; their own `groupIds` is cleaned by reconcileGroupLedger on their next app open.
 * Needs a connection (the UI disables the action offline).
 */
export function removeMember(familyId: string, uid: string): Promise<void> {
  return updateDoc(doc(db, 'families', familyId), { members: arrayRemove(uid) })
}
