import '@testing-library/jest-dom/vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import type { CatalogEntry } from '@/data/converters'
import { strings } from '@/strings'
import { ListScreen } from './ListScreen'

const addItem = vi.hoisted(() => vi.fn())
const toggleItemStatus = vi.hoisted(() => vi.fn())
const setItemStatus = vi.hoisted(() => vi.fn())
const navigateMock = vi.hoisted(() => vi.fn())
const itemsState = vi.hoisted(() => ({ items: [] as unknown[] }))
const groupsState = vi.hoisted(() => ({ groups: [{ id: 'f1', name: 'Casa' }] }))
vi.mock('react-router', async (orig) => ({
  ...(await orig<typeof import('react-router')>()),
  useNavigate: () => navigateMock,
}))
vi.mock('@/data/items', () => ({ addItem, toggleItemStatus, setItemStatus }))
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

const catalog: CatalogEntry[] = [
  {
    name: 'Arroz',
    nameKey: 'arroz',
    quantity: 2,
    unit: 'kg',
    categoryId: null,
    recurring: true,
    lastUsedAt: new Date(),
  },
]
vi.mock('./useCatalog', () => ({ useCatalog: () => catalog }))
vi.mock('./AddItemBar', () => ({
  AddItemBar: (p: {
    onAdd: (t: string) => void
    onPick: (e: CatalogEntry, t: null) => void
    catalog: CatalogEntry[]
    inputRef: React.Ref<HTMLInputElement>
  }) => (
    <div>
      <input aria-label="campo" ref={p.inputRef} />
      <button onClick={() => p.onAdd('arroz')}>free</button>
      <button onClick={() => p.onAdd('leite')}>free-new</button>
      <button onClick={() => p.onPick(p.catalog[0]!, null)}>pick</button>
    </div>
  ),
}))

beforeEach(() => {
  addItem.mockReset()
  setItemStatus.mockReset()
  toggleItemStatus.mockReset()
  navigateMock.mockReset()
})
const renderIt = () =>
  render(
    <MemoryRouter>
      <ListScreen />
    </MemoryRouter>,
  )

describe('S-023 AC6: ListScreen passes catalog recurring', () => {
  it('free text matching a recurring catalog entry passes recurring true', () => {
    renderIt()
    fireEvent.click(screen.getByText('free'))
    expect(addItem.mock.calls[0]![1]).toMatchObject({ recurring: true })
  })

  it('free text without catalog match leaves recurring undefined', () => {
    renderIt()
    fireEvent.click(screen.getByText('free-new'))
    expect(addItem.mock.calls[0]![1].recurring).toBeUndefined()
  })

  it('picking a suggestion passes the entry recurring', () => {
    renderIt()
    fireEvent.click(screen.getByText('pick'))
    expect(addItem.mock.calls[0]![1]).toMatchObject({ recurring: true })
  })
})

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
afterEach(() => {
  itemsState.items = []
})

describe('S-058 AC1/AC2: row layout and tap targets', () => {
  it('checkbox named by the item, supporting line, edit button; row tap toggles, edit does not', () => {
    const it = mk({ note: 'integral' })
    itemsState.items = [it]
    renderIt()
    const row = screen.getByRole('listitem')
    expect(within(row).getByRole('checkbox', { name: 'arroz' })).not.toBeChecked()
    expect(row).toHaveTextContent('2 kg · integral')
    fireEvent.click(within(row).getByRole('button', { name: strings.list.edit('arroz') }))
    expect(toggleItemStatus).not.toHaveBeenCalled()
    fireEvent.click(screen.getByText('arroz'))
    expect(toggleItemStatus).toHaveBeenCalledWith('f1', it)
  })

  it('checkbox click toggles exactly once', () => {
    itemsState.items = [mk()]
    renderIt()
    fireEvent.click(screen.getByRole('checkbox', { name: 'arroz' }))
    expect(toggleItemStatus).toHaveBeenCalledTimes(1)
  })
})

