import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { groupByCategory } from '@/domain/categories'
import { icons } from '@/components/m3/icons'
import { strings } from '@/strings'
import { CategorySections } from './CategorySections'

const categories = [
  { id: 'lat', name: 'Laticínios', order: 3 },
  { id: 'mer', name: 'Mercearia', order: 0 },
  { id: 'pet', name: 'Pets', order: 7 },
]
const noop = { collapsed: [] as string[], onToggleCollapsed: () => undefined, hideBought: false }
const items = [
  { id: '1', name: 'pilha', categoryId: null, status: 'pending' },
  { id: '2', name: 'leite', categoryId: 'lat', status: 'pending' },
  { id: '3', name: 'arroz', categoryId: 'mer', status: 'pending' },
  { id: '4', name: 'orfão', categoryId: 'apagada', status: 'pending' },
]

describe('S-044 AC1: CategorySections', () => {
  it('renders one h2 per non-empty section in groupByCategory order, "Sem categoria" last', () => {
    render(
      <CategorySections
        items={items}
        categories={categories}
        renderItem={(i) => <li key={i.id}>{i.name}</li>}
        {...noop}
      />,
    )
    const headings = screen
      .getAllByRole('heading', { level: 2 })
      .map((h) => h.querySelector('span')!.textContent)
    expect(headings).toEqual(groupByCategory(items, categories).map((s) => s.name))
    expect(headings).toEqual(['Mercearia', 'Laticínios', 'Sem categoria'])
  })

  it('puts each item under its own section, alphabetically (S-104)', () => {
    render(
      <CategorySections
        items={items}
        categories={categories}
        renderItem={(i) => <li key={i.id}>{i.name}</li>}
        {...noop}
      />,
    )
    const none = screen.getByRole('region', { name: 'Sem categoria' })
    expect(Array.from(none.querySelectorAll('li')).map((l) => l.textContent)).toEqual([
      'orfão',
      'pilha',
    ])
  })

  it('renders nothing for an empty list', () => {
    const { container } = render(
      <CategorySections items={[]} categories={categories} renderItem={() => null} {...noop} />,
    )
    expect(container).toBeEmptyDOMElement()
  })
})

const withStatus = [
  { id: 'a', name: 'arroz', categoryId: 'mer', status: 'bought' },
  { id: 'b', name: 'feijão', categoryId: 'mer', status: 'pending' },
  { id: 'c', name: 'leite', categoryId: 'lat', status: 'bought' },
]
const paths = (el: HTMLElement) =>
  Array.from(el.querySelectorAll('path')).map((p) => p.getAttribute('d'))
const renderSecs = (props: Partial<typeof noop> = {}) =>
  render(
    <CategorySections
      items={withStatus}
      categories={categories}
      renderItem={(i) => <li key={i.id}>{i.name}</li>}
      {...noop}
      {...props}
    />,
  )

describe('S-059 AC1: collapsible header', () => {
  it('shows count, expand icon and aria-expanded; collapsed hides rows', () => {
    const onToggle = vi.fn()
    renderSecs({ collapsed: ['lat'], onToggleCollapsed: onToggle })
    const mer = screen.getByRole('button', { name: /Mercearia/ })
    expect(mer).toHaveTextContent('1/2')
    expect(mer).toHaveAttribute('aria-expanded', 'true')
    const listId = mer.getAttribute('aria-controls')
    expect(listId).toBeTruthy()
    expect(document.getElementById(listId!)).toContainElement(screen.getByText('arroz'))
    expect(paths(mer)).toContain(icons.expand_less)
    const lat = screen.getByRole('button', { name: /Laticínios/ })
    expect(lat).toHaveAttribute('aria-expanded', 'false')
    expect(paths(lat)).toContain(icons.expand_more)
    expect(screen.queryByText('leite')).toBeNull()
    expect(screen.getByText('arroz')).toBeInTheDocument()
    fireEvent.click(mer)
    expect(onToggle).toHaveBeenCalledWith('mer')
  })
})

describe('S-059 AC2: all in cart shows check', () => {
  it('only the fully bought category has the check icon', () => {
    renderSecs()
    expect(paths(screen.getByRole('button', { name: /Laticínios/ }))).toContain(icons.check)
    expect(paths(screen.getByRole('button', { name: /Mercearia/ }))).not.toContain(icons.check)
  })
})

