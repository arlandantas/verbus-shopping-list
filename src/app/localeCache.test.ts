import { clearLocaleCache, initLocale, readLocaleCache, writeLocaleCache } from './localeCache'
import { getLocale, setLocale } from '@/strings'

afterEach(() => {
  localStorage.clear()
  setLocale('pt-BR')
  vi.unstubAllGlobals()
})

describe('S-153 AC5: device locale cache', () => {
  it('writes, reads and clears under ns-locale; ignores invalid values', () => {
    expect(readLocaleCache()).toBeNull()
    writeLocaleCache('en')
    expect(localStorage.getItem('ns-locale')).toBe('en')
    expect(readLocaleCache()).toBe('en')
    localStorage.setItem('ns-locale', 'fr')
    expect(readLocaleCache()).toBeNull()
    writeLocaleCache('es')
    clearLocaleCache()
    expect(localStorage.getItem('ns-locale')).toBeNull()
  })

  it('initLocale: cache beats browser; browser when no cache; unsupported -> pt-BR', () => {
    vi.stubGlobal('navigator', { languages: ['es-MX'] })
    initLocale()
    expect(getLocale()).toBe('es')
    writeLocaleCache('en')
    initLocale()
    expect(getLocale()).toBe('en')
    clearLocaleCache()
    vi.stubGlobal('navigator', { languages: ['fr-FR'] })
    initLocale()
    expect(getLocale()).toBe('pt-BR')
  })
})
