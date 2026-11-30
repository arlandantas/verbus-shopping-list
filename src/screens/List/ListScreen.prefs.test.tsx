import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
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

beforeEach(() => {
  navigateMock.mockReset()
})
afterEach(() => {
  itemsState.items = []
})
const renderIt = () =>
  render(
    <MemoryRouter>
      <ListScreen />
    </MemoryRouter>,
  )

const mk = (over: Record<string, unknown> = {}) => ({
  id: 'i1',
  name: 'arroz',
  quantity: 2,
  unit: 'kg',
  note: null,
  status: 'pending',
  markedBy: null,
  priceCents: null,
  categoryId: null,
  ...over,
})

describe('S-163: summary bar with Finalizar', () => {
  const finalizar = () => screen.queryByRole('button', { name: strings.progress.finishLabel })

  it('S-163 AC3: no bar and no Finalizar on an empty list', () => {
    renderIt()
    expect(screen.getByRole('heading', { level: 1, name: 'Casa' })).toBeInTheDocument()
    expect(finalizar()).toBeNull()
  })

  it('S-163 AC2: nothing checked: Finalizar is disabled', () => {
    itemsState.items = [mk(), mk({ id: 'i2', name: 'leite' })]
    renderIt()
    expect(screen.getByText(strings.progress.text(0, 2))).toHaveAttribute('aria-live', 'polite')
    expect(finalizar()).toBeDisabled()
    expect(finalizar()).toHaveTextContent(strings.progress.finish)
  })

  it('S-163 AC1/AC2: with a bought item Finalizar is enabled and goes to /finalizar', () => {
    itemsState.items = [mk({ status: 'bought' }), mk({ id: 'i2', name: 'leite' })]
    renderIt()
    expect(screen.getByText(strings.progress.text(1, 2))).toBeInTheDocument()
    expect(finalizar()).toBeEnabled()
    fireEvent.click(finalizar()!)
    expect(navigateMock).toHaveBeenCalledWith('/finalizar')
    expect(screen.queryByText(strings.market.allDone)).toBeNull()
  })

  it('all bought shows the complete message', () => {
    itemsState.items = [mk({ status: 'bought' })]
    renderIt()
    expect(screen.getByText(strings.market.allDone)).toBeInTheDocument()
  })
})

describe('S-059 AC3/AC4: hide switch and persisted prefs', () => {
  const mk = (id: string, status: string, categoryId: string | null = null) => ({
    id,
    name: id,
    nameKey: id,
    quantity: 1,
    unit: 'un',
    categoryId,
    status,
    recurring: false,
    note: null,
    priceCents: null,
    markedBy: null,
  })
  beforeEach(() => window.localStorage.clear())

  const openPrefs = () =>
    fireEvent.click(screen.getByRole('button', { name: strings.listPrefs.open }))
  const sw = (name: string) => screen.getByRole('switch', { name })

  it('S-160 AC1: gear opens the preferences sheet', () => {
    itemsState.items = []
    renderIt()
    expect(screen.queryByRole('switch')).toBeNull()
    openPrefs()
    expect(screen.getByRole('dialog', { name: strings.listPrefs.title })).toBeInTheDocument()
  })

  it('S-160 AC2/AC6: hides checked items, persists and restores along with collapsed categories', () => {
    itemsState.items = [mk('a', 'bought'), mk('b', 'pending')]
    const first = renderIt()
    openPrefs()
    expect(sw(strings.listPrefs.showChecked)).toBeChecked()
    fireEvent.click(sw(strings.listPrefs.showChecked))
    expect(screen.getByText(strings.market.hiddenRow(1))).toBeInTheDocument()
    expect(window.localStorage.getItem('verbus.ui.showChecked')).toBe('false')
    first.unmount()
    renderIt()
    expect(screen.getByText(strings.market.hiddenRow(1))).toBeInTheDocument()
    openPrefs()
    expect(sw(strings.listPrefs.showChecked)).not.toBeChecked()
  })

  it('S-160 AC2: migrates the legacy hideBought choice', () => {
    itemsState.items = [mk('a', 'bought'), mk('b', 'pending')]
    window.localStorage.setItem('verbus.ui.hideBought', 'true')
    renderIt()
    expect(screen.getByText(strings.market.hiddenRow(1))).toBeInTheDocument()
  })

  it('S-160 AC6: corrupt storage falls back to defaults', () => {
    itemsState.items = [mk('b', 'pending')]
    window.localStorage.setItem('verbus.ui.showChecked', 'zzz')
    window.localStorage.setItem('verbus.ui.collapsed', '{"x":1}')
    renderIt()
    openPrefs()
    expect(sw(strings.listPrefs.showChecked)).toBeChecked()
    expect(sw(strings.listPrefs.showProgress)).toBeChecked()
    expect(sw(strings.listPrefs.showTags)).toBeChecked()
    expect(sw(strings.listPrefs.showQuantities)).toBeChecked()
    expect(sw(strings.listPrefs.keepAwake)).not.toBeChecked()
  })

  it('S-160 AC3: progress track off keeps counter and Finalizar', () => {
    itemsState.items = [mk('b', 'bought')]
    renderIt()
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
    openPrefs()
    fireEvent.click(sw(strings.listPrefs.showProgress))
    expect(screen.queryByRole('progressbar')).toBeNull()
    expect(screen.getByRole('button', { name: strings.progress.finishLabel })).toBeEnabled()
  })

  it('S-160 AC5: tags and quantities can be hidden', () => {
    itemsState.items = [{ ...mk('b', 'pending'), quantity: 3, unit: 'kg', tag: 'urgent' }]
    renderIt()
    expect(screen.getByText(strings.tags.label.urgent)).toBeInTheDocument()
    expect(screen.getByText(/3/)).toBeInTheDocument()
    openPrefs()
    fireEvent.click(sw(strings.listPrefs.showTags))
    fireEvent.click(sw(strings.listPrefs.showQuantities))
    expect(screen.queryByText(strings.tags.label.urgent)).toBeNull()
    expect(screen.queryByText(/3\s?kg/)).toBeNull()
  })

  it('S-160 AC4: without Wake Lock the switch is disabled with a hint', () => {
    itemsState.items = []
    delete (navigator as { wakeLock?: unknown }).wakeLock
    renderIt()
    openPrefs()
    expect(sw(strings.listPrefs.keepAwake)).toBeDisabled()
    expect(screen.getAllByText(strings.listPrefs.keepAwakeUnavailable).length).toBeGreaterThan(0)
  })
})
