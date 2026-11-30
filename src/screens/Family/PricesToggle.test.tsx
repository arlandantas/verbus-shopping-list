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
  async function openForm() {
    const { createFamily } = await import('@/data/families')
    vi.mocked(createFamily).mockClear()
    vi.mocked(createFamily).mockResolvedValue({ familyId: 'f9', inviteCode: 'X' })
    renderIt()
    fireEvent.click(screen.getByRole('button', { name: strings.groups.createNew }))
    const form = screen.getByLabelText(strings.family.nameLabel).closest('form')!
    return { createFamily, form }
  }
  async function submit(name: string) {
    fireEvent.change(screen.getByLabelText(strings.family.nameLabel), { target: { value: name } })
    fireEvent.click(screen.getByRole('button', { name: strings.family.create }))
  }
  it('S-173b AC1: form has the features group with three checked switches and the note', async () => {
    const { form } = await openForm()
    const group = within(form).getByRole('group', { name: strings.family.features.title })
    const sws = within(group).getAllByRole('switch')
    expect(sws).toHaveLength(3)
    sws.forEach((s) => expect(s).toBeChecked())
    for (const t of [strings.family.recurring, strings.family.historyToggle, strings.family.prices])
      expect(within(group).getByText(t.explain)).toBeInTheDocument()
    expect(within(form).getByText(strings.family.features.createNote)).toBeInTheDocument()
  })
  it('S-173b AC2: history off disables prices and religar restores the stored value', async () => {
    const { form } = await openForm()
    const hist = within(form).getByRole('switch', { name: strings.family.historyToggle.label })
    const pr = () => within(form).getByRole('switch', { name: strings.family.prices.label })
    fireEvent.click(hist)
    expect(pr()).not.toBeChecked()
    expect(pr()).toBeDisabled()
    expect(within(form).getByText(strings.family.historyToggle.pricesNeedHistory)).toBeVisible()
    fireEvent.click(hist)
    expect(pr()).toBeChecked()
    fireEvent.click(pr())
    fireEvent.click(hist)
    fireEvent.click(hist)
    expect(pr()).not.toBeChecked()
  })
  it('S-173b AC3: create sends the stored state of the three switches', async () => {
    const { createFamily, form } = await openForm()
    fireEvent.click(within(form).getByRole('switch', { name: strings.family.prices.label }))
    fireEvent.click(within(form).getByRole('switch', { name: strings.family.historyToggle.label }))
    fireEvent.click(within(form).getByRole('switch', { name: strings.family.recurring.label }))
    await submit('Sem')
    await waitFor(() =>
      expect(createFamily).toHaveBeenCalledWith('Sem', {
        recurringEnabled: false,
        historyEnabled: false,
        pricesEnabled: false,
      }),
    )
  })
  it('S-173b AC5: Grupo screen groups the rows under the title with the note', () => {
    renderIt()
    const group = screen.getByRole('group', { name: strings.family.features.title })
    expect(within(group).getAllByRole('switch')).toHaveLength(3)
    expect(screen.getByText(strings.family.features.groupNote)).toBeInTheDocument()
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
