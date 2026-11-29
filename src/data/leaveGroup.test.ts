import { beforeEach, describe, expect, it, vi } from 'vitest'

const m = vi.hoisted(() => ({
  commit: vi.fn(),
  update: vi.fn(),
  del: vi.fn(),
  getServer: vi.fn(),
}))
vi.mock('@/data/firebase', () => ({ auth: { currentUser: { uid: 'u1' } }, db: {} }))
vi.mock('firebase/firestore', () => ({
  arrayRemove: vi.fn(),
  doc: vi.fn((_db: unknown, col: string, id: string) => ({ col, id })),
  getDoc: vi.fn(async () => ({ data: () => ({ groupIds: ['f1', 'f2'] }) })),
  getDocFromServer: m.getServer,
  updateDoc: vi.fn(),
  writeBatch: vi.fn(() => ({ update: m.update, delete: m.del, commit: m.commit })),
}))

import { LeaveOffline, leaveGroup } from './leaveGroup'

const family = (members: string[]) => ({
  exists: () => true,
  data: () => ({ members, ownerId: 'u1', inviteCode: 'ABC' }),
})
const denied = { code: 'permission-denied' }

beforeEach(() => vi.clearAllMocks())

describe('S-137 AC7: leaveGroup offline', () => {
  it('rejects with the typed offline error without writing', async () => {
    m.getServer.mockRejectedValue({ code: 'unavailable' })
    await expect(leaveGroup('f1')).rejects.toBeInstanceOf(LeaveOffline)
    expect(m.commit).not.toHaveBeenCalled()
  })
})

describe('S-137 AC5: retry', () => {
  it('rereads after a denied commit and stops after the second attempt succeeds', async () => {
    m.getServer.mockResolvedValueOnce(family(['u1', 'u2'])).mockResolvedValueOnce(family(['u1']))
    m.commit.mockRejectedValueOnce(denied).mockResolvedValueOnce(undefined)
    await leaveGroup('f1')
    expect(m.getServer).toHaveBeenCalledTimes(2)
    expect(m.commit).toHaveBeenCalledTimes(2)
    expect(m.del).toHaveBeenCalledTimes(1) // second attempt: last member, invite deleted
  })

  it('gives up after 2 attempts', async () => {
    m.getServer.mockResolvedValue(family(['u1', 'u2']))
    m.commit.mockRejectedValue(denied)
    await expect(leaveGroup('f1')).rejects.toBe(denied)
    expect(m.commit).toHaveBeenCalledTimes(2)
  })

  it('already out (read denied): only the profile is written', async () => {
    m.getServer.mockRejectedValue(denied)
    m.commit.mockResolvedValue(undefined)
    await leaveGroup('f1')
    expect(m.update).toHaveBeenCalledTimes(1)
    expect(m.update.mock.calls[0][0]).toMatchObject({ col: 'users' })
    expect(m.update.mock.calls[0][1]).toEqual({ groupIds: ['f2'] })
    expect(m.del).not.toHaveBeenCalled()
  })
})
