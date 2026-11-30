import { LOCALE_NAMES, LOCALES, getDictionary, registeredLocales } from '@/strings'

const source = getDictionary('pt-BR')!

/** Values allowed to equal pt-BR (brand, symbols, identifiers, proper names). */
const SAME_AS_PT = new Set([
  'appTitle',
  'landing.brand',
  'landing.developerName',
  'landing.developerUrl',
  'landing.features.0.icon',
  'landing.features.1.icon',
  'landing.features.2.icon',
  'landing.features.3.icon',
  'landing.features.4.icon',
  'landing.features.5.icon',
  'install.androidFirefox.menu',
  'item.currencyPrefix',
  'history.noPrice',
  'suggest.count',
  'categories.suggestionChip',
  'suggest.modelOption',
  'family.invite.link',
  'checkout.total',
  'listPrefs.sortAlpha',
  'history.total',
])

/** es-only: Spanish cognates that legitimately equal pt-BR (S-152). */
const SAME_AS_PT_ES = new Set([
  'listPrefs.showTags',
  'listPrefs.sort',
  'listPrefs.sortTag',
  'tags.title',
  'family.account.language',
  'family.account.auto',
  'tags.label.urgent',
  'welcome.steps.2.title',
  'overlay.cancel',
  'overlay.confirm',
  'login.signOutCancel',
  'landing.inviteContinue',
  'landing.language',
  'landing.languageAuto',
  'landing.mockItems.0',
  'landing.mockItems.2',
  'landing.mockWho',
  'family.title',
  'family.leave.cancel',
  'family.rename.cancel',
  'family.invite.code',
  'family.invite.copyCode',
  'family.invite.rotateCancel',
  'install.action',
  'install.androidFirefox.add',
  'nav.label',
  'nav.list',
  'list.edit',
  'markedBy.by',
  'checkout.useMarket',
  'checkout.marketHelper',
  'history.monthsLabel',
  'history.purchasesTitle',
  'history.groupLabel',
  'history.byPurchase',
  'history.editFor',
  'history.purchaseInfo',
  'pantry.title',
  'pantry.link',
  'pantry.missing',
  'item.confirm',
  'item.cancel',
  'categories.cancel',
  'categories.confirm',
])

const SENTINELS = ['§A§', '§B§']
type Fn = (...a: unknown[]) => unknown

/** Flattens a dictionary into path -> leaf (string or function). */
function flatten(v: unknown, path = '', out = new Map<string, unknown>()) {
  if (typeof v === 'string' || typeof v === 'function') out.set(path, v)
  else if (v && typeof v === 'object')
    for (const [k, x] of Object.entries(v)) flatten(x, path ? `${path}.${k}` : k, out)
  return out
}

const used = (fn: Fn) => {
  const out = String(fn(...SENTINELS.slice(0, fn.length)))
  return SENTINELS.filter((s) => out.includes(s))
}

const srcLeaves = flatten(source)
const others = registeredLocales().filter((l) => l !== 'pt-BR')

describe('S-151 dictionary parity', () => {
  it('AC2: en is registered', () => {
    expect(others).toContain('en')
  })

  it('S-152 AC1: es is registered', () => {
    expect(others).toContain('es')
  })

  it('AC4: LOCALE_NAMES are fixed native names', () => {
    expect(LOCALE_NAMES).toEqual({ 'pt-BR': 'Português (Brasil)', en: 'English', es: 'Español' })
    expect(Object.keys(LOCALE_NAMES)).toEqual([...LOCALES])
  })

  describe.each(others)('%s', (locale) => {
    const leaves = flatten(getDictionary(locale))

    it('AC2: same keys as pt-BR across the whole tree', () => {
      const missing = [...srcLeaves.keys()].filter((k) => !leaves.has(k))
      const extra = [...leaves.keys()].filter((k) => !srcLeaves.has(k))
      expect({ missing, extra }).toEqual({ missing: [], extra: [] })
    })

    it('AC2: no empty strings; same kind (string/function) and arity', () => {
      const bad: string[] = []
      for (const [k, src] of srcLeaves) {
        const v = leaves.get(k)
        if (typeof v !== typeof src) bad.push(`${k}: kind`)
        else if (typeof v === 'string') {
          if (!v.trim()) bad.push(`${k}: empty`)
        } else if (typeof v === 'function') {
          const fn = v as Fn
          if (fn.length !== (src as Fn).length) bad.push(`${k}: arity`)
          if (!String(fn(...SENTINELS.slice(0, fn.length))).trim()) bad.push(`${k}: empty result`)
          if (!String(fn(...Array(fn.length).fill(1))).trim()) bad.push(`${k}: empty result (1)`)
        }
      }
      expect(bad).toEqual([])
    })

    it('AC2: templates interpolate the same arguments as pt-BR', () => {
      const bad = [...srcLeaves]
        .filter(([, s]) => typeof s === 'function')
        .filter(([k, s]) => {
          const v = leaves.get(k)
          return typeof v !== 'function' || used(v as Fn).join() !== used(s as Fn).join()
        })
        .map(([k]) => k)
      expect(bad).toEqual([])
    })

    it('AC2: brand name is kept wherever pt-BR mentions it', () => {
      const bad = [...srcLeaves]
        .filter(
          ([k, s]) =>
            (typeof s === 'string' ? s : String((s as Fn)('X', 1))).includes('Nosso Carrinho') && k,
        )
        .filter(([k]) => {
          const v = leaves.get(k)
          return !(typeof v === 'string' ? v : String((v as Fn)('X', 1))).includes('Nosso Carrinho')
        })
        .map(([k]) => k)
      expect(bad).toEqual([])
    })

    it('AC3: no value is identical to pt-BR except the explicit exceptions', () => {
      const same = [...srcLeaves]
        .filter(([k, s]) => {
          const v = leaves.get(k)
          if (typeof s === 'string') return v === s
          return typeof v === 'function' && String((v as Fn)('X', 1)) === String((s as Fn)('X', 1))
        })
        .map(([k]) => k)
        .filter((k) => !SAME_AS_PT.has(k) && !(locale === 'es' && SAME_AS_PT_ES.has(k)))
      expect(same).toEqual([])
    })
  })
})

describe('S-173a group feature texts', () => {
  const keys = [
    'family.recurring.explain',
    'family.historyToggle.explain',
    'family.prices.explain',
  ] as const

  describe.each(registeredLocales())('%s', (locale) => {
    const leaves = flatten(getDictionary(locale))

    it.each(keys)('S-173a AC2: %s is one sentence of at most 140 chars', (key) => {
      const text = String(leaves.get(key))
      expect(text.length).toBeLessThanOrEqual(140)
      expect(text.indexOf('.')).toBe(text.length - 1)
      expect(text.split('.').length - 1).toBe(1)
    })

    it('S-173a AC1: features block exists', () => {
      for (const k of ['title', 'createNote', 'groupNote'])
        expect(String(leaves.get(`family.features.${k}`)).length).toBeGreaterThan(0)
    })
  })
})
