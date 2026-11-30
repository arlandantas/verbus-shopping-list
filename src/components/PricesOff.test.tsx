import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import type { Item } from '@/data/converters'
import { strings } from '@/strings'
import { ItemRow } from '@/screens/List/ItemRow'
import { ItemForm } from './ItemForm'

const h = vi.hoisted(() => ({ on: false as boolean | undefined }))
vi.mock('@/app/FamilyProvider', () => ({
  useFamily: () => ({
    family:
      h.on === undefined
        ? { pricesEnabled: true, historyEnabled: true }
        : { pricesEnabled: h.on, historyEnabled: true },
  }),
}))

const item: Item = {
  id: 'i1',
  name: 'feijão',
  nameKey: 'feijao',
  quantity: 3,
  unit: 'kg',
  note: null,
  categoryId: null,
  recurring: false,
  status: 'pending',
  markedBy: null,
  markedAt: null,
  priceCents: 1290,
  tag: null,
  createdBy: 'u',
  createdAt: new Date(),
  hasPendingWrites: false,
}

describe('S-141 AC1: Editar item', () => {
  const form = (onSave = vi.fn()) => {
    render(
      <ItemForm
        item={item}
        categories={[]}
        onSave={onSave}
        onCancel={vi.fn()}
        onDelete={vi.fn()}
      />,
    )
    return onSave
  }
  it('has the price field when on', () => {
    h.on = true
    form()
    expect(screen.getByLabelText(strings.item.price)).toBeInTheDocument()
  })
  it('shows it for a legacy group without the key', () => {
    h.on = undefined
    form()
    expect(screen.getByLabelText(strings.item.price)).toBeInTheDocument()
  })
  it('hides it when off and saving leaves priceCents alone', () => {
    h.on = false
    const onSave = form()
    expect(screen.queryByLabelText(strings.item.price)).toBeNull()
    fireEvent.change(screen.getByLabelText(strings.item.quantity), { target: { value: '4' } })
    fireEvent.click(screen.getByRole('button', { name: strings.item.save }))
    expect(onSave).toHaveBeenCalledWith({ quantity: 4 })
  })
})

describe('S-141 AC2: list row price', () => {
  const row = () =>
    render(<ItemRow item={item} onToggle={vi.fn()} onEdit={vi.fn()} names={null} uid={undefined} />)
  it('shows the noted price when on', () => {
    h.on = true
    row()
    expect(screen.getByText(/12,90/)).toBeInTheDocument()
  })
  it('shows it for a legacy group without the key', () => {
    h.on = undefined
    row()
    expect(screen.getByText(/12,90/)).toBeInTheDocument()
  })
  it('hides it when off', () => {
    h.on = false
    row()
    expect(screen.queryByText(/12,90/)).toBeNull()
  })
})
