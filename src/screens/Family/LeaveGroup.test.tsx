import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { FamilyScreen } from './FamilyScreen'
import { strings } from '@/strings'

const h = vi.hoisted(() => ({
  leave: vi.fn(),
  forget: vi.fn(),
  online: true,
  members: ['u1', 'u2'],
  owner: 'u1',
}))
vi.mock('@/screens/List/useItems', () => ({ useItems: () => [] }))
vi.mock('@/data/auth', () => ({ signOut: vi.fn() }))
vi.mock('@/data/removeMember', () => ({ removeMember: vi.fn() }))
vi.mock('@/data/leaveGroup', () => ({ leaveGroup: h.leave }))
vi.mock('@/app/AuthProvider', () => ({ useAuth: () => ({ user: { uid: 'u1' } }) }))
vi.mock('@/data/families', () => ({
  MAX_GROUPS_PER_USER: 10,
  createFamily: vi.fn(),
  setRecurringEnabled: vi.fn(() => Promise.resolve()),
  renameFamily: vi.fn(),
  joinFamilyByCode: vi.fn(),
  InviteNotFound: class extends Error {},
  AlreadyMember: class extends Error {},
  GroupLimitReached: class extends Error {},
}))
vi.mock('@/hooks/useOnlineStatus', () => ({ useOnlineStatus: () => h.online }))
vi.mock('@/hooks/useMemberNames', () => ({ useMemberNames: () => ({ u1: 'Ana', u2: 'Beto' }) }))
vi.mock('@/data/users', () => ({ setUserLocale: vi.fn(() => Promise.resolve()) }))
vi.mock('@/app/FamilyProvider', () => ({
  useFamily: () => ({
    status: 'ready',
    groups: [{ id: 'f1' }],
    setActiveGroup: vi.fn(),
    forgetGroup: h.forget,
    family: {
      id: 'f1',
      name: 'Casa',
      ownerId: h.owner,
      inviteCode: 'ABC123',
      members: h.members,
      recurringEnabled: true,
    },
  }),
}))

const t = strings.family.leave
const open = () => {
  render(
    <MemoryRouter>
      <FamilyScreen />
    </MemoryRouter>,
  )
  fireEvent.click(screen.getByRole('button', { name: t.row }))
  return screen.getByRole('dialog', { name: t.title })
}

beforeEach(() => {
  h.leave.mockReset().mockResolvedValue(undefined)
  h.forget.mockClear()
  h.online = true
  h.members = ['u1', 'u2']
  h.owner = 'u1'
})

describe('S-138 leave group', () => {
  it('AC1: cancel does not leave; confirm leaves the active group', async () => {
    const dlg = open()
    fireEvent.click(within(dlg).getByRole('button', { name: t.cancel }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(h.leave).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: t.row }))
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: t.confirm }))
    await waitFor(() => expect(h.leave).toHaveBeenCalledWith('f1'))
    await waitFor(() => expect(h.forget).toHaveBeenCalledWith('f1'))
  })

  it('AC2: owner is told ownership goes to the oldest member by name', () => {
    const dlg = open()
    expect(within(dlg).getByText(t.others)).toBeInTheDocument()
    expect(within(dlg).getByText(t.ownerHandover('Beto'))).toBeInTheDocument()
  })

  it('AC2: a non-owner gets no handover notice', () => {
    h.owner = 'u2'
    const dlg = open()
    expect(within(dlg).getByText(t.others)).toBeInTheDocument()
    expect(within(dlg).queryByText(/posse/)).not.toBeInTheDocument()
  })

  it('AC3: the only member is warned the group will be archived', () => {
    h.members = ['u1']
    const dlg = open()
    expect(within(dlg).getByText(t.lastMember)).toBeInTheDocument()
    expect(within(dlg).queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('AC4: offline disables the button with an explanation', () => {
    h.online = false
    render(
      <MemoryRouter>
        <FamilyScreen />
      </MemoryRouter>,
    )
    expect(screen.getByRole('button', { name: t.row })).toBeDisabled()
    expect(screen.getByText(t.offline)).toBeInTheDocument()
  })

  it('AC4: an error shows a snackbar and keeps the screen', async () => {
    h.leave.mockRejectedValue(new Error('boom'))
    open()
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: t.confirm }))
    expect(await screen.findByText(t.error)).toBeInTheDocument()
    expect(h.forget).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: t.row })).toBeInTheDocument()
  })
})
