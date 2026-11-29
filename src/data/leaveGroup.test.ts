import { describe, expect, it, vi } from 'vitest'

const commit = vi.fn()
vi.mock('@/data/firebase', () => ({ auth: { currentUser: { uid: 'u1' } }, db: {} }))
vi.mock('firebase/firestore', () => ({
  arrayRemove: vi.fn(),
  doc: vi.fn(() => ({})),
  getDoc: vi.fn(),
  getDocFromServer: vi.fn().mockRejectedValue({ code: 'unavailable' }),
  updateDoc: vi.fn(),
  writeBatch: vi.fn(() => ({ update: vi.fn(), delete: vi.fn(), commit })),
}))

import { LeaveOffline, leaveGroup } from './leaveGroup'

describe('S-137 AC7: leaveGroup offline', () => {
  it('rejects with the typed offline error without writing', async () => {
    await expect(leaveGroup('f1')).rejects.toBeInstanceOf(LeaveOffline)
    expect(commit).not.toHaveBeenCalled()
  })
})
