import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { strings } from '@/strings'
import { ListScreen } from './ListScreen'

const concludeItem = vi.hoisted(() => vi.fn())
const restoreItem = vi.hoisted(() => vi.fn())
const toggleItemStatus = vi.hoisted(() => vi.fn())
const itemsState = vi.hoisted(() => ({ items: [] as unknown[] }))
const familyState = vi.hoisted(() => ({ historyEnabled: false }))
vi.mock('@/data/conclude', () => ({ concludeItem, restoreItem }))
vi.mock('@/data/items', () => ({
  addItem: vi.fn(),
  toggleItemStatus,
  setItemStatus: vi.fn(),
}))
vi.mock('@/app/FamilyProvider', () => ({
  useFamily: () => ({
    family: {
      id: 'f1',
      name: 'Casa',
      pricesEnabled: true,
      historyEnabled: familyState.historyEnabled,
    },
    groups: [{ id: 'f1', name: 'Casa' }],
    setActiveGroup: vi.fn(),
  }),
}))
vi.mock('@/app/AuthProvider', () => ({ useAuth: () => ({ user: { uid: 'u1' } }) }))
vi.mock('@/hooks/useMemberNames', () => ({ useMemberNames: () => ({}) }))
vi.mock('@/hooks/useHistory', () => ({ usePurchases: () => [] }))
vi.mock('./useItems', () => ({ useItems: () => itemsState.items }))
vi.mock('@/hooks/useCategories', () => ({ useCategories: () => [] }))
vi.mock('./useCatalog', () => ({ useCatalog: () => [] }))
vi.mock('./AddItemBar', () => ({ AddItemBar: () => null }))

const mk = (over: Record<string, unknown> = {}) => ({
  id: 'i1',
  name: 'Arroz',
  nameKey: 'arroz',
  quantity: 2,
  unit: 'kg',
  note: null,
  status: 'pending',
  markedBy: null,
  priceCents: null,
  categoryId: null,
  recurring: false,
  tag: null,
  ...over,
})

beforeEach(() => {
  concludeItem.mockReset()
  restoreItem.mockReset()
  toggleItemStatus.mockReset()
  familyState.historyEnabled = false
  window.localStorage.clear()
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

describe('S-172: list with history off', () => {
  it('S-172 AC1: checking a pending item concludes it, not toggles', () => {
    const item = mk()
    itemsState.items = [item]
    renderIt()
    fireEvent.click(screen.getByText('Arroz'))
    expect(concludeItem).toHaveBeenCalledWith('f1', expect.objectContaining({ id: 'i1' }))
    expect(toggleItemStatus).not.toHaveBeenCalled()
  })

  it('S-172 AC2: snackbar Concluído with Desfazer restores the copy; a new one replaces it', () => {
    itemsState.items = [mk(), mk({ id: 'i2', name: 'Leite', nameKey: 'leite' })]
    renderIt()
    fireEvent.click(screen.getByText('Arroz'))
    expect(screen.getByText(strings.historyOff.concluded('Arroz'))).toBeInTheDocument()
    fireEvent.click(screen.getByText('Leite'))
    expect(screen.queryByText(strings.historyOff.concluded('Arroz'))).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: strings.list.undo }))
    expect(restoreItem).toHaveBeenCalledTimes(1)
    expect(restoreItem).toHaveBeenCalledWith('f1', expect.objectContaining({ id: 'i2' }))
  })

  it('S-172 AC3: a leftover bought item shows checked and a tap concludes it', () => {
    itemsState.items = [mk({ status: 'bought' })]
    renderIt()
    expect(screen.getByRole('checkbox', { name: 'Arroz' })).toBeChecked()
    expect(concludeItem).not.toHaveBeenCalled()
    fireEvent.click(screen.getByText('Arroz'))
    expect(concludeItem).toHaveBeenCalledTimes(1)
  })

  it('S-172 AC4: no summary bar and no first-check dialog', () => {
    itemsState.items = [mk(), mk({ id: 'i2', name: 'Leite', nameKey: 'leite' })]
    renderIt()
    expect(screen.queryByRole('button', { name: strings.progress.finishLabel })).toBeNull()
    fireEvent.click(screen.getByText('Arroz'))
    expect(screen.queryByText(strings.checkHint.title)).toBeNull()
    expect(window.localStorage.getItem('verbus.ui.checkHintSeen')).toBeNull()
  })

  it('S-172 AC5: with history on the bar shows and checking toggles', () => {
    familyState.historyEnabled = true
    itemsState.items = [mk()]
    renderIt()
    expect(screen.getByRole('button', { name: strings.progress.finishLabel })).toBeInTheDocument()
    fireEvent.click(screen.getByText('Arroz'))
    expect(toggleItemStatus).toHaveBeenCalledTimes(1)
    expect(concludeItem).not.toHaveBeenCalled()
  })

  it('S-172 AC7: the gear sheet hides the checked and progress switches only with history off', () => {
    renderIt()
    fireEvent.click(screen.getByRole('button', { name: strings.listPrefs.open }))
    expect(screen.queryByLabelText(strings.listPrefs.showChecked)).toBeNull()
    expect(screen.queryByLabelText(strings.listPrefs.showProgress)).toBeNull()
    expect(screen.getByLabelText(strings.listPrefs.groupByCategory)).toBeInTheDocument()
  })

  it('S-172 AC7: history on shows both switches', () => {
    familyState.historyEnabled = true
    renderIt()
    fireEvent.click(screen.getByRole('button', { name: strings.listPrefs.open }))
    expect(screen.getByLabelText(strings.listPrefs.showChecked)).toBeInTheDocument()
    expect(screen.getByLabelText(strings.listPrefs.showProgress)).toBeInTheDocument()
  })
})
