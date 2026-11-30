import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { FamilyScreen } from './FamilyScreen'
import { strings } from '@/strings'

vi.mock('@/screens/List/useItems', () => ({ useItems: () => [] }))
vi.mock('@/data/removeMember', () => ({ removeMember: vi.fn() }))
vi.mock('@/data/leaveGroup', () => ({ leaveGroup: vi.fn(), reconcileGroupLedger: vi.fn() }))
const fam = vi.hoisted(() => ({ prices: true }))
vi.mock('@/data/auth', () => ({ signOut: vi.fn() }))
vi.mock('@/app/AuthProvider', () => ({ useAuth: () => ({ user: { uid: 'u1' } }) }))
vi.mock('@/data/families', () => ({
  MAX_GROUPS_PER_USER: 10,
  createFamily: vi.fn(),
  setRecurringEnabled: vi.fn(() => Promise.resolve()),
  setPricesEnabled: vi.fn(() => Promise.resolve()),
  renameFamily: vi.fn(),
  joinFamilyByCode: vi.fn(),
  InviteNotFound: class extends Error {},
  AlreadyMember: class extends Error {},
  GroupLimitReached: class extends Error {},
}))
vi.mock('@/hooks/useOnlineStatus', () => ({ useOnlineStatus: () => true }))
vi.mock('@/hooks/useMemberNames', () => ({ useMemberNames: () => ({ u1: 'Ana' }) }))
vi.mock('@/data/users', () => ({ setUserLocale: vi.fn(() => Promise.resolve()) }))
vi.mock('@/app/FamilyProvider', () => ({
  useFamily: () => ({
    status: 'ready',
    groups: [{ id: 'f1' }],
    setActiveGroup: vi.fn(),
    family: {
      id: 'f1',
      name: 'Casa',
      ownerId: 'u1',
      inviteCode: 'ABC123',
      members: ['u1', 'u2'],
      recurringEnabled: true,
      pricesEnabled: fam.prices,
      historyEnabled: true,
    },
  }),
}))

function renderIt() {
  return render(
    <MemoryRouter initialEntries={['/grupo']}>
      <Routes>
        <Route path="/grupo" element={<FamilyScreen />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('PricesToggle (S-140)', () => {
  beforeEach(() => {
    fam.prices = true
  })
  it('S-140 AC3: create form has the prices switch (default on); off sends false', async () => {
    const { createFamily } = await import('@/data/families')
    vi.mocked(createFamily).mockResolvedValueOnce({ familyId: 'f9', inviteCode: 'X' })
    renderIt()
    fireEvent.click(screen.getByRole('button', { name: strings.groups.createNew }))
    const form = screen.getByLabelText(strings.family.nameLabel).closest('form')!
    const sw = within(form).getByRole('switch', { name: strings.family.prices.label })
    expect(sw).toBeChecked()
    expect(within(form).getByText(strings.family.prices.explain)).toBeInTheDocument()
    fireEvent.click(sw)
    fireEvent.change(screen.getByLabelText(strings.family.nameLabel), { target: { value: 'Sem' } })
    fireEvent.click(screen.getByRole('button', { name: strings.family.create }))
    await waitFor(() =>
      expect(createFamily).toHaveBeenCalledWith('Sem', {
        recurringEnabled: true,
        pricesEnabled: false,
      }),
    )
  })
  it('S-140 AC4: Grupo screen switch reflects the group and toggles optimistically', async () => {
    fam.prices = false
    const { setPricesEnabled } = await import('@/data/families')
    renderIt()
    const sw = screen.getByRole('switch', { name: strings.family.prices.label })
    expect(sw).not.toBeChecked()
    fireEvent.click(sw)
    expect(setPricesEnabled).toHaveBeenCalledWith('f1', true)
  })
})
