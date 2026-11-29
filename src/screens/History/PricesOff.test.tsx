import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { formatBRL as brl } from '@/domain/price'
import { strings } from '@/strings/pt-BR'
import { CycleScreen } from './CycleScreen'

const formatBRL = (c: number) => brl(c).replace(/\s/g, ' ')
const h = vi.hoisted(() => ({ update: vi.fn(), legacy: false }))
vi.mock('@/data/items', () => ({ addItem: vi.fn() }))
vi.mock('@/data/history', () => ({ updatePurchaseLine: h.update }))
vi.mock('@/screens/List/useItems', () => ({ useItems: () => [] }))
vi.mock('@/screens/List/useCatalog', () => ({ useCatalog: () => [] }))
vi.mock('@/hooks/useCategories', () => ({ useCategories: () => [] }))
vi.mock('@/app/FamilyProvider', () => ({
  useFamily: () => ({
    family: h.legacy
      ? { id: 'f1', name: 'Casa' }
      : { id: 'f1', name: 'Casa', pricesEnabled: false },
  }),
}))
const arroz = {
  id: 'arroz',
  name: 'arroz',
  nameKey: 'arroz',
  categoryId: null,
  categoryName: 'Mercearia',
  priceCents: 5230,
  quantity: 1,
  unit: 'un',
  purchaseId: 'a',
}
vi.mock('@/hooks/useHistory', () => ({
  usePurchases: () => [
    {
      id: 'a',
      cycle: '2026-11',
      market: 'Mercado A',
      itemCount: 1,
      totalCents: 5230,
      purchasedAt: new Date(2026, 10, 14, 10),
      hasPendingWrites: false,
    },
  ],
  useCycleLines: () => [arroz],
}))

const renderIt = () =>
  render(
    <MemoryRouter initialEntries={['/historico/2026-11']}>
      <Routes>
        <Route path="/historico/:cycle" element={<CycleScreen />} />
      </Routes>
    </MemoryRouter>,
  )

beforeEach(() => {
  localStorage.clear()
  h.update.mockReset()
  h.legacy = false
})

describe('S-141 AC4: stored values stay visible with prices off', () => {
  it('by category: line price and sums', () => {
    renderIt()
    const merc = screen.getByRole('region', { name: 'Mercearia' })
    expect(within(merc).getByText('arroz').closest('li')).toHaveTextContent(formatBRL(5230))
    expect(
      screen.getByRole('region', { name: strings.history.categorySumTitle }),
    ).toHaveTextContent(formatBRL(5230))
  })
  it('by purchase: market and total', () => {
    localStorage.setItem('verbus.ui.historyGroup', 'purchase')
    renderIt()
    const card = screen.getAllByRole('region')[0]
    expect(card).toHaveTextContent('Mercado A')
    expect(card).toHaveTextContent(formatBRL(5230))
  })
})

describe('S-141 AC3: edit line sheet without price', () => {
  it('shows quantity and unit only; patch has no priceCents', () => {
    localStorage.setItem('verbus.ui.historyGroup', 'purchase')
    renderIt()
    fireEvent.click(screen.getByRole('button', { name: strings.history.editFor('arroz') }))
    const s = within(screen.getByRole('dialog', { name: strings.history.editTitle }))
    expect(s.queryByLabelText(strings.item.price)).toBeNull()
    fireEvent.change(s.getByLabelText(strings.item.quantity), { target: { value: '2' } })
    fireEvent.click(s.getByRole('button', { name: strings.item.save }))
    expect(h.update).toHaveBeenCalledWith('f1', arroz, { quantity: 2 }, [arroz])
  })
})

describe('S-141: legacy group without pricesEnabled', () => {
  it('edit sheet still shows the price field', () => {
    h.legacy = true
    localStorage.setItem('verbus.ui.historyGroup', 'purchase')
    renderIt()
    fireEvent.click(screen.getByRole('button', { name: strings.history.editFor('arroz') }))
    expect(screen.getByLabelText(strings.item.price)).toBeInTheDocument()
  })
})
