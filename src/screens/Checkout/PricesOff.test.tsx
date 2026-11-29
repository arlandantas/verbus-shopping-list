import { LIST_PATH } from '@/app/paths'
import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import type { Item } from '@/data/converters'
import { strings } from '@/strings/pt-BR'
import { CheckoutScreen } from './CheckoutScreen'

const h = vi.hoisted(() => ({ checkout: vi.fn() }))
vi.mock('@/data/items', () => ({ setItemPrice: vi.fn() }))
vi.mock('@/data/checkout', () => ({ checkout: h.checkout }))
vi.mock('@/app/FamilyProvider', () => ({
  useFamily: () => ({ family: { id: 'f1', name: 'Casa', pricesEnabled: false } }),
}))
vi.mock('@/screens/List/useItems', () => ({
  useItems: () => [
    {
      id: 'a',
      name: 'arroz',
      nameKey: 'arroz',
      status: 'bought',
      priceCents: 500,
    } as unknown as Item,
  ],
}))
vi.mock('@/hooks/useCategories', () => ({ useCategories: () => [] }))
vi.mock('@/hooks/useHistory', () => ({
  usePurchases: () => [
    { market: 'Feira', purchasedAt: new Date(1), cycle: '2026-10', itemCount: 1 },
  ],
}))

describe('S-142 AC1: prices off', () => {
  it('hides market, chips, values and total; finish still works', () => {
    render(
      <MemoryRouter initialEntries={['/finalizar']}>
        <Routes>
          <Route path={LIST_PATH} element={<p>home</p>} />
          <Route path="/finalizar" element={<CheckoutScreen />} />
        </Routes>
      </MemoryRouter>,
    )
    expect(screen.queryByLabelText(strings.checkout.informPrices)).toBeNull()
    expect(screen.queryByLabelText(strings.checkout.marketLabel)).toBeNull()
    expect(screen.queryByRole('button', { name: 'Feira' })).toBeNull()
    expect(screen.queryByLabelText(strings.checkout.priceFor('arroz'))).toBeNull()
    expect(screen.queryByText(/^Total:/)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: strings.checkout.finish }))
    expect(h.checkout.mock.calls[0]![2]).toMatchObject({ withPrices: false })
    expect(screen.getByText('home')).toBeInTheDocument()
  })
})
