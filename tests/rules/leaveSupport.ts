import type { RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { deleteDoc, doc, writeBatch } from 'firebase/firestore'
import { asUser } from './support'

export const now = () => new Date()
export const fam = (members: string[], code: string, owner = members[0], extra = {}) => ({
  name: 'G',
  members,
  ownerId: owner,
  inviteCode: code,
  createdAt: now(),
  ...extra,
})
export const inv = (familyId: string, createdBy: string) => ({
  familyId,
  familyName: 'G',
  createdBy,
  createdAt: now(),
})
export const prof = (extra: Record<string, unknown>) => ({
  displayName: 'U',
  email: '',
  createdAt: now(),
  ...extra,
})

/** Client leave batch: family patch + (optional) profile ledger + (optional) invite delete. */
export const leave = (
  env: RulesTestEnvironment,
  uid: string,
  familyId: string,
  patch: Record<string, unknown>,
  opts: { ledger?: Record<string, unknown>; deleteInvite?: string } = {},
) => {
  const db = asUser(env, uid)
  const b = writeBatch(db)
  b.update(doc(db, `families/${familyId}`), patch)
  if (opts.ledger) b.update(doc(db, `users/${uid}`), opts.ledger)
  if (opts.deleteInvite) b.delete(doc(db, `invites/${opts.deleteInvite}`))
  return b.commit()
}

export const delInvite = (env: RulesTestEnvironment, uid: string, code: string) =>
  deleteDoc(doc(asUser(env, uid), `invites/${code}`))
