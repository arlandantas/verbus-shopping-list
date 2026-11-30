import { Outlet } from 'react-router'
import { NavigationBar, type NavDestination } from '@/components/m3/NavigationBar'
import { useFamily } from '@/app/FamilyProvider'
import { LIST_PATH } from '@/app/paths'
import { InstallHint } from '@/components/InstallHint'
import { strings } from '@/strings'

function destinations(recurringEnabled: boolean, historyEnabled: boolean): NavDestination[] {
  const pantryTab: NavDestination = { to: '/despensa', label: strings.pantry.link, icon: 'kitchen' }
  return [
    { to: LIST_PATH, label: strings.nav.list, icon: 'checklist', also: ['/finalizar', '/item'] },
    ...(recurringEnabled ? [pantryTab] : []),
    ...(historyEnabled
      ? [{ to: '/historico', label: strings.history.link, icon: 'history' } as NavDestination]
      : []),
    { to: '/grupo', label: strings.family.title, icon: 'group', also: ['/categorias'] },
  ]
}

/** Layout route for screens with a ready family: fixed bottom tabs (ADR-0019). */
export function AppShell() {
  const { family } = useFamily()
  return (
    <div className="app-shell">
      <div className="app-shell__content">
        <InstallHint />
        <Outlet />
      </div>
      <div className="app-shell__nav">
        <NavigationBar
          label={strings.nav.label}
          destinations={destinations(
            family?.recurringEnabled !== false,
            family?.historyEnabled !== false,
          )}
        />
      </div>
    </div>
  )
}
