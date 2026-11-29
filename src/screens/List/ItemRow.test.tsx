import '@testing-library/jest-dom/vitest'
import { render, screen } from '@testing-library/react'
import type { Item } from '@/data/converters'
import { ItemRow } from './ItemRow'

vi.mock('@/app/FamilyProvider', () => ({ useFamily: () => ({ family: null }) }))

const item: Item = {
  id: 'i1',
  name: 'feijão',
  nameKey: 'feijao',
  quantity: 1,
  unit: 'un',
  note: null,
  categoryId: null,
  recurring: false,
  status: 'pending',
  markedBy: null,
  markedAt: null,
  priceCents: null,
  tag: null,
  createdBy: 'u',
  createdAt: new Date(),
  hasPendingWrites: false,
}
const row = (over: Partial<Item>) =>
  render(
    <ul>
      <ItemRow item={{ ...item, ...over }} onToggle={vi.fn()} onEdit={vi.fn()} names={{}} uid="u" />
    </ul>,
  )

describe('S-148 AC1/AC4: chip on the row', () => {
  it.each([
    ['urgent', 'Urgente'],
    ['essential', 'Essencial'],
    ['wish', 'Desejo'],
  ] as const)('%s shows %s', (tag, text) => {
    row({ tag })
    expect(screen.getByText(text)).toBeInTheDocument()
  })
  it('no tag, no chip', () => {
    row({})
    for (const t of ['Urgente', 'Essencial', 'Desejo']) expect(screen.queryByText(t)).toBeNull()
  })
  it('bought item keeps the chip', () => {
    row({ tag: 'urgent', status: 'bought', markedBy: 'u' })
    expect(screen.getByText('Urgente')).toBeInTheDocument()
  })
})
