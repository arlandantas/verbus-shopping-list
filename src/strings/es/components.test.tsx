import { LIST_PATH } from '@/app/paths'
import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { FamilyScreen } from '@/screens/Family/FamilyScreen'
import { CartProgress } from '@/screens/List/CartProgress'
import { setLocale } from '@/strings'

vi.mock('@/screens/List/useItems', () => ({ useItems: () => [] }))
vi.mock('@/data/removeMember', () => ({ removeMember: vi.fn() }))
vi.mock('@/data/leaveGroup', () => ({
  leaveGroup: vi.fn(),
  reconcileGroupLedger: vi.fn(),
}))

const h = vi.hoisted(() => ({ signOut: vi.fn() }))
vi.mock('@/data/auth', () => ({ signOut: h.signOut }))
const fam = vi.hoisted(() => ({
  groups: [{ id: 'f1' }] as { id: string }[],
  setActive: vi.fn(),
  on: true,
  owner: 'u1',
  rename: vi.fn(() => Promise.resolve()),
}))
vi.mock('@/app/AuthProvider', () => ({ useAuth: () => ({ user: { uid: 'u1' } }) }))
vi.mock('@/data/families', () => ({
  MAX_GROUPS_PER_USER: 10,
  createFamily: vi.fn(),
  setRecurringEnabled: vi.fn(() => Promise.resolve()),
  renameFamily: fam.rename,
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
    groups: fam.groups,
    setActiveGroup: fam.setActive,
    family: {
      id: 'f1',
      name: 'Casa',
      ownerId: fam.owner,
      inviteCode: 'ABC123',
      members: ['u1', 'u2'],
      recurringEnabled: fam.on,
    },
  }),
}))

function renderGroup() {
  return render(
    <MemoryRouter initialEntries={['/grupo']}>
      <Routes>
        <Route path="/grupo" element={<FamilyScreen />} />
        <Route path={LIST_PATH} element={<p>lista page</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('S-152 AC3: components render Spanish after setLocale', () => {
  afterEach(() => setLocale('pt-BR'))

  it('List: progress bar reads "3 de 10 en el carrito"', () => {
    setLocale('es')
    const items = Array.from({ length: 10 }, (_, i) => ({ status: i < 3 ? 'bought' : 'pending' }))
    render(<CartProgress items={items} />)
    expect(screen.getByText('3 de 10 en el carrito')).toBeVisible()
    expect(screen.getByRole('progressbar', { name: 'Ítems en el carrito' })).toBeVisible()
  })

  it('Group screen shows Spanish texts', () => {
    setLocale('es')
    renderGroup()
    expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeInTheDocument()
    expect(screen.getByText('2 miembros')).toBeInTheDocument()
    fireEvent.click(screen.getByText('2 miembros'))
    expect(screen.getByRole('list', { name: 'Miembros' })).toBeInTheDocument()
  })
})
