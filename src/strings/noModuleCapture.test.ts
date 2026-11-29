import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'

/**
 * Guard (ADR-0039): `strings` is a live binding, so reading it at module level
 * freezes the old locale. Every use must sit inside a function/component.
 * No exceptions: src/strings/ itself (the definition) is the only skipped dir.
 */
const isFn = (n: ts.Node) =>
  ts.isFunctionLike(n) || ts.isClassStaticBlockDeclaration(n) || ts.isMethodDeclaration(n)

function moduleLevelUses(file: string): string[] {
  const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true)
  const hits: string[] = []
  const visit = (n: ts.Node, inFn: boolean) => {
    if (ts.isImportDeclaration(n)) return
    if (ts.isIdentifier(n) && n.text === 'strings' && !inFn) {
      const parent = n.parent
      const isProp = ts.isPropertyAccessExpression(parent) && parent.name === n
      if (!isProp) {
        const { line } = sf.getLineAndCharacterOfPosition(n.getStart())
        hits.push(`${file}:${line + 1}`)
      }
    }
    n.forEachChild((c) => visit(c, inFn || isFn(n)))
  }
  visit(sf, false)
  return hits
}

describe('S-150: strings are read at render time', () => {
  it('no non-test file under src/ uses `strings` at module level', () => {
    const hits: string[] = []
    const walk = (dir: string) => {
      for (const f of readdirSync(dir)) {
        const p = join(dir, f)
        if (statSync(p).isDirectory()) {
          if (p !== join('src', 'strings')) walk(p)
        } else if (/\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f)) hits.push(...moduleLevelUses(p))
      }
    }
    walk('src')
    expect(hits).toEqual([])
  })
})
