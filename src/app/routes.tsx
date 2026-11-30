import { useEffect, type ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { useLocation } from 'react-router'
import { useAuth } from '@/app/AuthProvider'
import { FamilyProvider, useFamily } from '@/app/FamilyProvider'
import { AppShell } from '@/app/AppShell'
import { LIST_PATH } from '@/app/paths'
import { isStandalone } from '@/pwa/installHint'
import { InstallHint } from '@/components/InstallHint'
import { CheckoutScreen } from '@/screens/Checkout/CheckoutScreen'
import { CategoriesScreen } from '@/screens/Categories/CategoriesScreen'
import { FamilyScreen } from '@/screens/Family/FamilyScreen'
import { CycleScreen } from '@/screens/History/CycleScreen'
import { HistoryScreen } from '@/screens/History/HistoryScreen'
import { SuggestScreen } from '@/screens/Suggest/SuggestScreen'
import { WelcomeGate } from '@/screens/Welcome/WelcomeGate'
import { WelcomeScreen } from '@/screens/Welcome/WelcomeScreen'
import { PantryScreen } from '@/screens/Pantry/PantryScreen'
import { ListScreen } from '@/screens/List/ListScreen'
import { LandingScreen } from '@/screens/Landing/LandingScreen'
import { LoginScreen } from '@/screens/Login/LoginScreen'
import { InviteScreen } from '@/screens/Invite/InviteScreen'
import { peekReturnTo, saveReturnTo } from '@/app/returnTo'
import { Loading } from '@/components/Loading'
import { strings } from '@/strings'

/** Signed out on an invite link: remember it, go log in (S-012). */
function InviteLoginRedirect(): ReactNode {
  const { pathname } = useLocation()
  useEffect(() => saveReturnTo(pathname), [pathname])
  return <Navigate to="/entrar" replace />
}

/** Signed-in landing after login: back to the stored invite, else the family guard decides. */
function AfterLogin({ fallback }: { fallback: string }): ReactNode {
  return <Navigate to={peekReturnTo() ?? fallback} replace />
}

/**
 * Signed-in `/` (ADR-0036): the installed app goes straight to the list; the browser shows the landing.
 * The standalone redirect is permanent: apps installed with the old `start_url: /` (and iOS, which never
 * rereads the manifest) must keep landing on the list.
 */
function HomeRoute(): ReactNode {
  const { user } = useAuth()
  if (isStandalone(window)) return <Navigate to={LIST_PATH} replace />
  const name = user?.displayName?.trim().split(/\s+/)[0]
  return <LandingScreen user={{ name: name || undefined }} />
}

/** Signed-in routes, guarded by family membership: no family -> only /grupo. */
function FamilyRoutes(): ReactNode {
  const family = useFamily()
  const { status } = family
  const historyOff = family.family?.historyEnabled === false
  if (status === 'loading') return <Loading />
  if (status === 'error')
    return (
      <main className="mx-auto flex max-w-sm flex-col gap-4 p-4">
        <p role="alert">{strings.loadError}</p>
        <button
          type="button"
          onClick={family.retry}
          className="min-h-12 w-full rounded bg-primary px-4 text-base font-medium text-on-primary"
        >
          {strings.retry}
        </button>
      </main>
    )
  return (
    <Routes key={family.family?.id}>
      <Route
        path="/entrar"
        element={<AfterLogin fallback={status === 'ready' ? LIST_PATH : '/grupo'} />}
      />
      <Route path="/" element={<HomeRoute />} />
      <Route path="/convite/:code" element={<InviteScreen />} />
      {status === 'ready' ? (
        <Route element={<AppShell />}>
          <Route
            path="/grupo"
            element={
              <WelcomeGate>
                <FamilyScreen />
              </WelcomeGate>
            }
          />
          <Route path="/boas-vindas" element={<WelcomeScreen />} />
          <Route path="/sugestao" element={<SuggestScreen />} />
          <Route path={LIST_PATH} element={<ListScreen />} />
          <Route path="/mercado" element={<Navigate to={LIST_PATH} replace />} />
          <Route
            path="/finalizar"
            element={historyOff ? <Navigate to={LIST_PATH} replace /> : <CheckoutScreen />}
          />
          <Route
            path="/historico"
            element={historyOff ? <Navigate to={LIST_PATH} replace /> : <HistoryScreen />}
          />
          <Route
            path="/historico/:cycle"
            element={historyOff ? <Navigate to={LIST_PATH} replace /> : <CycleScreen />}
          />
          <Route
            path="/despensa"
            element={
              family.family?.recurringEnabled === false ? (
                <Navigate to={LIST_PATH} replace />
              ) : (
                <PantryScreen />
              )
            }
          />
          <Route path="/categorias" element={<CategoriesScreen />} />
          <Route path="/item/:id" element={<Navigate to={LIST_PATH} replace />} />
        </Route>
      ) : (
        <Route
          path="/grupo"
          element={
            <>
              <InstallHint />
              <FamilyScreen />
            </>
          }
        />
      )}
      <Route path="/familia" element={<Navigate to="/grupo" replace />} />
      <Route
        path="*"
        element={<Navigate to={status === 'ready' ? LIST_PATH : '/grupo'} replace />}
      />
    </Routes>
  )
}

/** Auth-guarded routes (ADR-0005): /entrar, /grupo, / (list lands in later stories). */
export function AppRoutes(): ReactNode {
  const { status, user } = useAuth()
  if (status === 'loading') return <Loading />
  if (status === 'signedOut')
    return (
      <Routes>
        <Route path="/" element={<LandingScreen />} />
        <Route path="/entrar" element={<LoginScreen />} />
        <Route path="/convite/:code" element={<InviteLoginRedirect />} />
        <Route path="*" element={<Navigate to="/entrar" replace />} />
      </Routes>
    )
  return (
    <FamilyProvider key={user.uid}>
      <FamilyRoutes />
    </FamilyProvider>
  )
}
