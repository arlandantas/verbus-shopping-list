import { useState } from 'react'
import type { Item } from '@/data/converters'
import { concludeItem, restoreItem } from '@/data/conclude'
import { setItemStatus, toggleItemStatus } from '@/data/items'
import { strings } from '@/strings'
import type { useCheckHint } from './useCheckHint'

type Undo = { key: number; message: string; onAction: () => void }

/**
 * Checking an item on the list. History on: toggles pending/bought (ADR-0012). History off:
 * completes the item at once and the snackbar restores it from the in-memory copy (ADR-0040).
 */
export function useCheckItem(
  familyId: string,
  historyEnabled: boolean,
  vibrate: boolean,
  hint: ReturnType<typeof useCheckHint>,
) {
  const [undo, setUndo] = useState<Undo | null>(null)
  const key = () => Date.now() + Math.random()

  const onToggle = (item: Item) => {
    if (!historyEnabled) {
      concludeItem(familyId, item)
      setUndo({
        key: key(),
        message: strings.historyOff.concluded(item.name),
        onAction: () => restoreItem(familyId, item),
      })
      return
    }
    toggleItemStatus(familyId, item)
    if (item.status !== 'pending') return setUndo(null)
    setUndo({
      key: key(),
      message: strings.list.addedToCart,
      onAction: () => setItemStatus(familyId, item.id, 'pending'),
    })
    hint.onChecked()
    if (vibrate) {
      try {
        navigator.vibrate(15)
      } catch {
        // vibration is a nicety; never block checking an item
      }
    }
  }
  return { onToggle, undo, dismissUndo: () => setUndo(null) }
}
