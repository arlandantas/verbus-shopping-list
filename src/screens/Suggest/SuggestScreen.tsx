import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useAuth } from '@/app/AuthProvider'
import { useFamily } from '@/app/FamilyProvider'
import { LIST_PATH } from '@/app/paths'
import { Button } from '@/components/m3/Button'
import { Checkbox } from '@/components/m3/Checkbox'
import { CollapsibleSection } from '@/components/m3/CollapsibleSection'
import { addSuggestedItems, readGroupSnapshot, type GroupSnapshot } from '@/data/suggested'
import { Chip } from '@/components/m3/Chip'
import { LIST_MODELS, type ListModel } from '@/domain/listModels'
import { strings } from '@/strings/pt-BR'
import { isSuggestHandled, markSuggestHandled } from '../Welcome/welcomeSeen'

const initialMarked = (m: ListModel) =>
  new Set(m.categories.filter((c) => !c.startUnchecked).flatMap((c) => c.items))
const size = (m: ListModel) => m.categories.reduce((n, c) => n + c.items.length, 0)

/** /sugestao — offered once to who created (or joined an empty) group; skipped when the group already has items (S-111). */
export function SuggestScreen() {
  const { user } = useAuth()
  const family = useFamily()
  const navigate = useNavigate()
  const uid = user?.uid
  const groupId = family.family?.id
  const [handled] = useState(() => !uid || !groupId || isSuggestHandled(uid, groupId))
  const [snap, setSnap] = useState<GroupSnapshot | null>(null)
  const [skip, setSkip] = useState(false)
  const [modelId, setModelId] = useState(LIST_MODELS[0]!.id)
  const model = LIST_MODELS.find((m) => m.id === modelId)!
  const [marked, setMarked] = useState<Set<string>>(() => initialMarked(LIST_MODELS[0]!))
  const [open, setOpen] = useState<Set<string>>(() => new Set())

  useEffect(() => {
    if (handled || !groupId) return
    let live = true
    readGroupSnapshot(groupId).then(
      (s) => live && (s.hasItems ? setSkip(true) : setSnap(s)),
      () => live && setSkip(true),
    )
    return () => {
      live = false
    }
  }, [handled, groupId])

  if (handled || skip || !uid || !groupId) return <Navigate to={LIST_PATH} replace />
  if (!snap) return <p className="p-4">{strings.loading}</p>

  const t = strings.suggest
  const leave = () => {
    markSuggestHandled(uid, groupId)
    void navigate(LIST_PATH, { replace: true })
  }
  const pick = (m: ListModel) => {
    setModelId(m.id)
    setMarked(initialMarked(m))
    setOpen(new Set())
  }
  const flip = (set: Set<string>, key: string) => {
    const next = new Set(set)
    if (!next.delete(key)) next.add(key)
    return next
  }
  const setAll = (names: string[], on: boolean) =>
    setMarked((prev) => {
      const next = new Set(prev)
      for (const n of names) {
        if (on) next.add(n)
        else next.delete(n)
      }
      return next
    })

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col gap-3 pb-4">
      <header className="px-4 pt-4">
        <h1 className="m-0 text-2xl font-medium">{t.title}</h1>
        <p className="m-0 pt-2">{t.intro}</p>
      </header>
      <div className="px-4">
        <ul className="m3-chips" aria-label={t.modelsLabel}>
          {LIST_MODELS.map((m) => (
            <li key={m.id}>
              <Chip aria-pressed={m.id === modelId} onClick={() => pick(m)}>
                {t.modelOption(m.name, size(m))}
              </Chip>
            </li>
          ))}
        </ul>
        <p className="m-0 pt-2 text-sm">{t.models[model.id as keyof typeof t.models]}</p>
      </div>
      <div className="flex-1">
        {model.categories.map((c) => {
          const count = c.items.filter((i) => marked.has(i)).length
          const all = count === c.items.length
          return (
            <CollapsibleSection
              key={c.name}
              title={c.name}
              count={t.count(count, c.items.length)}
              open={open.has(c.name)}
              onToggle={() => setOpen((o) => flip(o, c.name))}
              done={all}
            >
              <li>
                <Checkbox
                  label={t.markAll(c.name)}
                  checked={all}
                  onChange={() => setAll(c.items, !all)}
                />
              </li>
              {c.items.map((name) => (
                <li key={name}>
                  <Checkbox
                    label={name}
                    checked={marked.has(name)}
                    onChange={() => setMarked((m) => flip(m, name))}
                  />
                </li>
              ))}
            </CollapsibleSection>
          )
        })}
      </div>
      <div className="sticky bottom-[var(--app-bottom-inset,0px)] flex gap-2 bg-surface p-4">
        <Button variant="outlined" onClick={leave}>
          {t.empty}
        </Button>
        <Button
          disabled={marked.size === 0}
          onClick={() => {
            addSuggestedItems(groupId, model, marked, snap.categories)
            leave()
          }}
        >
          {t.add(marked.size)}
        </Button>
      </div>
    </main>
  )
}
