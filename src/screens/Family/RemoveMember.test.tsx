import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { FamilyScreen } from './FamilyScreen'
import { strings } from '@/strings'

const h = vi.hoisted(() => ({ remove: vi.fn(), online: true, owner: 'u1' }))
vi.mock('@/screens/List/useItems', () => ({ useItems: () => [] }))
vi.mock('@/data/auth', () => ({ signOut: vi.fn() }))
vi.mock('@/data/leaveGroup', () => ({ leaveGroup: vi.fn() }))
vi.mock('@/data/removeMember', () => ({ removeMember: h.remove }))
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
    forgetGroup: vi.fn(),
    family: {
      id: 'f1',
      name: 'Casa',
      ownerId: h.owner,
      inviteCode: 'ABC123',
      members: ['u1', 'u2'],
      recurringEnabled: true,
    },
  }),
}))

const t = strings.family.leave.remove
const show = () => {
  render(
    <MemoryRouter>
      <FamilyScreen />
    </MemoryRouter>,
  )
  fireEvent.click(screen.getByRole('button', { name: strings.family.members(2) }))
}

beforeEach(() => {
  h.remove.mockReset().mockResolvedValue(undefined)
  h.online = true
  h.owner = 'u1'
})

describe('S-130 AC3: owner removes a member', () => {
  it('owner sees Remover only on other members; confirm removes with a rotate hint', async () => {
    show()
    expect(screen.queryByRole('button', { name: t.action('Ana') })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: t.action('Beto') }))
    const dlg = screen.getByRole('dialog', { name: t.title('Beto') })
    expect(within(dlg).getByText(t.rotateHint)).toBeInTheDocument()
    fireEvent.click(within(dlg).getByRole('button', { name: t.confirm }))
    await waitFor(() => expect(h.remove).toHaveBeenCalledWith('f1', 'u2'))
  })

  it('cancel removes nothing', () => {
    show()
    fireEvent.click(screen.getByRole('button', { name: t.action('Beto') }))
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: strings.family.leave.cancel }),
    )
    expect(h.remove).not.toHaveBeenCalled()
  })

  it('a non-owner sees no remove action', () => {
    h.owner = 'u2'
    show()
    expect(screen.queryByRole('button', { name: /^Remover / })).not.toBeInTheDocument()
  })

  it('offline disables it; an error shows a snackbar', async () => {
    h.online = false
    show()
    expect(screen.getByRole('button', { name: t.action('Beto') })).toBeDisabled()
  })

  it('an error shows a snackbar', async () => {
    h.remove.mockRejectedValue(new Error('x'))
    show()
    fireEvent.click(screen.getByRole('button', { name: t.action('Beto') }))
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: t.confirm }))
    expect(await screen.findByText(t.error)).toBeInTheDocument()
  })
})
