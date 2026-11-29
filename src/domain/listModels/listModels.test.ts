import { toNameKey } from '../nameKey'
import { churrasco } from './churrasco'
import { LIST_MODELS, CURRENT_MODEL, MASTER_CATEGORY_NAMES } from '.'
import { completo, essencial } from './master'

import { SPEC_COMPLETO, SPEC_ESSENCIAL } from './specFixture'

const counts = (m: { categories: { items: string[] }[] }) =>
  m.categories.reduce((n, c) => n + c.items.length, 0)

describe('S-131: list models', () => {
  it('AC1: Essencial has the 51 starred items in 13 categories', () => {
    expect(CURRENT_MODEL).toBe(essencial)
    expect(essencial.categories).toHaveLength(13)
    expect(essencial.categories.map(({ name, items }) => ({ name, items }))).toEqual(SPEC_ESSENCIAL)
    expect(counts(essencial)).toBe(51)
    expect(essencial.categories.map((c) => c.items.length)).toEqual([
      6, 6, 2, 1, 6, 1, 5, 3, 1, 1, 11, 4, 4,
    ])
    expect(essencial.categories[0]).toMatchObject({
      name: 'Grãos e massas',
      items: [
        'Arroz',
        'Feijão',
        'Macarrão',
        'Farinha de trigo',
        'Farinha de mandioca',
        'Flocão de milho (cuscuz)',
      ],
    })
    expect(essencial.categories.map((c) => c.name)).toEqual([
      'Grãos e massas',
      'Temperos e molhos',
      'Café da manhã e biscoitos',
      'Bebidas',
      'Limpeza',
      'Papel',
      'Higiene pessoal',
      'Bebê',
      'Pet',
      'Padaria',
      'Hortifrúti',
      'Açougue e peixaria',
      'Frios e laticínios',
    ])
  })

  it('AC2: Completo has 175 items in 17 categories and contains Essencial', () => {
    expect(completo.categories).toHaveLength(17)
    expect(completo.categories.map(({ name, items }) => ({ name, items }))).toEqual(SPEC_COMPLETO)
    expect(counts(completo)).toBe(175)
    expect(completo.categories.map((c) => c.name)).toEqual(MASTER_CATEGORY_NAMES)
    expect(completo.categories.map((c) => c.items.length)).toEqual([
      13, 19, 7, 10, 6, 7, 15, 5, 15, 5, 4, 6, 5, 29, 9, 13, 7,
    ])
    for (const c of essencial.categories) {
      const full = completo.categories.find((x) => x.name === c.name)
      for (const i of c.items) expect(full?.items).toContain(i)
    }
  })

  it('AC3: Churrasco has 34 items in 5 categories, shared names spelled the same', () => {
    expect(churrasco.categories.map((c) => c.name)).toEqual([
      'Carvão e descartáveis',
      'Bebidas',
      'Pães e acompanhamentos',
      'Vinagrete e salada',
      'Carnes',
    ])
    expect(counts(churrasco)).toBe(34)
    const master = new Map(
      completo.categories.flatMap((c) => c.items).map((i) => [toNameKey(i), i]),
    )
    for (const i of churrasco.categories.flatMap((c) => c.items)) {
      const m = master.get(toNameKey(i))
      if (m) expect(i).toBe(m)
    }
  })

  it.each(LIST_MODELS.map((m) => [m.id, m] as const))(
    'AC4: %s has no duplicates, names fit the limits, no empty category',
    (_, model) => {
      const items = model.categories.flatMap((c) => c.items.map(toNameKey))
      expect(new Set(items).size).toBe(items.length)
      const cats = model.categories.map((c) => toNameKey(c.name))
      expect(new Set(cats).size).toBe(cats.length)
      for (const c of model.categories) {
        expect(c.name.length).toBeLessThanOrEqual(40)
        expect(c.items.length).toBeGreaterThan(0)
        for (const i of c.items) expect(i.length).toBeLessThanOrEqual(80)
      }
    },
  )

  it('AC5: only Bebê and Pet start unchecked (never in Churrasco)', () => {
    for (const m of [essencial, completo])
      expect(m.categories.filter((c) => c.startUnchecked).map((c) => c.name)).toEqual([
        'Bebê',
        'Pet',
      ])
    expect(churrasco.categories.some((c) => c.startUnchecked)).toBe(false)
  })

  it('AC6: removed items appear in no model', () => {
    const removed = [
      'Massa de wrap',
      'Farinha láctea',
      'Frutas da estação',
      'Carne para feijão',
      'Sabonete íntimo',
      'Esmalte',
      'Máscara de hidratação',
      'Lustra-móveis',
    ].map(toNameKey)
    for (const m of LIST_MODELS)
      for (const i of m.categories.flatMap((c) => c.items))
        expect(removed).not.toContain(toNameKey(i))
  })
})
