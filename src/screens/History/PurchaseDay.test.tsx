import '@testing-library/jest-dom/vitest'
import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { LocaleBoundary } from '@/app/LocaleBoundary'
import { setLocale } from '@/strings'
import { formatPurchaseDay } from './PurchaseCards'

const d = new Date(2026, 10, 14)
afterEach(() => act(() => setLocale('pt-BR')))

describe('S-154 AC2: purchase day header follows the locale', () => {
  it('pt-BR unchanged, en and es localized', () => {
    expect(formatPurchaseDay(d)).toBe('sáb, 14 de nov')
    setLocale('en')
    expect(formatPurchaseDay(d)).toBe('Sat, Nov 14')
    setLocale('es')
    expect(formatPurchaseDay(d)).toMatch(/^sáb,? 14 (de )?nov/)
  })
})

describe('S-154 AC5: switching language remounts with new dates', () => {
  it('re-renders the date', () => {
    const Day = () => <p>{formatPurchaseDay(d)}</p>
    render(
      <LocaleBoundary>
        <Day />
      </LocaleBoundary>,
    )
    expect(screen.getByText('sáb, 14 de nov')).toBeInTheDocument()
    act(() => setLocale('en'))
    expect(screen.getByText('Sat, Nov 14')).toBeInTheDocument()
  })
})
