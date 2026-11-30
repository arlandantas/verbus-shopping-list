import '@testing-library/jest-dom/vitest'
import { act, render, screen } from '@testing-library/react'
import { FamilyProvider, useFamily } from '@/app/FamilyProvider'
import type { Family, UserProfile } from '@/data/converters'
import { getLocale, setLocale, subscribeLocale } from '@/strings'

let emitUser: (u: UserProfile | null) => void = () => undefined
let emitGroups: (g: Family[], meta?: { fromServer: boolean; ids: string[] }) => void = () =>
  undefined
let failGroups: () => void = () => undefined
const watchMyGroups = vi.fn()
const unsubscribeGroups = vi.fn()
const ensureMemberProfile = vi.fn()
const reconcile = vi.fn(() => Promise.resolve())

vi.mock('@/app/AuthProvider', () => ({
  useAuth: () => ({ status: 'signedIn', user: { uid: 'u1', displayName: 'A', email: 'a@b.co' } }),
}))
vi.mock('@/data/users', () => ({
  watchUser: (_uid: string, cb: (u: UserProfile | null) => void) => {
    emitUser = cb
    return () => undefined
  },
}))
vi.mock('@/data/members', () => ({
  ensureMemberProfile: (...args: unknown[]) => ensureMemberProfile(...args),
}))
vi.mock('@/data/leaveGroup', () => ({
  reconcileGroupLedger: (...args: unknown[]) =>
    (reconcile as (...a: unknown[]) => unknown)(...args),
}))
vi.mock('@/data/families', () => ({
  watchMyGroups: (
    uid: string,
    cb: (g: Family[], meta?: { fromServer: boolean; ids: string[] }) => void,
    onError?: () => void,
  ) => {
    watchMyGroups(uid)
    emitGroups = cb
    failGroups = onError ?? (() => undefined)
    return unsubscribeGroups
  },
}))

function Probe() {
  const state = useFamily()
  return (
    <>
      <p>{`${state.status}:${state.family?.id ?? '-'}`}</p>
      <p>{`groups:${state.groups.map((g) => g.id).join(',')}`}</p>
      <button onClick={() => state.setActiveGroup('g2')}>switch-g2</button>
      <button onClick={() => state.setActiveGroup('g1')}>switch-g1</button>
      <button onClick={() => state.forgetGroup('g2')}>forget-g2</button>
      {state.status === 'error' && <button onClick={state.retry}>retry</button>}
    </>
  )
}

const profile = (familyId: string | null = null): UserProfile => ({
  displayName: 'Ana',
  email: 'a@b.co',
  familyId,
  locale: null,
  createdAt: new Date(),
})
const group = (id: string, age = 0): Family => ({
  id,
  name: id,
  members: ['u1'],
  ownerId: 'u1',
  inviteCode: 'ABCD2345',
  recurringEnabled: true,
  pricesEnabled: true,
  historyEnabled: true,
  createdAt: new Date(2026, 0, 1 + age),
})

function setup(user: UserProfile | null, groups: Family[]) {
  render(
    <FamilyProvider>
      <Probe />
    </FamilyProvider>,
  )
  act(() => emitUser(user))
  act(() => emitGroups(groups))
}

beforeEach(() => {
  localStorage.clear()
  ensureMemberProfile.mockClear()
  reconcile.mockClear()
})

