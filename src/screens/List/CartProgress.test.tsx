import '@testing-library/jest-dom/vitest'
import { render, screen } from '@testing-library/react'
import { CartProgress } from './CartProgress'

const mk = (n: number, bought: number) =>
  Array.from({ length: n }, (_, i) => ({ status: i < bought ? 'bought' : 'pending' }))

describe('S-096 CartProgress', () => {
  it('AC2: no progressbar on an empty list', () => {
    render(<CartProgress items={[]} />)
    expect(screen.queryByRole('progressbar')).toBeNull()
  })
  it('AC3: ARIA values and visible text for 3 of 10', () => {
    render(<CartProgress items={mk(10, 3)} />)
    const bar = screen.getByRole('progressbar', { name: 'Itens no carrinho' })
    expect(bar).toHaveAttribute('aria-valuemin', '0')
    expect(bar).toHaveAttribute('aria-valuemax', '10')
    expect(bar).toHaveAttribute('aria-valuenow', '3')
    expect(bar).toHaveAttribute('aria-valuetext', '3 de 10 no carrinho')
    expect(screen.getByText('3 de 10 no carrinho')).toBeVisible()
  })
  it('AC4: all in cart shows "Tudo no carrinho" with now == max', () => {
    render(<CartProgress items={mk(4, 4)} />)
    const bar = screen.getByRole('progressbar')
    expect(screen.getByText('Tudo no carrinho')).toBeVisible()
    expect(bar).toHaveAttribute('aria-valuenow', '4')
    expect(bar).toHaveAttribute('aria-valuemax', '4')
  })
  it('AC5: re-render with a toggled item updates immediately', () => {
    const { rerender } = render(<CartProgress items={mk(5, 1)} />)
    rerender(<CartProgress items={mk(5, 2)} />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2')
  })
})
