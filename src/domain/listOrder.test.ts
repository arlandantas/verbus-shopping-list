import { sortItems } from './listOrder'

const mkItem = (id: string, name: string, over: Record<string, unknown> = {}) => ({
  id,
  name,
  status: 'pending',
  tag: null as string | null,
  createdAt: new Date(2026, 0, Number(id)),
  ...over,
})
const items = [
  mkItem('1', 'leite', { tag: 'wish' }),
  mkItem('2', 'arroz', { status: 'bought' }),
  mkItem('3', 'pão', { tag: 'urgent' }),
  mkItem('4', 'café'),
  mkItem('5', 'ovo', { tag: 'urgent' }),
]
const names = (m: 'added' | 'alpha' | 'tag') => sortItems(items, m).map((i) => i.name)

describe('S-168 sortItems', () => {
  it('alpha: A-Z, bought last', () =>
    expect(names('alpha')).toEqual(['café', 'leite', 'ovo', 'pão', 'arroz']))
  it('added: creation order, bought last', () =>
    expect(names('added')).toEqual(['leite', 'pão', 'café', 'ovo', 'arroz']))
  it('tag: urgent, essential, wish, none; A-Z inside; bought last', () =>
    expect(names('tag')).toEqual(['ovo', 'pão', 'leite', 'café', 'arroz']))
  it('does not mutate the input', () => {
    const copy = [...items]
    sortItems(items, 'tag')
    expect(items).toEqual(copy)
  })
})
