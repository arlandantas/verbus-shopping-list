import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { TagChip } from './TagChip'
import { TagPicker } from './TagPicker'

describe('S-148 AC1/AC5: TagChip', () => {
  it.each([
    ['urgent', 'Urgente'],
    ['essential', 'Essencial'],
    ['wish', 'Desejo'],
  ] as const)('%s shows its text', (tag, text) => {
    render(<TagChip tag={tag} />)
    expect(screen.getByText(text)).toBeInTheDocument()
  })
  it('S-148 AC5: css uses only M3 tokens (no raw colors)', () => {
    const css = readFileSync('src/components/tag-chip.css', 'utf8')
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgb\(|hsl\(/)
  })
})

describe('S-148 AC2: TagPicker', () => {
  it('radiogroup with four options, current one checked', () => {
    render(<TagPicker value="wish" onChange={vi.fn()} />)
    expect(screen.getByRole('radiogroup', { name: 'Etiqueta' })).toBeInTheDocument()
    expect(screen.getAllByRole('radio').map((r) => r.textContent)).toEqual([
      'Sem etiqueta',
      'Urgente',
      'Essencial',
      'Desejo',
    ])
    expect(screen.getByRole('radio', { name: 'Desejo' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Urgente' })).not.toBeChecked()
  })
  it('null checks "Sem etiqueta"; click reports the choice', () => {
    const onChange = vi.fn()
    render(<TagPicker value={null} onChange={onChange} />)
    expect(screen.getByRole('radio', { name: 'Sem etiqueta' })).toBeChecked()
    fireEvent.click(screen.getByRole('radio', { name: 'Urgente' }))
    expect(onChange).toHaveBeenCalledWith('urgent')
  })
  it('S-158 AC1: arrows, Home and End move and select', () => {
    const onChange = vi.fn()
    render(<TagPicker value="urgent" onChange={onChange} />)
    const r = (n: string) => screen.getByRole('radio', { name: n })
    expect(r('Urgente')).toHaveAttribute('tabindex', '0')
    expect(r('Desejo')).toHaveAttribute('tabindex', '-1')
    fireEvent.keyDown(r('Urgente'), { key: 'ArrowRight' })
    expect(onChange).toHaveBeenLastCalledWith('essential')
    expect(r('Essencial')).toHaveFocus()
    fireEvent.keyDown(r('Essencial'), { key: 'ArrowUp' })
    expect(onChange).toHaveBeenLastCalledWith('urgent')
    fireEvent.keyDown(r('Sem etiqueta'), { key: 'ArrowLeft' })
    expect(onChange).toHaveBeenLastCalledWith('wish')
    fireEvent.keyDown(r('Urgente'), { key: 'Home' })
    expect(onChange).toHaveBeenLastCalledWith(null)
    fireEvent.keyDown(r('Urgente'), { key: 'End' })
    expect(onChange).toHaveBeenLastCalledWith('wish')
  })
  it('S-158 AC2: legend has no inline style', () => {
    const { container } = render(<TagPicker value={null} onChange={vi.fn()} />)
    expect(container.querySelector('.tag-picker__legend')).not.toHaveAttribute('style')
  })
})