describe('S-059 AC3: hide bought', () => {
  it('hides bought rows and shows the count line; all-bought keeps header + line', () => {
    renderSecs({ hideBought: true })
    expect(screen.queryByText('arroz')).toBeNull()
    expect(screen.getByText('feijão')).toBeInTheDocument()
    expect(screen.getAllByText(strings.market.hiddenRow(1))).toHaveLength(2)
    expect(screen.queryByText('leite')).toBeNull()
    expect(screen.getByRole('button', { name: /Laticínios/ })).toBeInTheDocument()
  })

  it('S-125 AC2: tapping the row reveals only that category', () => {
    renderSecs({ hideBought: true })
    fireEvent.click(screen.getAllByText(strings.market.hiddenRow(1))[0]!)
    expect(screen.getByText('arroz')).toBeInTheDocument()
    expect(screen.queryByText('leite')).toBeNull()
    expect(screen.getAllByText(strings.market.hiddenRow(1))).toHaveLength(1)
  })
})

describe('S-175: reversible reveal', () => {
  const three = [
    { id: 'a', name: 'arroz', categoryId: 'mer', status: 'bought' },
    { id: 'b', name: 'feijão', categoryId: 'mer', status: 'pending' },
    { id: 'c', name: 'leite', categoryId: 'lat', status: 'bought' },
    { id: 'd', name: 'iogurte', categoryId: 'lat', status: 'pending' },
  ]
  const ui = (hideBought: boolean) => (
    <CategorySections
      items={three}
      categories={categories}
      renderItem={(i) => <li key={i.id}>{i.name}</li>}
      {...noop}
      hideBought={hideBought}
    />
  )
  const order = (name: string) =>
    Array.from(screen.getByRole('region', { name }).querySelectorAll('li')).map((l) =>
      l.textContent?.trim(),
    )

  it('AC1-3: hide -> show -> hide, toggle sits between pending and checked, focus stays', () => {
    render(ui(true))
    expect(order('Mercearia')).toEqual(['feijão', strings.market.hiddenRow(1)])
    fireEvent.click(screen.getAllByText(strings.market.hiddenRow(1))[0]!)
    expect(order('Mercearia')).toEqual(['feijão', strings.market.hideRow, 'arroz'])
    const btn = screen.getByRole('button', { name: strings.market.hideRow })
    expect(btn).toHaveAttribute('aria-expanded', 'true')
    expect(btn).toHaveFocus()
    // other category unaffected
    expect(order('Laticínios')).toEqual(['iogurte', strings.market.hiddenRow(1)])
    fireEvent.click(btn)
    expect(order('Mercearia')).toEqual(['feijão', strings.market.hiddenRow(1)])
    const back = screen.getAllByRole('button', { name: strings.market.hiddenRow(1) })[0]!
    expect(back).toHaveAttribute('aria-expanded', 'false')
    expect(back).toHaveFocus()
  })

  it('AC4: no checked items -> no row, even revealed', () => {
    const { rerender } = render(ui(true))
    fireEvent.click(screen.getAllByText(strings.market.hiddenRow(1))[0]!)
    const none = three.map((i) => ({ ...i, status: 'pending' }))
    rerender(
      <CategorySections
        items={none}
        categories={categories}
        renderItem={(i) => <li key={i.id}>{i.name}</li>}
        {...noop}
        hideBought
      />,
    )
    expect(screen.queryByRole('button', { name: strings.market.hideRow })).toBeNull()
  })

  it('AC5/6: preference change resets reveal; shown preference has no row', () => {
    const { rerender } = render(ui(true))
    fireEvent.click(screen.getAllByText(strings.market.hiddenRow(1))[0]!)
    rerender(ui(false))
    expect(screen.queryByText(strings.market.hideRow)).toBeNull()
    expect(screen.queryByText(strings.market.hiddenRow(1))).toBeNull()
    rerender(ui(true))
    expect(screen.queryByText('arroz')).toBeNull()
    expect(screen.getAllByText(strings.market.hiddenRow(1))).toHaveLength(2)
  })
})