describe('S-058 AC3: bought rows', () => {
  it('struck, checked, shows "por você" and price; pending also shows price', () => {
    itemsState.items = [
      mk({ status: 'bought', markedBy: 'u1', priceCents: 1290 }),
      mk({ id: 'i2', name: 'leite', priceCents: 500 }),
    ]
    renderIt()
    expect(screen.getByRole('checkbox', { name: 'arroz' })).toBeChecked()
    expect(screen.getByText('arroz').closest('li')).toHaveClass('m3-list-item--struck')
    expect(screen.getByText('arroz').closest('li')).toHaveTextContent(/por você.*R\$\s12,90/)
    expect(screen.getByText('leite').closest('li')).toHaveTextContent(/R\$\s5,00/)
    expect(screen.getByText('leite').closest('li')).not.toHaveClass('m3-list-item--struck')
  })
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

describe('S-058 AC7: snackbar Desfazer', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    window.localStorage.clear()
  })
  afterEach(() => vi.useRealTimers())
  const snack = () => screen.queryByText(strings.list.addedToCart)

  it('marking shows the snackbar; Desfazer sets that item pending', () => {
    itemsState.items = [mk()]
    renderIt()
    expect(snack()).toBeNull()
    fireEvent.click(screen.getByRole('checkbox', { name: 'arroz' }))
    expect(snack()).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: strings.list.undo }))
    expect(setItemStatus).toHaveBeenCalledWith('f1', 'i1', 'pending')
    expect(snack()).toBeNull()
  })

  it('disappears after about 4 s', () => {
    itemsState.items = [mk()]
    renderIt()
    fireEvent.click(screen.getByText('arroz'))
    act(() => void vi.advanceTimersByTime(3900))
    expect(snack()).toBeInTheDocument()
    act(() => void vi.advanceTimersByTime(200))
    expect(snack()).toBeNull()
  })

  it('marking another item replaces it: Desfazer targets the new item', () => {
    itemsState.items = [mk(), mk({ id: 'i2', name: 'leite' })]
    renderIt()
    fireEvent.click(screen.getByText('arroz'))
    fireEvent.click(screen.getByText('leite'))
    expect(screen.getAllByText(strings.list.addedToCart)).toHaveLength(1)
    fireEvent.click(screen.getByRole('button', { name: strings.list.undo }))
    expect(setItemStatus).toHaveBeenCalledWith('f1', 'i2', 'pending')
  })

  it('S-060: Desfazer works while the row is hidden by "ocultar itens no carrinho"', () => {
    window.localStorage.setItem('verbus.ui.hideBought', 'true')
    itemsState.items = [mk()]
    const view = renderIt()
    fireEvent.click(screen.getByRole('checkbox', { name: 'arroz' }))
    itemsState.items = [mk({ status: 'bought' })]
    view.rerender(
      <MemoryRouter>
        <ListScreen />
      </MemoryRouter>,
    )
    expect(screen.queryByRole('checkbox', { name: 'arroz' })).toBeNull()
    expect(snack()).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: strings.list.undo }))
    expect(setItemStatus).toHaveBeenCalledWith('f1', 'i1', 'pending')
    window.localStorage.clear()
  })

  it('unmarking shows no snackbar', () => {
    itemsState.items = [mk({ status: 'bought' })]
    renderIt()
    fireEvent.click(screen.getByRole('checkbox', { name: 'arroz' }))
    expect(snack()).toBeNull()
    expect(toggleItemStatus).toHaveBeenCalled()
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
    renderIt()
    openPrefs()
    if ('wakeLock' in navigator) return
    expect(sw(strings.listPrefs.keepAwake)).toBeDisabled()
    expect(screen.getByText(strings.listPrefs.keepAwakeUnavailable)).toBeInTheDocument()
  })
})

describe('S-112: empty list action', () => {
  it('S-112 AC1: empty list shows the button; with items it does not', () => {
    itemsState.items = []
    const view = renderIt()
    expect(screen.getByRole('button', { name: strings.list.emptyAction })).toBeInTheDocument()
    view.unmount()
    itemsState.items = [mk()]
    renderIt()
    expect(screen.queryByRole('button', { name: strings.list.emptyAction })).toBeNull()
  })

  it('S-112 AC2: the button focuses the add field', () => {
    itemsState.items = []
    renderIt()
    fireEvent.click(screen.getByRole('button', { name: strings.list.emptyAction }))
    expect(screen.getByLabelText('campo')).toHaveFocus()
  })
})

describe('S-128: group chip in the top bar', () => {
  const renderList = () =>
    render(
      <MemoryRouter>
        <ListScreen />
      </MemoryRouter>,
    )
  afterEach(() => {
    groupsState.groups = [{ id: 'f1', name: 'Casa' }]
  })

  it('AC1: one group renders plain title text, no chip', () => {
    renderList()
    expect(screen.getByRole('heading', { level: 1, name: 'Casa' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Trocar de grupo/ })).not.toBeInTheDocument()
  })

  it('AC1/AC2: 2+ groups render a chip that opens the group sheet', () => {
    groupsState.groups = [
      { id: 'f1', name: 'Casa' },
      { id: 'f2', name: 'Pais' },
    ]
    renderList()
    const chip = screen.getByRole('button', { name: /Trocar de grupo/ })
    expect(chip).toHaveTextContent('C')
    fireEvent.click(chip)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})

describe('S-096: cart progress on the list', () => {
  it('AC2: hidden on an empty list', () => {
    itemsState.items = []
    renderIt()
    expect(screen.queryByRole('progressbar')).toBeNull()
  })

  it('AC5/AC6: reflects the items (no price dependence) and updates when they change', () => {
    itemsState.items = [mk(), mk({ id: 'i2', name: 'leite', status: 'bought' })]
    const { rerender } = renderIt()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1')
    itemsState.items = [mk({ status: 'bought' }), mk({ id: 'i2', name: 'leite', status: 'bought' })]
    rerender(
      <MemoryRouter>
        <ListScreen />
      </MemoryRouter>,
    )
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2')
    expect(screen.getByText('Tudo no carrinho')).toBeInTheDocument()
  })
})
