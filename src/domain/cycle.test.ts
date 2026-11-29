import { afterEach, describe, expect, it } from 'vitest'
import { setLocale } from '@/strings'
import { cycleOf, formatCycle, isCycle } from './cycle'

describe('S-035 AC1: cycle', () => {
  it('uses the local date', () => {
    expect(cycleOf(new Date(2026, 10, 1, 0, 30))).toBe('2026-11')
    expect(cycleOf(new Date(2026, 0, 31, 23, 59))).toBe('2026-01')
  })

  it('formats in pt-BR', () => {
    expect(formatCycle('2026-11')).toBe('novembro de 2026')
    expect(formatCycle('2026-03')).toBe('março de 2026')
  })

  it('validates the ADR-0012 pattern', () => {
    expect(isCycle('2026-11')).toBe(true)
    expect(isCycle('2026-12')).toBe(true)
    expect(isCycle('2026-00')).toBe(false)
    expect(isCycle('2026-13')).toBe(false)
    expect(isCycle('26-11')).toBe(false)
    expect(isCycle('2026-11-01')).toBe(false)
  })
})

describe('S-154 AC1: formatCycle follows the active locale', () => {
  afterEach(() => setLocale('pt-BR'))
  const d = new Date(2026, 10, 1)
  it('en and es match Intl; pt-BR unchanged', () => {
    setLocale('en')
    expect(formatCycle('2026-11')).toBe(
      new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(d),
    )
    expect(formatCycle('2026-11')).toBe('November 2026')
    setLocale('es')
    expect(formatCycle('2026-11')).toBe(
      new Intl.DateTimeFormat('es', { month: 'long', year: 'numeric' }).format(d),
    )
    expect(formatCycle('2026-11')).toMatch(/^noviembre/)
    setLocale('pt-BR')
    expect(formatCycle('2026-11')).toBe('novembro de 2026')
  })
})
