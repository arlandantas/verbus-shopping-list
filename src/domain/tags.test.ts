import { readFileSync } from 'node:fs'
import { ITEM_TAGS, parseItemTag } from './tags'

describe('S-147 AC1: ITEM_TAGS matches firestore.rules', () => {
  it('the `tag in [...]` list equals ITEM_TAGS', () => {
    const rules = readFileSync('firestore.rules', 'utf8')
    const m = /d\.tag in \[([^\]]*)\]/.exec(rules)
    expect(m).not.toBeNull()
    const list = m![1]!.split(',').map((s) => s.trim().replace(/^'|'$/g, ''))
    expect(list).toEqual([...ITEM_TAGS])
  })
})

describe('S-147 AC2: parseItemTag', () => {
  it('known values pass; unknown or absent become null', () => {
    for (const t of ITEM_TAGS) expect(parseItemTag(t)).toBe(t)
    for (const v of [undefined, null, 'URGENT', 'x', 1, ['urgent']])
      expect(parseItemTag(v)).toBeNull()
  })
})
