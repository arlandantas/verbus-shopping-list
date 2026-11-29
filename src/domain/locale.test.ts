import { resolveLocale } from '@/domain/locale'

describe('S-150 AC3: resolveLocale', () => {
  it.each([
    ['en', null, ['pt-BR'], 'en'],
    [null, 'es', ['en'], 'es'],
    [null, null, ['fr-FR', 'es-AR'], 'es'],
    [null, null, ['de'], 'pt-BR'],
    [null, null, [], 'pt-BR'],
    [null, null, ['pt-PT'], 'pt-BR'],
    ['xx', 'yy', ['en-US'], 'en'],
    [undefined, 'fr', ['de'], 'pt-BR'],
    ['es', 'en', ['pt'], 'es'],
  ])('(%s, %s, %j) -> %s', (p, c, nav, want) => {
    expect(resolveLocale(p, c, nav)).toBe(want)
  })
})
