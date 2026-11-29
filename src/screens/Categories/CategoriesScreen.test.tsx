import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import type { Category } from '@/data/converters'
import { icons } from '@/components/m3/icons'
import { MASTER_CATEGORY_NAMES } from '@/domain/listModels'
import { strings } from '@/strings/pt-BR'
import { CategoriesScreen } from './CategoriesScreen'

const h = vi.hoisted(() => ({
  addCategory: vi.fn(),
  renameCategory: vi.fn(),
  deleteCategory: vi.fn(),
}))
vi.mock('@/data/categories', () => h)
vi.mock('@/app/FamilyProvider', () => ({
  useFamily: () => ({ family: { id: 'f1', name: 'Casa' } }),
}))

let categories: Category[] = []
vi.mock('@/hooks/useCategories', () => ({ useCategories: () => categories }))

const cat = (id: string, name: string, isDefault: boolean, order: number): Category => ({
  id,
  name,
  isDefault,
  order,
})

const renderIt = () =>
  render(
    <MemoryRouter>
      <CategoriesScreen />
    </MemoryRouter>,
  )

beforeEach(() => {
  Object.values(h).forEach((f) => f.mockReset())
  categories = [cat('mercearia', 'Mercearia', true, 0), cat('c1', 'Pet', false, 6)]
})

const t = strings.categories

describe('S-062 CategoriesScreen', () => {
  it('AC1: back + title, user section before default section', () => {
    renderIt()
    expect(screen.getByRole('heading', { level: 1, name: t.title })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: strings.back })).toBeInTheDocument()
    const user = screen.getByRole('heading', { name: t.userSection })
    const def = screen.getByRole('heading', { name: t.defaultSection })
    expect(user.compareDocumentPosition(def) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(
      within(screen.getByRole('list', { name: t.userList })).getByText('Pet'),
    ).toBeInTheDocument()
    expect(
      within(screen.getByRole('list', { name: t.defaultList })).getByText('Mercearia'),
    ).toBeInTheDocument()
  })

  it('AC2: own rows have edit/delete; rename and delete use dialogs', () => {
    renderIt()
    fireEvent.click(screen.getByRole('button', { name: t.renameFor('Pet') }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText(t.renameLabel('Pet')), { target: { value: 'Pets' } })
    fireEvent.click(screen.getByRole('button', { name: t.save }))
    expect(h.renameCategory).toHaveBeenCalledWith('f1', 'c1', 'Pets')

    fireEvent.click(screen.getByRole('button', { name: t.deleteFor('Pet') }))
    expect(screen.getByRole('dialog', { name: t.confirmDelete('Pet') })).toBeInTheDocument()
    expect(h.deleteCategory).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: t.confirm }))
    expect(h.deleteCategory).toHaveBeenCalledWith('f1', 'c1')
  })

  it('AC3: defaults are locked, muted, with no actions and an explicit accessible name', () => {
    renderIt()
    const def = screen.getByRole('listitem', { name: t.defaultLocked('Mercearia') })
    expect(within(def).queryByRole('button')).toBeNull()
    expect(def.querySelector('svg path')?.getAttribute('d')).toBe(icons.lock)
    expect(def.className).toMatch(/m3-list-item--muted/)
  })

  it('AC4: empty user section keeps "Nova categoria"; create validates 1-40', () => {
    categories = [cat('mercearia', 'Mercearia', true, 0)]
    renderIt()
    expect(screen.getByText(t.emptyUser)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: t.newLabel }))
    const field = screen.getByLabelText(t.nameLabel)
    expect(field).toHaveAttribute('maxlength', '40')
    fireEvent.change(field, { target: { value: '   ' } })
    fireEvent.click(screen.getByRole('button', { name: t.save }))
    expect(screen.getByRole('alert')).toHaveTextContent(t.nameEmpty)
    expect(h.addCategory).not.toHaveBeenCalled()
    fireEvent.change(field, { target: { value: ' Bebidas ' } })
    fireEvent.click(screen.getByRole('button', { name: t.save }))
    expect(h.addCategory).toHaveBeenCalledWith('f1', 'Bebidas', categories)
  })
})

describe('S-092 suggestions', () => {
  it('AC4: empty group lists 17 chips; tapping one adds that category', () => {
    categories = []
    renderIt()
    const list = screen.getByRole('list', { name: t.suggestionsList })
    expect(within(list).getAllByRole('button')).toHaveLength(17)
    expect(screen.queryByRole('heading', { name: t.defaultSection })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '+ Grãos e massas' }))
    expect(h.addCategory).toHaveBeenCalledWith('f1', 'Grãos e massas', [])
  })

  it('AC4: no suggestions section once every master name exists', () => {
    categories = MASTER_CATEGORY_NAMES.map((n, i) => cat(`u${i}`, n, false, i))
    renderIt()
    expect(screen.queryByRole('heading', { name: t.suggestions })).not.toBeInTheDocument()
  })

  it('AC5: a suggestion-created category is a normal row (rename/delete); deleted, its chip returns', () => {
    categories = [cat('r1', 'Grãos e massas', false, 0)]
    const { unmount } = renderIt()
    expect(screen.getByRole('button', { name: t.renameFor('Grãos e massas') })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '+ Grãos e massas' })).not.toBeInTheDocument()
    unmount()
    categories = []
    renderIt()
    expect(screen.getByRole('button', { name: '+ Grãos e massas' })).toBeInTheDocument()
  })

  it('AC6: legacy group with the 6 defaults keeps the lock; suggestions omit existing names', () => {
    categories = [
      'Mercearia',
      'Hortifrúti',
      'Carnes',
      'Laticínios',
      'Limpeza',
      'Higiene pessoal',
    ].map((n, i) => cat(`d${i}`, n, true, i))
    renderIt()
    expect(screen.queryByRole('button', { name: '+ Carnes' })).not.toBeInTheDocument()
    expect(screen.getByRole('listitem', { name: t.defaultLocked('Carnes') })).toBeInTheDocument()
  })
})
