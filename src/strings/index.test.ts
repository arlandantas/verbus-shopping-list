import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { getLocale, registerStrings, setLocale, strings, subscribeLocale } from '@/strings'
import * as live from '@/strings'

const ptBR = strings
const IMPORT = new RegExp(`strings/${'pt-BR'}['"]|from '\\./${'pt-BR'}'`)

describe('S-150 strings mechanism', () => {
  it('AC1: importers see the new object after setLocale (live binding)', () => {
    const fake = { ...ptBR, nav: { ...ptBR.nav } } as unknown as typeof ptBR
    registerStrings('en', fake)
    expect(live.strings).toBe(ptBR)
    setLocale('en')
    expect(live.strings).toBe(fake)
    expect(strings).toBe(fake)
    expect(getLocale()).toBe('en')
    setLocale('pt-BR')
    expect(strings).toBe(ptBR)
  })

  it('AC2: setLocale sets <html lang> and notifies subscribers', () => {
    const cb = vi.fn()
    const off = subscribeLocale(cb)
    setLocale('es')
    expect(document.documentElement.lang).toBe('es')
    expect(cb).toHaveBeenCalledTimes(1)
    off()
    setLocale('pt-BR')
    expect(cb).toHaveBeenCalledTimes(1)
  })

  it('AC1: unknown locale falls back to pt-BR dictionary', () => {
    setLocale('xx' as 'es')
    expect(strings).toBe(ptBR)
  })

  it('AC4: nothing in src/ imports strings/pt-BR except index.ts and its own test', () => {
    const offenders: string[] = []
    const walk = (dir: string) => {
      for (const f of readdirSync(dir)) {
        const p = join(dir, f)
        if (statSync(p).isDirectory()) walk(p)
        else if (/\.tsx?$/.test(f) && IMPORT.test(readFileSync(p, 'utf8'))) offenders.push(p)
      }
    }
    walk('src')
    expect(offenders.sort()).toEqual(['src/strings/index.ts', 'src/strings/pt-BR.test.ts'])
  })
})
