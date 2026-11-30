import '@testing-library/jest-dom/vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { AppRoutes } from '@/app/routes'
import { LIST_PATH } from '@/app/paths'

const fam = vi.hoisted(() => ({
  status: 'none' as string,
  auth: 'signedIn' as string,
  off: false,
  historyOff: false,
  name: 'Ana Souza' as string | null,
}))
vi.mock('@/app/AuthProvider', () => ({
  useAuth: () => ({ status: fam.auth, user: { uid: 'u', displayName: fam.name } }),
}))
vi.mock('@/app/FamilyProvider', () => ({
  FamilyProvider: ({ children }: { children: React.ReactNode }) => children,
  useFamily: () => ({
    status: fam.status,
    family: fam.off
      ? { id: 'f', recurringEnabled: false }
      : fam.historyOff
        ? { id: 'f', recurringEnabled: true, historyEnabled: false }
        : null,
  }),
}))
vi.mock('@/data/auth', () => ({}))
vi.mock('@/data/families', () => ({}))
vi.mock('@/screens/Family/FamilyScreen', () => ({ FamilyScreen: () => <p>familia</p> }))
vi.mock('@/screens/Invite/InviteScreen', () => ({ InviteScreen: () => <p>convite</p> }))
vi.mock('@/screens/List/ListScreen', () => ({ ListScreen: () => <p>lista</p> }))
vi.mock('@/screens/Suggest/SuggestScreen', () => ({ SuggestScreen: () => null }))
vi.mock('@/screens/Pantry/PantryScreen', () => ({ PantryScreen: () => null }))
vi.mock('@/screens/Checkout/CheckoutScreen', () => ({ CheckoutScreen: () => null }))
vi.mock('@/screens/Categories/CategoriesScreen', () => ({ CategoriesScreen: () => null }))
vi.mock('@/screens/History/HistoryScreen', () => ({ HistoryScreen: () => null }))
vi.mock('@/screens/History/CycleScreen', () => ({ CycleScreen: () => null }))
vi.mock('@/screens/Login/LoginScreen', () => ({ LoginScreen: () => null }))
vi.mock('@/screens/Landing/LandingScreen', () => ({
  LandingScreen: ({ user }: { user?: { name?: string } }) => (
    <p>landing:{user ? (user.name ?? '(sem nome)') : 'visitante'}</p>
  ),
}))

const standalone = (on: boolean) =>
  vi.stubGlobal('matchMedia', () => ({ matches: on }) as MediaQueryList)

function Where() {
  return <output data-testid="where">{useLocation().pathname}</output>
}
const at = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
      <Where />
    </MemoryRouter>,
  )
const where = () => screen.getByTestId('where').textContent

const nav = () => screen.queryByRole('navigation', { name: 'Principal' })

describe('AppRoutes shell', () => {
  it.each(['/grupo', '/convite/ABCD2345', '/entrar'])(
    'S-053 AC2: no tabs without a ready family (%s)',
    (path) => {
      fam.status = 'none'
      fam.auth = 'signedIn'
      render(
        <MemoryRouter initialEntries={[path]}>
          <AppRoutes />
        </MemoryRouter>,
      )
      expect(nav()).toBeNull()
    },
  )

  it('S-053 AC1: tabs on /grupo and / with a ready family', () => {
    fam.status = 'ready'
    fam.auth = 'signedIn'
    for (const path of ['/grupo', LIST_PATH]) {
      const { unmount } = render(
        <MemoryRouter initialEntries={[path]}>
          <AppRoutes />
        </MemoryRouter>,
      )
      expect(nav()).toBeInTheDocument()
      unmount()
    }
  })

  it('S-053 AC2: invite link keeps no tabs even with a ready family', () => {
    fam.status = 'ready'
    render(
      <MemoryRouter initialEntries={['/convite/ABCD2345']}>
        <AppRoutes />
      </MemoryRouter>,
    )
    expect(screen.getByText('convite')).toBeInTheDocument()
    expect(nav()).toBeNull()
  })

  it('S-144 AC1: /lista renders the list with the Lista tab active', () => {
    fam.status = 'ready'
    fam.auth = 'signedIn'
    at('/lista')
    expect(screen.getByText('lista')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Lista/ })).toHaveAttribute('aria-current', 'page')
  })

  it.each(['/mercado', '/item/x', '/qualquer', '/despensa'])(
    'S-144 AC1: %s ends in /lista',
    (path) => {
      fam.status = 'ready'
      fam.auth = 'signedIn'
      fam.off = path === '/despensa'
      at(path)
      fam.off = false
      expect(where()).toBe('/lista')
    },
  )

  it.each(['/historico', '/historico/2026-11', '/finalizar'])(
    'S-171 AC4: %s redirects to /lista when the history is off',
    (path) => {
      fam.status = 'ready'
      fam.auth = 'signedIn'
      fam.historyOff = true
      at(path)
      fam.historyOff = false
      expect(where()).toBe('/lista')
    },
  )

  it('S-144 AC2: no group -> /lista ends in /grupo; signed out -> /entrar', () => {
    fam.status = 'none'
    fam.auth = 'signedIn'
    const { unmount } = at('/lista')
    expect(where()).toBe('/grupo')
    unmount()
    fam.auth = 'signedOut'
    at('/lista')
    expect(where()).toBe('/entrar')
  })

  it('S-144 AC4: /entrar signed in goes to /lista (ready) or /grupo', () => {
    fam.auth = 'signedIn'
    fam.status = 'ready'
    const { unmount } = at('/entrar')
    expect(where()).toBe('/lista')
    unmount()
    fam.status = 'none'
    at('/entrar')
    expect(where()).toBe('/grupo')
  })

  describe('S-145 / signed in', () => {
    afterEach(() => vi.unstubAllGlobals())

    it.each(['ready', 'none'])('AC1: standalone / ends in the list or /grupo (%s)', (status) => {
      fam.auth = 'signedIn'
      fam.status = status
      standalone(true)
      at('/')
      expect(where()).toBe(status === 'ready' ? '/lista' : '/grupo')
    })

    it('AC2: browser / shows the signed-in landing with the first name, no tabs', () => {
      fam.auth = 'signedIn'
      fam.status = 'ready'
      standalone(false)
      at('/')
      expect(where()).toBe('/')
      expect(screen.getByText('landing:Ana')).toBeInTheDocument()
      expect(nav()).toBeNull()
    })

    it('AC2: no display name -> landing without a name', () => {
      fam.auth = 'signedIn'
      fam.status = 'ready'
      fam.name = null
      standalone(false)
      at('/')
      fam.name = 'Ana Souza'
      expect(screen.getByText('landing:(sem nome)')).toBeInTheDocument()
    })

    it('AC3: visitor / shows the plain landing', () => {
      fam.auth = 'signedOut'
      at('/')
      expect(screen.getByText('landing:visitante')).toBeInTheDocument()
    })
  })
})
