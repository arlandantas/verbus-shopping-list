import { useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from '@/app/AuthProvider'
import { useFamily } from '@/app/FamilyProvider'
import { LIST_PATH } from '@/app/paths'
import { signOut } from '@/data/auth'
import { leaveGroup } from '@/data/leaveGroup'
import { removeMember } from '@/data/removeMember'
import { MAX_GROUPS_PER_USER, setPricesEnabled, setRecurringEnabled } from '@/data/families'
import { Dialog } from '@/components/m3/Dialog'
import { Button } from '@/components/m3/Button'
import { Snackbar } from '@/components/m3/Snackbar'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { Icon } from '@/components/m3/Icon'
import { IconButton } from '@/components/m3/IconButton'
import { ListItem } from '@/components/m3/ListItem'
import { TopAppBar } from '@/components/m3/TopAppBar'
import { useMemberNames } from '@/hooks/useMemberNames'
import { Loading } from '@/components/Loading'
import { strings } from '@/strings'
import { fireAndForget } from '@/data/writeErrors'
import { HistoryToggle } from './HistoryToggle'
import { PricesToggle } from './PricesToggle'
import { RecurringToggle } from './RecurringToggle'
import { RenameGroup } from './RenameGroup'
import { InviteCard } from './InviteCard'
import { GroupRow } from './GroupRow'
import { LanguageSelect } from './LanguageSelect'
import { LeaveGroupDialog } from './LeaveGroupDialog'
import { RemoveMemberDialog } from './RemoveMemberDialog'
import { CreateForm } from './CreateForm'
import { JoinForm } from './JoinForm'
import { WELCOME_ROUTE } from '../Welcome/welcomeSeen'
import '../auth.css'

/** Oldest remaining member: who inherits ownership when `uid` leaves (ADR-0032). */
const heirId = (members: string[], uid: string | undefined) => members.filter((m) => m !== uid)[0]

export function FamilyScreen() {
  const family = useFamily()
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const atLimit = family.groups.length >= MAX_GROUPS_PER_USER
  const done = (id: string) => {
    family.setActiveGroup(id)
    void navigate(WELCOME_ROUTE)
  }
  const [action, setAction] = useState<'create' | 'join' | null>(() => {
    const a = (location.state as { action?: unknown } | null)?.action
    return a === 'create' || a === 'join' ? a : null
  })
  const [showMembers, setShowMembers] = useState(false)
  // One object per opened dialog, so a late onClosed of an earlier (cancelled) dialog can't sign out.
  const [confirmOut, setConfirmOut] = useState<object | null>(null)
  const confirmed = useRef(new WeakSet<object>())
  const [confirmLeave, setConfirmLeave] = useState(false)
  const [removing, setRemoving] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const online = useOnlineStatus()
  const t = strings.family
  const names = useMemberNames(family.status === 'ready' ? family.family.id : undefined)

  async function confirmLeaveGroup() {
    if (family.status !== 'ready') return
    const id = family.family.id
    setConfirmLeave(false)
    try {
      await leaveGroup(id)
      family.forgetGroup(id)
    } catch {
      setToast(t.leave.error)
    }
  }

  async function confirmRemove() {
    if (family.status !== 'ready' || removing === null) return
    const target = removing
    setRemoving(null)
    try {
      await removeMember(family.family.id, target)
    } catch {
      setToast(t.leave.remove.error)
    }
  }

  const isOwner = family.status === 'ready' && family.family.ownerId === user?.uid
  let body
  if (family.status === 'loading') {
    body = <Loading />
  } else if (family.status === 'ready') {
    body = (
      <>
        <Button icon="shopping_cart" onClick={() => void navigate(LIST_PATH)}>
          {t.goToList}
        </Button>
        <GroupRow
          icon="group"
          title={t.members(family.family.members.length)}
          expanded={showMembers}
          onClick={() => setShowMembers(!showMembers)}
          trailing={<Icon name={showMembers ? 'expand_less' : 'expand_more'} />}
        />
        {showMembers && (
          <ul aria-label={t.membersSection} className="family-list">
            {family.family.members.map((uid) => (
              <ListItem
                key={uid}
                leading={<Icon name="group" />}
                headline={names?.[uid] || t.memberFallback}
                trailing={
                  isOwner && uid !== user?.uid ? (
                    <IconButton
                      icon="close"
                      label={t.leave.remove.action(names?.[uid] || t.memberFallback)}
                      disabled={!online}
                      onClick={() => setRemoving(uid)}
                    />
                  ) : undefined
                }
              />
            ))}
          </ul>
        )}
        <GroupRow
          icon="category"
          title={strings.categories.link}
          to="/categorias"
          trailing={<Icon name="chevron_right" />}
        />
        {family.family.ownerId === user?.uid && (
          <RenameGroup
            familyId={family.family.id}
            inviteCode={family.family.inviteCode}
            name={family.family.name}
          />
        )}
        <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
          <legend className="mb-2 p-0 font-medium">{t.features.title}</legend>
          <RecurringToggle
            checked={family.family.recurringEnabled}
            onChange={(v) => fireAndForget(setRecurringEnabled(family.family.id, v))}
          />
          <HistoryToggle familyId={family.family.id} checked={family.family.historyEnabled} />
          <PricesToggle
            checked={family.family.pricesEnabled && family.family.historyEnabled}
            disabled={!family.family.historyEnabled}
            note={family.family.historyEnabled ? undefined : t.historyToggle.pricesNeedHistory}
            onChange={(v) => fireAndForget(setPricesEnabled(family.family.id, v))}
          />
        </fieldset>
        <p className="m-0 text-sm text-on-surface-variant">{t.features.groupNote}</p>
        <InviteCard
          familyId={family.family.id}
          code={family.family.inviteCode}
          familyName={family.family.name}
        />
        {atLimit && (
          <p role="alert" className="auth-error">
            {strings.invite.groupLimit}
          </p>
        )}
        <div className="flex flex-col gap-2">
          <Button
            variant="tonal"
            disabled={atLimit}
            onClick={() => setAction(action === 'create' ? null : 'create')}
          >
            {strings.groups.createNew}
          </Button>
          <Button
            variant="tonal"
            disabled={atLimit}
            onClick={() => setAction(action === 'join' ? null : 'join')}
          >
            {strings.groups.joinAnother}
          </Button>
        </div>
        <Button variant="text" disabled={!online} onClick={() => setConfirmLeave(true)}>
          {t.leave.row}
        </Button>
        {!online && <p className="auth-intro">{t.leave.offline}</p>}
        {!atLimit && action === 'create' && <CreateForm onCreated={done} />}
        {!atLimit && action === 'join' && <JoinForm onJoined={done} />}
      </>
    )
  } else {
    body = (
      <>
        <p className="auth-intro">{strings.landing.heroSubtitle}</p>
        <CreateForm />
        <JoinForm />
      </>
    )
  }

  return (
    <main className="mx-auto max-w-sm">
      <TopAppBar
        title={family.status === 'ready' ? family.family.name : t.title}
        actions={
          <IconButton
            icon="logout"
            label={strings.login.signOut}
            onClick={() => setConfirmOut({})}
          />
        }
      />
      <div className="flex flex-col gap-4 p-4">
        {body}
        {family.status !== 'loading' && <LanguageSelect value={family.locale} />}
      </div>
      {confirmLeave && family.status === 'ready' && (
        <LeaveGroupDialog
          lastMember={family.family.members.length <= 1}
          heir={
            family.family.ownerId === user?.uid && family.family.members.length > 1
              ? names?.[heirId(family.family.members, user?.uid)] || t.memberFallback
              : null
          }
          onClose={() => setConfirmLeave(false)}
          onConfirm={() => void confirmLeaveGroup()}
        />
      )}
      {removing !== null && (
        <RemoveMemberDialog
          name={names?.[removing] || t.memberFallback}
          onClose={() => setRemoving(null)}
          onConfirm={() => void confirmRemove()}
        />
      )}
      {toast && <Snackbar message={toast} onDismiss={() => setToast(null)} />}
      {confirmOut && (
        <Dialog
          open
          variant="confirm"
          title={strings.login.signOutTitle}
          confirmLabel={strings.login.signOut}
          cancelLabel={strings.login.signOutCancel}
          onClose={() => setConfirmOut(null)}
          onClosed={() => {
            if (confirmed.current.has(confirmOut)) void signOut()
          }}
          onConfirm={() => {
            confirmed.current.add(confirmOut)
            setConfirmOut(null)
          }}
        >
          {strings.login.signOutNote}
        </Dialog>
      )}
    </main>
  )
}
