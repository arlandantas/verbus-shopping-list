import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'

import { MemoryRouter, Route, Routes } from 'react-router'
import { formatBRL as brl } from '@/domain/price'

const formatBRL = (c: number) => brl(c).replace(/\s/g, ' ')
import { strings } from '@/strings/pt-BR'
import { CycleScreen } from './CycleScreen'

const h = vi.hoisted(() => ({
  purchases: [] as unknown[] | null,
  lines: [] as unknown[] | null,
  items: [] as unknown[],
  catalog: [] as unknown[],
  categories: [] as unknown[] | null,
  addItem: vi.fn(),
}))
vi.mock('@/data/items', () => ({ addItem: h.addItem }))
vi.mock('@/data/history', () => ({ updatePurchaseLine: vi.fn() }))
vi.mock('@/screens/List/useItems', () => ({ useItems: () => h.items }))
vi.mock('@/screens/List/useCatalog', () => ({ useCatalog: () => h.catalog }))
vi.mock('@/hooks/useCategories', () => ({ useCategories: () => h.categories }))
vi.mock('@/app/FamilyProvider', () => ({
  useFamily: () => ({ family: { id: 'f1', name: 'Casa' } }),
}))
vi.mock('@/hooks/useHistory', () => ({
  usePurchases: () => h.purchases,
  useCycleLines: () => h.lines,
}))

const purchase = (id: string, market: string | null, day: number, cycle = '2026-11') => ({
  id,
  cycle,
  market,
  itemCount: 1,
  totalCents: null,
  purchasedAt: new Date(2026, 10, day),
  hasPendingWrites: false,
})
const line = (name: string, categoryName: string | null, priceCents: number | null) => ({
  id: name,
  name,
  nameKey: name.toLowerCase(),
  categoryId: categoryName ? `cat-${categoryName}` : null,
  categoryName,
  priceCents,
  quantity: 1,
  unit: 'un',
})

const renderIt = (path = '/historico/2026-11') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/historico" element={<p>months</p>} />
        <Route path="/historico/:cycle" element={<CycleScreen />} />
      </Routes>
    </MemoryRouter>,
  )

beforeEach(() => {
  h.purchases = [
    purchase('a', 'Atacadão', 5),
    purchase('b', null, 12),
    purchase('c', 'Outro', 3, '2026-10'),
  ]
  h.lines = [
    line('arroz', 'Mercearia', 1000),
    line('feijão', 'Mercearia', null),
    line('leite', 'Laticínios', 1300),
    line('vassoura', null, null),
  ]
  h.items = []
  h.catalog = []
  h.categories = [{ id: 'cat-Mercearia', name: 'Mercearia', isDefault: true, order: 1 }]
  h.addItem.mockReset()
})

