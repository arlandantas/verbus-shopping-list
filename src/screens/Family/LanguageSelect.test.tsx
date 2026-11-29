import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { LanguageSelect } from './LanguageSelect'
import { getLocale, setLocale, strings } from '@/strings'

const setUserLocale = vi.hoisted(() => vi.fn(() => Promise.resolve()))
vi.mock('@/data/users', () => ({ setUserLocale }))
vi.mock('@/app/AuthProvider', () => ({ useAuth: () => ({ user: { uid: 'u1' } }) }))

afterEach(() => {
  localStorage.clear()
  setLocale('pt-BR')
  setUserLocale.mockClear()
  vi.unstubAllGlobals()
})

describe('S-153 language selector', () => {
  it('AC3: lists the options and opens with the profile value (Automático when null)', () => {
    const { rerender } = render(<LanguageSelect value={null} />)
    expect(screen.getByText('Sua conta')).toBeInTheDocument()
    const sel = screen.getByLabelText('Idioma') as HTMLSelectElement
    expect(Array.from(sel.options).map((o) => o.text)).toEqual([
      'Automático',
      'Português (Brasil)',
      'English',
      'Español',
    ])
    expect(sel.value).toBe('')
    rerender(<LanguageSelect value="en" />)
    expect(sel.value).toBe('en')
  })

  it('AC4/AC6: picking English applies at once, saves the profile (not awaited) and the cache', () => {
    setUserLocale.mockImplementation(() => new Promise<void>(() => undefined)) // offline: never resolves
    render(<LanguageSelect value={null} />)
    fireEvent.change(screen.getByLabelText('Idioma'), { target: { value: 'en' } })
    expect(getLocale()).toBe('en')
    expect(strings.family.account.title).toBe('Your account')
    expect(setUserLocale).toHaveBeenCalledWith('u1', 'en')
    expect(localStorage.getItem('ns-locale')).toBe('en')
  })

  it('AC4: Automático saves null, clears the cache and applies the browser language', () => {
    vi.stubGlobal('navigator', { languages: ['es-ES'] })
    localStorage.setItem('ns-locale', 'en')
    setLocale('en')
    render(<LanguageSelect value="en" />)
    fireEvent.change(screen.getByLabelText('Language'), { target: { value: '' } })
    expect(setUserLocale).toHaveBeenCalledWith('u1', null)
    expect(localStorage.getItem('ns-locale')).toBeNull()
    expect(getLocale()).toBe('es')
  })
})
