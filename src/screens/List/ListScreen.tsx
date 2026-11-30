import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '@/app/AuthProvider'
import { useFamily } from '@/app/FamilyProvider'
import { Snackbar } from '@/components/m3/Snackbar'
import { Button } from '@/components/m3/Button'
import { Dialog } from '@/components/m3/Dialog'
import { TopAppBar } from '@/components/m3/TopAppBar'
import { CategorySections } from '@/components/CategorySections'
import { EditItemSheet } from '@/components/EditItemSheet'
import { IconButton } from '@/components/m3/IconButton'
import { useLocalPref } from '@/hooks/useLocalPref'
import { useCategories } from '@/hooks/useCategories'
import { useMemberNames } from '@/hooks/useMemberNames'
import type { CatalogEntry, Item } from '@/data/converters'
import { addItem, addItems, setItemStatus, toggleItemStatus } from '@/data/items'
import { toNameKey } from '@/domain/nameKey'
import { parseItemText, type ParsedItem } from '@/domain/itemText'
import type { PasteResult, PasteRow } from '@/domain/pasteList'
import { strings } from '@/strings'
import { GroupSwitcher } from './GroupSwitcher'
import { AddItemBar } from './AddItemBar'
import { CartProgress } from './CartProgress'
import { ItemRow } from './ItemRow'
import { ListPrefsSheet } from './ListPrefsSheet'
import { PasteListSheet } from './PasteListSheet'
import { useCatalog } from './useCatalog'
import { useCheckHint } from './useCheckHint'
import { useItems } from './useItems'
import { useListPrefs, useWakeLock } from './useListPrefs'

const isStrings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === 'string')

export function ListScreen() {
  const navigate = useNavigate()
  const { family, groups } = useFamily()
  const familyId = family?.id ?? ''
  const items = useItems(familyId)
  const catalog = useCatalog(familyId)
  const categories = useCategories(family?.id)
  const names = useMemberNames(family?.id)
  const uid = useAuth().user?.uid
  const addRef = useRef<HTMLInputElement>(null)
  const [switching, setSwitching] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [undo, setUndo] = useState<{ itemId: string; key: number } | null>(null)
  const [pasted, setPasted] = useState<PasteResult | null>(null)
  const [added, setAdded] = useState<{ count: number; key: number } | null>(null)
  const [collapsed, setCollapsed] = useLocalPref<string[]>('verbus.ui.collapsed', [], isStrings)
  const prefs = useListPrefs()
  const [prefsOpen, setPrefsOpen] = useState(false)
  useWakeLock(prefs.keepAwake)
  const hint = useCheckHint(familyId, items)
  const hideBought = !prefs.showChecked
  const pendingKeys = useMemo(
    () => new Set((items ?? []).filter((i) => i.status === 'pending').map((i) => i.nameKey)),
    [items],
  )
  if (!family) return null
  const editing = items?.find((i) => i.id === editingId)

  const onAdd = (text: string) => {
    const parsed = parseItemText(text)
    if (!parsed) return
    const known = catalog.find((e) => e.nameKey === toNameKey(parsed.name))
    addItem(familyId, known ? { ...parsed, recurring: known.recurring } : parsed)
  }
  const onPick = (entry: CatalogEntry, typed: ParsedItem | null) => {
    addItem(familyId, {
      name: entry.name,
      quantity: typed?.quantity ?? entry.quantity,
      unit: typed?.unit ?? entry.unit,
      categoryId: entry.categoryId,
      recurring: entry.recurring,
    })
  }
  const onConfirmPaste = (rows: PasteRow[]) => {
    addItems(
      familyId,
      rows.map(({ name, quantity, unit, categoryId, recurring }) => ({
        name,
        quantity,
        unit,
        categoryId,
        ...(recurring === undefined ? {} : { recurring }),
      })),
    )
    setPasted(null)
    setAdded({ count: rows.length, key: Date.now() + Math.random() })
  }
  const onToggle = (item: Item) => {
    toggleItemStatus(familyId, item)
    if (item.status === 'pending') {
      setUndo({ itemId: item.id, key: Date.now() + Math.random() })
      hint.onChecked()
      if (prefs.vibrate) {
        try {
          navigator.vibrate(15)
        } catch {
          // vibration is a nicety; never block checking an item
        }
      }
    } else setUndo(null)
  }
  const list = items ?? []
  const done = list.filter((i) => i.status === 'bought').length

  return (
    <main className="mx-auto max-w-md">
      <TopAppBar
        title={family.name}
        titleLabel={strings.groups.switchLabel}
        onTitleClick={groups.length > 1 ? () => setSwitching(true) : undefined}
        actions={
          <IconButton
            icon="settings"
            label={strings.listPrefs.open}
            aria-haspopup="dialog"
            onClick={() => setPrefsOpen(true)}
          />
        }
      />
      <CartProgress
        items={list}
        showTrack={prefs.showProgress}
        onFinish={() => navigate('/finalizar')}
      />
      {list.length > 0 && done === list.length && (
        <p className="px-4 pb-2 text-on-surface-variant">{strings.market.allDone}</p>
      )}
      <AddItemBar
        onAdd={onAdd}
        catalog={catalog}
        pendingKeys={pendingKeys}
        onPick={onPick}
        onPasteList={setPasted}
        inputRef={addRef}
      />
      {items?.length === 0 && (
        <div className="p-4">
          <p>{strings.list.empty}</p>
          <Button onClick={() => addRef.current?.focus()}>{strings.list.emptyAction}</Button>
        </div>
      )}
      {items && categories && (
        <CategorySections
          key={`${hideBought}${prefs.groupByCategory}`}
          grouped={prefs.groupByCategory}
          sort={prefs.sort}
          items={items}
          categories={categories}
          collapsed={collapsed}
          hideBought={hideBought}
          onToggleCollapsed={(id) =>
            setCollapsed(
              collapsed.includes(id) ? collapsed.filter((c) => c !== id) : [...collapsed, id],
            )
          }
          renderItem={(item) => (
            <ItemRow
              key={item.id}
              item={item}
              onToggle={onToggle}
              onEdit={(i) => setEditingId(i.id)}
              names={names}
              uid={uid}
              showTags={prefs.showTags}
              showQuantities={prefs.showQuantities}
            />
          )}
        />
      )}
      {undo && (
        <Snackbar
          key={undo.key}
          message={strings.list.addedToCart}
          actionLabel={strings.list.undo}
          onAction={() => setItemStatus(familyId, undo.itemId, 'pending')}
          onDismiss={() => setUndo(null)}
        />
      )}
      {added && (
        <Snackbar
          key={added.key}
          message={strings.list.paste.added(added.count)}
          onDismiss={() => setAdded(null)}
        />
      )}
      {pasted && categories && (
        <PasteListSheet
          rows={pasted.rows}
          truncated={pasted.truncated}
          categories={categories}
          onConfirm={onConfirmPaste}
          onClose={() => setPasted(null)}
        />
      )}
      <Dialog
        open={hint.open}
        title={strings.checkHint.title}
        onClose={hint.close}
        actions={
          <Button variant="text" onClick={hint.close}>
            {strings.checkHint.ok}
          </Button>
        }
      >
        <p>{strings.checkHint.body}</p>
      </Dialog>
      {prefsOpen && <ListPrefsSheet prefs={prefs} onClose={() => setPrefsOpen(false)} />}
      {switching && <GroupSwitcher onClose={() => setSwitching(false)} />}
      {editing && categories && (
        <EditItemSheet
          familyId={familyId}
          item={editing}
          categories={categories}
          onClose={() => setEditingId(null)}
        />
      )}
    </main>
  )
}
