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
})
