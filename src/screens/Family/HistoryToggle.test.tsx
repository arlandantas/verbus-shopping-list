import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { HistoryToggle } from './HistoryToggle'
import { PricesToggle } from './PricesToggle'
import { AppShell } from '@/app/AppShell'
import { ItemRow } from '@/screens/List/ItemRow'
import { strings } from '@/strings'

const h = vi.hoisted(() => ({
  items: [] as { status: string }[] | null,
  family: { pricesEnabled: true, historyEnabled: true, recurringEnabled: true },
}))
vi.mock('@/data/families', () => ({ setHistoryEnabled: vi.fn(() => Promise.resolve()) }))
vi.mock('@/screens/List/useItems', () => ({ useItems: () => h.items }))
vi.mock('@/app/FamilyProvider', () => ({ useFamily: () => ({ family: h.family }) }))

const t = strings.family.historyToggle
const sw = () => screen.getByRole('switch', { name: t.label })

describe('HistoryToggle (S-171)', () => {
  beforeEach(() => {
    h.items = []
    h.family = { pricesEnabled: true, historyEnabled: true, recurringEnabled: true }
  })
  it('S-171 AC1: reflects the group and toggles without waiting', async () => {
    const { setHistoryEnabled } = await import('@/data/families')
    render(<HistoryToggle familyId="f1" checked />)
    expect(sw()).toBeChecked()
    expect(screen.getByText(t.explain)).toBeInTheDocument()
    fireEvent.click(sw())
    expect(setHistoryEnabled).toHaveBeenCalledWith('f1', false)
  })
  it('S-171 AC2: bought items block turning off and show the notice', async () => {
    const { setHistoryEnabled } = await import('@/data/families')
    vi.mocked(setHistoryEnabled).mockClear()
    h.items = [{ status: 'pending' }, { status: 'bought' }]
    render(<HistoryToggle familyId="f1" checked />)
    fireEvent.click(sw())
    expect(setHistoryEnabled).not.toHaveBeenCalled()
    expect(sw()).toBeChecked()
    expect(screen.getByRole('alert')).toHaveTextContent(t.blocked)
  })
  it('S-171 AC2: while items are still loading, turning off waits (switch disabled, no write)', async () => {
    const { setHistoryEnabled } = await import('@/data/families')
    vi.mocked(setHistoryEnabled).mockClear()
    h.items = null
    render(<HistoryToggle familyId="f1" checked />)
    expect(sw()).toBeDisabled()
    fireEvent.click(sw())
    expect(setHistoryEnabled).not.toHaveBeenCalled()
  })
  it('S-171 AC2: turning on is never blocked', async () => {
    const { setHistoryEnabled } = await import('@/data/families')
    vi.mocked(setHistoryEnabled).mockClear()
    h.items = [{ status: 'bought' }]
    render(<HistoryToggle familyId="f1" checked={false} />)
    fireEvent.click(sw())
    expect(setHistoryEnabled).toHaveBeenCalledWith('f1', true)
  })
  it('S-171 AC3: prices switch disabled with the explanation', () => {
    const onChange = vi.fn()
    render(
      <PricesToggle
        asRow
        checked={false}
        disabled
        note={t.pricesNeedHistory}
        onChange={onChange}
      />,
    )
    const p = screen.getByRole('switch', { name: strings.family.prices.label })
    expect(p).toBeDisabled()
    expect(p).not.toBeChecked()
    expect(screen.getByText(t.pricesNeedHistory)).toBeInTheDocument()
    fireEvent.click(p)
    expect(onChange).not.toHaveBeenCalled()
  })
  it('S-171 AC4: tab bar hides History when off', () => {
    const tabs = () => (
      <MemoryRouter>
        <AppShell />
      </MemoryRouter>
    )
    const { unmount } = render(tabs())
    expect(screen.getByRole('link', { name: strings.history.link })).toBeInTheDocument()
    unmount()
    h.family.historyEnabled = false
    render(tabs())
    expect(screen.queryByRole('link', { name: strings.history.link })).toBeNull()
  })
  it('S-171 AC5: row shows no price when history is off', () => {
    const item = {
      id: 'i1',
      name: 'arroz',
      quantity: 1,
      unit: 'un',
      status: 'pending',
      priceCents: 1290,
    } as never
    h.family.historyEnabled = false
    render(<ItemRow item={item} onToggle={vi.fn()} onEdit={vi.fn()} names={null} uid="u" />)
    expect(screen.queryByText(/12,90/)).toBeNull()
  })
})