describe('FamilyProvider', () => {
  it('S-089 AC1: loading, then none with zero groups, ready with one', () => {
    render(
      <FamilyProvider>
        <Probe />
      </FamilyProvider>,
    )
    expect(screen.getByText('loading:-')).toBeInTheDocument()
    act(() => emitUser(profile()))
    act(() => emitGroups([]))
    expect(screen.getByText('none:-')).toBeInTheDocument()
    act(() => emitGroups([group('g1')]))
    expect(screen.getByText('ready:g1')).toBeInTheDocument()
    expect(watchMyGroups).toHaveBeenCalledWith('u1')
  })

  it('S-089 AC2: picks stored group, else legacy familyId, else the oldest', () => {
    localStorage.setItem('activeGroup:u1', 'g2')
    setup(profile('g3'), [group('g1', 0), group('g2', 1), group('g3', 2)])
    expect(screen.getByText('ready:g2')).toBeInTheDocument()
    expect(screen.getByText('groups:g1,g2,g3')).toBeInTheDocument()
  })

  it('S-089 AC2: legacy familyId when nothing stored', () => {
    setup(profile('g3'), [group('g1', 0), group('g3', 2)])
    expect(screen.getByText('ready:g3')).toBeInTheDocument()
  })

  it('S-089 AC2: oldest group when no stored nor legacy match', () => {
    setup(profile(null), [group('g1', 0), group('g2', 1)])
    expect(screen.getByText('ready:g1')).toBeInTheDocument()
  })

  it('S-089 AC3: setActiveGroup switches, persists per uid', () => {
    setup(profile(), [group('g1', 0), group('g2', 1)])
    act(() => screen.getByText('switch-g2').click())
    expect(screen.getByText('ready:g2')).toBeInTheDocument()
    expect(localStorage.getItem('activeGroup:u1')).toBe('g2')
  })

  it('S-089 AC4: runs ensureMemberProfile once per group', () => {
    setup(profile(), [group('g1', 0), group('g2', 1)])
    expect(ensureMemberProfile).toHaveBeenCalledWith('g1', 'u1', 'Ana')
    act(() => screen.getByText('switch-g2').click())
    expect(ensureMemberProfile).toHaveBeenCalledWith('g2', 'u1', 'Ana')
    act(() => screen.getByText('switch-g1').click())
    expect(ensureMemberProfile).toHaveBeenCalledTimes(2)
  })

  it('S-089: switching keeps one groups listener, which is released on unmount', () => {
    watchMyGroups.mockClear()
    unsubscribeGroups.mockClear()
    const { unmount } = render(
      <FamilyProvider>
        <Probe />
      </FamilyProvider>,
    )
    act(() => emitUser(profile()))
    act(() => emitGroups([group('g1', 0), group('g2', 1)]))
    act(() => screen.getByText('switch-g2').click())
    expect(watchMyGroups).toHaveBeenCalledTimes(1)
    expect(unsubscribeGroups).not.toHaveBeenCalled()
    unmount()
    expect(unsubscribeGroups).toHaveBeenCalledTimes(1)
  })

  it('S-089 AC5: a stored group that vanished falls back without error', () => {
    localStorage.setItem('activeGroup:u1', 'gone')
    setup(profile(), [group('g1', 0), group('g2', 1)])
    expect(screen.getByText('ready:g1')).toBeInTheDocument()
  })

  it('exposes an error state when the groups watch fails, and retry resubscribes', () => {
    watchMyGroups.mockClear()
    render(
      <FamilyProvider>
        <Probe />
      </FamilyProvider>,
    )
    act(() => failGroups())
    expect(screen.getByText('error:-')).toBeInTheDocument()
    act(() => screen.getByText('retry').click())
    expect(watchMyGroups).toHaveBeenCalledTimes(2)
    expect(screen.getByText('loading:-')).toBeInTheDocument()
  })

  it('S-138 AC5: forgetting the left group moves to the next and clears the stored key', () => {
    localStorage.setItem('activeGroup:u1', 'g2')
    setup(profile(), [group('g1', 0), group('g2', 1)])
    expect(screen.getByText('ready:g2')).toBeInTheDocument()
    act(() => screen.getByText('forget-g2').click())
    act(() => emitGroups([group('g1', 0)]))
    expect(screen.getByText('ready:g1')).toBeInTheDocument()
    expect(localStorage.getItem('activeGroup:u1')).toBeNull()
    act(() => emitGroups([]))
    expect(screen.getByText('none:-')).toBeInTheDocument()
  })

  it('S-138 AC6: reconciles once per session, only from a server snapshot', () => {
    setup(profile(), [group('g1')])
    expect(reconcile).not.toHaveBeenCalled()
    act(() => emitGroups([group('g1')], { fromServer: false, ids: ['g1'] }))
    expect(reconcile).not.toHaveBeenCalled()
    act(() => emitGroups([group('g1')], { fromServer: true, ids: ['g1'] }))
    act(() => emitGroups([group('g1')], { fromServer: true, ids: ['g1'] }))
    expect(reconcile).toHaveBeenCalledTimes(1)
    expect(reconcile).toHaveBeenCalledWith('u1', ['g1'])
  })

  it('S-153 AC5: profile locale is applied and cached; automatic clears cache and follows browser', () => {
    vi.stubGlobal('navigator', { languages: ['es-AR'] })
    localStorage.setItem('ns-locale', 'en')
    setLocale('en')
    setup({ ...profile(), locale: 'es' }, [group('g1')])
    expect(getLocale()).toBe('es')
    expect(localStorage.getItem('ns-locale')).toBe('es')
    act(() => emitUser({ ...profile(), locale: 'en' }))
    expect(getLocale()).toBe('en')
    expect(localStorage.getItem('ns-locale')).toBe('en')
    act(() => emitUser({ ...profile(), locale: null }))
    expect(localStorage.getItem('ns-locale')).toBeNull()
    expect(getLocale()).toBe('es')
    vi.unstubAllGlobals()
  })

  it('S-153 AC5: does not call setLocale when the profile locale is already active', () => {
    setLocale('en')
    const spy = vi.fn()
    const unsub = subscribeLocale(spy)
    setup({ ...profile(), locale: 'en' }, [group('g1')])
    expect(spy).not.toHaveBeenCalled()
    unsub()
  })
})