describe('S-047 AC2: CycleScreen', () => {
  it('shows the month purchases with market and dd/mm date', () => {
    renderIt()
    expect(screen.getByRole('heading', { name: 'novembro de 2026' })).toBeInTheDocument()
    const rows = within(
      screen.getByRole('list', { name: strings.history.purchasesLabel }),
    ).getAllByRole('listitem')
    expect(rows).toHaveLength(2)
    expect(rows[0]).toHaveTextContent('Atacadão')
    expect(rows[0]).toHaveTextContent('05/11')
    expect(rows[1]).toHaveTextContent(strings.history.noMarket)
    expect(rows[1]).toHaveTextContent('12/11')
    expect(screen.queryByText('Outro')).toBeNull()
  })

  it('groups lines by categoryName with price or a dash, and is read-only', () => {
    renderIt()
    const merc = screen.getByRole('region', { name: 'Mercearia' })
    expect(within(merc).getByText('arroz').closest('li')).toHaveTextContent(formatBRL(1000))
    expect(within(merc).getByText('feijão').closest('li')).toHaveTextContent(
      strings.history.noPrice,
    )
    expect(
      within(screen.getByRole('region', { name: strings.noCategory })).getByText('vassoura'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).toBeNull()
  })
})

describe('S-047 AC3: category sums', () => {
  it('shows per-category sums, the line-based total and the unpriced count', () => {
    renderIt()
    const sums = screen.getByRole('region', { name: strings.history.categorySumTitle })
    expect(within(sums).getByText('Mercearia').closest('li')).toHaveTextContent(formatBRL(1000))
    expect(within(sums).getByText('Laticínios').closest('li')).toHaveTextContent(formatBRL(1300))
    expect(sums).toHaveTextContent(`${strings.history.total}${formatBRL(2300)}`)
    expect(sums).toHaveTextContent(strings.history.unpriced(2))
  })

  it('omits the unpriced note when every line has a price', () => {
    h.lines = [line('arroz', 'Mercearia', 1000)]
    renderIt()
    expect(screen.queryByText(/sem preço/)).toBeNull()
  })

  it('shows an empty state for a month without purchases', () => {
    h.purchases = []
    h.lines = []
    renderIt()
    expect(screen.getByText(strings.history.cycleEmpty)).toBeInTheDocument()
  })
})

describe('S-047 AC5: invalid cycle', () => {
  it('redirects to /historico', () => {
    renderIt('/historico/abc')
    expect(screen.getByText('months')).toBeInTheDocument()
  })
})

const addBtn = (name: string) =>
  screen.getByRole('button', {
    name: new RegExp(`^(${strings.history.readdFor(name)}|${strings.history.inListFor(name)})$`),
  })

describe('S-048 AC1: re-add a line to the current list', () => {
  it('calls addItem with the line data and the catalog recurring flag', () => {
    h.catalog = [{ nameKey: 'arroz', recurring: true }]
    renderIt()
    fireEvent.click(screen.getByRole('button', { name: strings.history.readdFor('arroz') }))
    expect(h.addItem).toHaveBeenCalledWith('f1', {
      name: 'arroz',
      quantity: 1,
      unit: 'un',
      categoryId: 'cat-Mercearia',
      recurring: true,
    })
  })

  it('sends categoryId null when the category no longer exists, recurring false without catalog', () => {
    h.categories = []
    renderIt()
    fireEvent.click(screen.getByRole('button', { name: strings.history.readdFor('arroz') }))
    expect(h.addItem).toHaveBeenCalledWith('f1', {
      name: 'arroz',
      quantity: 1,
      unit: 'un',
      categoryId: null,
      recurring: false,
    })
  })
})

describe('S-065: M3 cycle screen', () => {
  it('AC2: summary card with month total and per-category sums; lines show quantity', () => {
    renderIt()
    const card = screen.getByRole('region', { name: strings.history.categorySumTitle })
    expect(card).toHaveClass('history-summary')
    expect(card).toHaveTextContent(formatBRL(2300))
    const merc = screen.getByRole('region', { name: 'Mercearia' })
    expect(within(merc).getByText('arroz').closest('li')).toHaveTextContent('1 un')
  })

  it('AC3: re-add is an icon button and shows a snackbar confirmation', () => {
    renderIt()
    const btn = screen.getByRole('button', { name: strings.history.readdFor('arroz') })
    expect(btn.querySelector('svg')).not.toBeNull()
    expect(screen.queryByRole('status')).toBeNull()
    fireEvent.click(btn)
    expect(screen.getByRole('status')).toHaveTextContent(strings.history.readded('arroz'))
  })
})

describe('S-048 AC2: already pending', () => {
  it('shows "Já na lista" disabled and does not add', () => {
    h.items = [
      { nameKey: 'arroz', status: 'pending' },
      { nameKey: 'leite', status: 'bought' },
    ]
    renderIt()
    const btn = addBtn('arroz')
    expect(btn).toBeDisabled()
    fireEvent.click(btn)
    expect(h.addItem).not.toHaveBeenCalled()
    expect(addBtn('leite')).toBeEnabled()
  })
})

describe('S-066 AC3/AC4: group by purchase', () => {
  beforeEach(() => localStorage.clear())
  const pl = (name: string, purchaseId: string, priceCents: number | null) => ({
    ...line(name, 'Mercearia', priceCents),
    purchaseId,
  })
  const setup = () => {
    h.purchases = [
      { ...purchase('a', 'Mercado A', 14), purchasedAt: new Date(2026, 10, 14, 10) },
      { ...purchase('b', null, 20), purchasedAt: new Date(2026, 10, 20, 10) },
    ]
    h.lines = [pl('arroz', 'a', 5230), pl('feijão', 'b', null), pl('sal', 'zzz', null)]
  }

  it('defaults to category and switches to cards, newest first', () => {
    setup()
    renderIt()
    expect(screen.getByRole('radio', { name: strings.history.byCategory })).toBeChecked()
    fireEvent.click(screen.getByRole('radio', { name: strings.history.byPurchase }))
    expect(screen.getByText(strings.history.total).parentElement).toHaveTextContent(formatBRL(5230))
    const cards = screen.getAllByRole('region')
    expect(cards[0]).toHaveTextContent('sex, 20 de nov')
    expect(cards[0]).toHaveTextContent(strings.history.noMarket)
    expect(cards[0]).toHaveTextContent(strings.history.noValues)
    expect(cards[1]).toHaveTextContent('sáb, 14 de nov')
    expect(cards[1]).toHaveTextContent('Mercado A')
    expect(cards[1]).toHaveTextContent(formatBRL(5230))
    expect(cards[1]).toHaveTextContent('arroz')
    expect(cards[2]).toHaveTextContent(strings.history.unknownPurchase)
    expect(screen.queryByRole('region', { name: strings.history.categorySumTitle })).toBeNull()
  })

  it('keeps re-add on each line', () => {
    setup()
    localStorage.setItem('verbus.ui.historyGroup', 'purchase')
    renderIt()
    fireEvent.click(screen.getByRole('button', { name: strings.history.readdFor('arroz') }))
    expect(h.addItem).toHaveBeenCalled()
  })

  it('persists the choice and restores it', () => {
    setup()
    const first = renderIt()
    fireEvent.click(screen.getByRole('radio', { name: strings.history.byPurchase }))
    expect(localStorage.getItem('verbus.ui.historyGroup')).toBe('purchase')
    first.unmount()
    renderIt('/historico/2026-11')
    expect(screen.getByRole('radio', { name: strings.history.byPurchase })).toBeChecked()
  })
})

describe('S-106: removed lines', () => {
  it('hides them from the lists but keeps month and purchase totals', () => {
    h.purchases = [purchase('a', 'Atacadão', 5)]
    h.lines = [
      { ...line('arroz', 'Mercearia', 1000), purchaseId: 'a' },
      { ...line('leite', 'Laticínios', 1300), purchaseId: 'a', removed: true },
    ]
    renderIt()
    expect(screen.getAllByText(formatBRL(2300)).length).toBeGreaterThan(0)
    expect(screen.getByText('arroz')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Laticínios' })).toBeNull()
    expect(screen.queryByText('leite')).toBeNull()
  })

  it('by purchase: card with all lines removed keeps its total and a note', () => {
    h.purchases = [purchase('a', 'Atacadão', 5)]
    h.lines = [{ ...line('leite', 'Laticínios', 1300), purchaseId: 'a', removed: true }]
    localStorage.clear()
    renderIt()
    fireEvent.click(screen.getByRole('radio', { name: strings.history.byPurchase }))
    expect(screen.queryByText('leite')).toBeNull()
    expect(screen.getAllByText(formatBRL(1300)).length).toBeGreaterThan(0)
    expect(screen.getByText('Itens removidos. O valor continua no total.')).toBeInTheDocument()
  })
})
