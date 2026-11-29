import { LIST_PATH } from '@/app/paths'
import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { SuggestScreen } from './SuggestScreen'
import { LIST_MODELS } from '@/domain/listModels'
import { strings } from '@/strings/pt-BR'

const h = vi.hoisted(() => ({ read: vi.fn(), add: vi.fn() }))
vi.mock('@/data/suggested', () => ({ readGroupSnapshot: h.read, addSuggestedItems: h.add }))
vi.mock('@/app/AuthProvider', () => ({ useAuth: () => ({ user: { uid: 'u1' } }) }))
vi.mock('@/app/FamilyProvider', () => ({ useFamily: () => ({ family: { id: 'g1' } }) }))

const t = strings.suggest
const [essencial, completo, churrasco] = LIST_MODELS
const total = 47 // 51 minus Bebê (3) and Pet (1), which start unchecked
const first = essencial!.categories[0]!

function renderIt() {
  return render(
    <MemoryRouter initialEntries={['/sugestao']}>
      <Routes>
        <Route path="/sugestao" element={<SuggestScreen />} />
        <Route path={LIST_PATH} element={<p>lista page</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  localStorage.clear()
  h.add.mockReset()
  h.read.mockReset().mockResolvedValue({ hasItems: false, categories: [] })
})

const pick = (name: string) =>
  fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${name} \\(`) }))

describe('SuggestScreen', () => {
  it('S-133 AC1/AC2: three models, Essencial active; Bebê and Pet start unchecked', async () => {
    renderIt()
    await screen.findByRole('button', { name: t.add(47) })
    for (const m of LIST_MODELS) {
      const n = m.categories.reduce((a, c) => a + c.items.length, 0)
      expect(screen.getByRole('button', { name: t.modelOption(m.name, n) })).toBeInTheDocument()
    }
    expect(screen.getByRole('button', { name: /^Essencial \(/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: /^Completo \(/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(screen.getByRole('button', { name: /^Bebê/ })).toHaveTextContent(t.count(0, 3))
    expect(screen.getByRole('button', { name: /^Pet/ })).toHaveTextContent(t.count(0, 1))
  })

  it('S-133 AC3: Completo has 17 categories, 166 items, and drops earlier edits', async () => {
    renderIt()
    await screen.findByRole('button', { name: t.add(47) })
    fireEvent.click(screen.getByRole('button', { name: new RegExp(first.name) }))
    fireEvent.click(screen.getByRole('checkbox', { name: first.items[0]! }))
    pick('Completo')
    expect(completo!.categories).toHaveLength(17)
    expect(screen.getByRole('button', { name: t.add(166) })).toBeInTheDocument()
  })

  it('S-133 AC4: Churrasco has 5 categories, all marked, 34 items', async () => {
    renderIt()
    await screen.findByRole('button', { name: t.add(47) })
    pick('Churrasco')
    expect(churrasco!.categories).toHaveLength(5)
    expect(screen.getByRole('button', { name: t.add(34) })).toBeInTheDocument()
  })

  it('S-133 AC5: marcar todos de Bebê marks its 3 items', async () => {
    renderIt()
    await screen.findByRole('button', { name: t.add(47) })
    fireEvent.click(screen.getByRole('button', { name: /^Bebê/ }))
    fireEvent.click(screen.getByRole('checkbox', { name: t.markAll('Bebê') }))
    expect(screen.getByRole('button', { name: t.add(50) })).toBeInTheDocument()
  })

  it('S-111 AC2: all items start marked and the button counts them', async () => {
    renderIt()
    expect(await screen.findByRole('button', { name: t.add(total) })).toBeInTheDocument()
  })

  it('S-111 AC2: per-item and per-category selection update the counter', async () => {
    renderIt()
    await screen.findByRole('button', { name: t.add(total) })
    fireEvent.click(screen.getByRole('button', { name: new RegExp(first.name) }))
    fireEvent.click(screen.getByRole('checkbox', { name: first.items[0]! }))
    expect(screen.getByRole('button', { name: t.add(total - 1) })).toBeInTheDocument()
    const all = screen.getByRole('checkbox', { name: t.markAll(first.name) })
    fireEvent.click(all) // not all marked -> marks all
    expect(screen.getByRole('button', { name: t.add(total) })).toBeInTheDocument()
    fireEvent.click(all) // all marked -> clears category
    expect(screen.getByRole('button', { name: t.add(total - first.items.length) })).toBeVisible()
  })

  it('S-111 AC2: Adicionar sends the marked names and goes to the list', async () => {
    renderIt()
    await screen.findByRole('button', { name: t.add(total) })
    fireEvent.click(screen.getByRole('button', { name: t.add(total) }))
    expect(h.add).toHaveBeenCalledTimes(1)
    expect(h.add.mock.calls[0]![2].size).toBe(total)
    expect(screen.getByText('lista page')).toBeInTheDocument()
  })

  it('S-111 AC2: Começar vazia creates nothing and does not show again', async () => {
    renderIt()
    fireEvent.click(await screen.findByRole('button', { name: t.empty }))
    expect(h.add).not.toHaveBeenCalled()
    expect(screen.getByText('lista page')).toBeInTheDocument()
    renderIt()
    expect(screen.getAllByText('lista page')).toHaveLength(2)
  })

  it('S-111: a group that already has items skips the screen', async () => {
    h.read.mockResolvedValue({ hasItems: true, categories: [] })
    renderIt()
    await waitFor(() => expect(screen.getByText('lista page')).toBeInTheDocument())
  })

  it('S-111: a failed read (offline) skips the screen', async () => {
    h.read.mockRejectedValue(new Error('offline'))
    renderIt()
    await waitFor(() => expect(screen.getByText('lista page')).toBeInTheDocument())
  })
})
