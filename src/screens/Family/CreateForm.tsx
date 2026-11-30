import { useState, type FormEvent } from 'react'
import { cancelWelcome, requestWelcome } from '../Welcome/welcomeSeen'
import { Button } from '@/components/m3/Button'
import { TextField } from '@/components/m3/TextField'
import { GroupLimitReached, createFamily } from '@/data/families'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { strings } from '@/strings'
import { HistoryRow } from './HistoryToggle'
import { PricesToggle } from './PricesToggle'
import { RecurringToggle } from './RecurringToggle'
import '../auth.css'

/** Create a group by name. First access relies on the snapshot to switch screens; otherwise `onCreated` runs. */
export function CreateForm({ onCreated }: { onCreated?: (familyId: string) => void }) {
  const t = strings.family
  const online = useOnlineStatus()
  const [name, setName] = useState('')
  const [recurring, setRecurring] = useState(true)
  const [history, setHistory] = useState(true)
  const [prices, setPrices] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed || !online) return
    setBusy(true)
    setError(null)
    try {
      requestWelcome()
      const { familyId } = await createFamily(trimmed, {
        recurringEnabled: recurring,
        historyEnabled: history,
        pricesEnabled: prices,
      })
      onCreated?.(familyId)
    } catch (err) {
      cancelWelcome()
      setError(err instanceof GroupLimitReached ? strings.invite.groupLimit : t.createError)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={(e) => void onSubmit(e)} className="auth-form">
      <TextField
        label={t.nameLabel}
        name="familyName"
        maxLength={60}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
        <legend className="mb-2 p-0 font-medium">{t.features.title}</legend>
        <RecurringToggle checked={recurring} onChange={setRecurring} />
        <HistoryRow checked={history} onChange={setHistory} />
        <PricesToggle
          checked={prices && history}
          disabled={!history}
          note={history ? undefined : t.historyToggle.pricesNeedHistory}
          onChange={setPrices}
        />
      </fieldset>
      <p className="m-0 text-sm text-on-surface-variant">{t.features.createNote}</p>
      {!online && <p className="auth-warning">{t.offlineWarning}</p>}
      {error && (
        <p role="alert" className="auth-error">
          {error}
        </p>
      )}
      <Button type="submit" disabled={busy || !online || !name.trim()}>
        {busy ? t.creating : t.create}
      </Button>
    </form>
  )
}
