import { Dialog } from '@/components/m3/Dialog'
import { strings } from '@/strings/pt-BR'

type Props = { name: string; onClose: () => void; onConfirm: () => void }

/** Owner confirms removing a member; suggests rotating the invite afterwards (S-130). */
export function RemoveMemberDialog({ name, onClose, onConfirm }: Props) {
  const t = strings.family.leave
  return (
    <Dialog
      open
      variant="confirm"
      title={t.remove.title(name)}
      confirmLabel={t.remove.confirm}
      cancelLabel={t.cancel}
      onClose={onClose}
      onConfirm={onConfirm}
    >
      <p>{t.remove.note}</p>
      <p>{t.remove.rotateHint}</p>
    </Dialog>
  )
}
