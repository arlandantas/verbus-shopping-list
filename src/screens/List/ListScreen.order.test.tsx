import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { strings } from '@/strings'
import { ListScreen } from './ListScreen'

const navigateMock = vi.hoisted(() => vi.fn())
const itemsState = vi.hoisted(() => ({ items: [] as unknown[] }))
const groupsState = vi.hoisted(() => ({ groups: [{ id: 'f1', name: 'Casa' }] }))
vi.mock('react-router', async (orig) => ({
  ...(await orig<typeof import('react-router')>()),
  useNavigate: () => navigateMock,
}))
vi.mock('@/data/conclude', () => ({ concludeItem: vi.fn(), restoreItem: vi.fn() }))
vi.mock('@/data/items', () => ({
  addItem: vi.fn(),
  toggleItemStatus: vi.fn(),
  setItemStatus: vi.fn(),
}))
vi.mock('@/app/FamilyProvider', () => ({
  useFamily: () => ({
    family: { id: 'f1', name: 'Casa' },
    groups: groupsState.groups,
    setActiveGroup: vi.fn(),
  }),
}))
vi.mock('@/app/AuthProvider', () => ({ useAuth: () => ({ user: { uid: 'u1' } }) }))
vi.mock('@/hooks/useMemberNames', () => ({ useMemberNames: () => ({}) }))
vi.mock('@/hooks/useHistory', () => ({ usePurchases: () => [{ id: 'p1' }] }))
vi.mock('./useItems', () => ({ useItems: () => itemsState.items }))
vi.mock('@/hooks/useCategories', () => ({ useCategories: () => [] }))

vi.mock('./useCatalog', () => ({ useCatalog: () => [] }))
vi.mock('./AddItemBar', () => ({ AddItemBar: () => null }))

beforeEach(() => window.localStorage.clear())
afterEach(() => {
  itemsState.items = []
  delete (navigator as { vibrate?: unknown }).vibrate
})
const renderIt = () =>
  render(
    <MemoryRouter>
      <ListScreen />
    </MemoryRouter>,
  )
const mk = (id: string, name: string, over: Record<string, unknown> = {}) => ({
  id,
  name,
  nameKey: name,
  quantity: 1,
  unit: 'un',
  note: null,
  status: 'pending',
  markedBy: null,
  priceCents: null,
  categoryId: null,
  tag: null,
  createdAt: new Date(2026, 0, Number(id)),
  ...over,
})
const openPrefs = () =>
  fireEvent.click(screen.getByRole('button', { name: strings.listPrefs.open }))
const names = () =>
  screen
    .getAllByRole('listitem')
    .map((li) => li.textContent ?? '')
    .filter(Boolean)

describe('S-168: group, sort, vibrate prefs', () => {
  beforeEach(() => {
    itemsState.items = [
      mk('1', 'leite', { tag: 'wish' }),
      mk('2', 'arroz', { status: 'bought' }),
      mk('3', 'pão', { tag: 'urgent' }),
      mk('4', 'café'),
    ]
  })

  it('defaults: grouped, A-Z, bought last', () => {
    renderIt()
    expect(within(screen.getByRole('main')).getByRole('heading', { level: 2 })).toHaveTextContent(
      strings.noCategory,
    )
    const order = names().map((n) =>
      ['café', 'leite', 'pão', 'arroz'].findIndex((x) => n.includes(x)),
    )
    expect(order).toEqual([0, 1, 2, 3])
  })

  it('group off: no category headers, one flat list; persists', () => {
    const first = renderIt()
    openPrefs()
    fireEvent.click(screen.getByRole('switch', { name: strings.listPrefs.groupByCategory }))
    expect(within(screen.getByRole('main')).queryByRole('heading', { level: 2 })).toBeNull()
    expect(screen.getByRole('region', { name: strings.listPrefs.flatList })).toBeInTheDocument()
    expect(window.localStorage.getItem('verbus.ui.groupByCategory')).toBe('false')
    first.unmount()
    renderIt()
    expect(within(screen.getByRole('main')).queryByRole('heading', { level: 2 })).toBeNull()
  })

  it('sort by tag and by order added; persists; bought stays last', () => {
    const first = renderIt()
    openPrefs()
    const dlg = within(screen.getByRole('dialog'))
    fireEvent.click(dlg.getByRole('radio', { name: strings.listPrefs.sortTag }))
    expect(names()[0]).toContain('pão')
    expect(names().at(-1)).toContain('arroz')
    fireEvent.click(dlg.getByRole('radio', { name: strings.listPrefs.sortAdded }))
    expect(names()[0]).toContain('leite')
    expect(names().at(-1)).toContain('arroz')
    expect(window.localStorage.getItem('verbus.ui.sort')).toBe('"added"')
    first.unmount()
    renderIt()
    expect(names()[0]).toContain('leite')
  })

  it('invalid stored sort falls back to A-Z', () => {
    window.localStorage.setItem('verbus.ui.sort', '"zzz"')
    renderIt()
    expect(names()[0]).toContain('café')
  })

  it('vibrate: unsupported disables the switch with a hint', () => {
    renderIt()
    openPrefs()
    expect(screen.getByRole('switch', { name: strings.listPrefs.vibrate })).toBeDisabled()
    expect(screen.getAllByText(strings.listPrefs.vibrateUnavailable).length).toBeGreaterThan(0)
  })

  it('vibrate: on vibrates when checking, off does not', () => {
    const vibrate = vi.fn(() => true)
    Object.defineProperty(navigator, 'vibrate', { value: vibrate, configurable: true })
    renderIt()
    fireEvent.click(screen.getByText('café'))
    expect(vibrate).not.toHaveBeenCalled()
    openPrefs()
    fireEvent.click(screen.getByRole('switch', { name: strings.listPrefs.vibrate }))
    fireEvent.click(screen.getByRole('button', { name: strings.overlay.close }))
    fireEvent.click(screen.getByText('leite'))
    expect(vibrate).toHaveBeenCalledTimes(1)
  })
})
