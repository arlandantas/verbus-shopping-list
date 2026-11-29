import { Dialog } from '@/components/m3/Dialog'
import { strings } from '@/strings/pt-BR'

type Props = {
  /** Display name of the member who inherits ownership; null when it does not apply. */
  heir: string | null
  lastMember: boolean
  onClose: () => void
  onConfirm: () => void
}

/** Confirmation for leaving the active group (ADR-0032). */
export function LeaveGroupDialog({ heir, lastMember, onClose, onConfirm }: Props) {
  const t = strings.family.leave
  return (
    <Dialog
      open
      variant="confirm"
      title={t.title}
      confirmLabel={t.confirm}
      cancelLabel={t.cancel}
      onClose={onClose}
      onConfirm={onConfirm}
    >
      {lastMember ? (
        <p>{t.lastMember}</p>
      ) : (
        <>
          <p>{t.others}</p>
          {heir !== null && <p>{t.ownerHandover(heir)}</p>}
        </>
      )}
    </Dialog>
  )
}
