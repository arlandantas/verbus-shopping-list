import { useState, type FormEvent } from 'react'
import { cancelWelcome, requestWelcome } from '../Welcome/welcomeSeen'
import { Button } from '@/components/m3/Button'
import { TextField } from '@/components/m3/TextField'
import { GroupLimitReached, createFamily } from '@/data/families'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { strings } from '@/strings/pt-BR'
import { PricesToggle } from './PricesToggle'
import { RecurringToggle } from './RecurringToggle'
import '../auth.css'

/** Create a group by name. First access relies on the snapshot to switch screens; otherwise `onCreated` runs. */
export function CreateForm({ onCreated }: { onCreated?: (familyId: string) => void }) {
  const t = strings.family
  const online = useOnlineStatus()
  const [name, setName] = useState('')
  const [recurring, setRecurring] = useState(true)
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
      <RecurringToggle checked={recurring} onChange={setRecurring} />
      <PricesToggle checked={prices} onChange={setPrices} />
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
