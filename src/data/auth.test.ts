import { onAuthStateChanged, signOut as fbSignOut } from 'firebase/auth'
import { authErrorMessage, isSessionDead, watchAuth } from '@/data/auth'
import { devStrings, strings } from '@/strings'

vi.mock('@/data/firebase', () => ({ auth: {}, db: {} }))
vi.mock('firebase/auth', () => ({
  onAuthStateChanged: vi.fn(),
  signOut: vi.fn(() => Promise.resolve()),
}))
vi.mock('@/data/users', () => ({ ensureUserProfile: vi.fn(() => Promise.resolve()) }))

describe('authErrorMessage', () => {
  it('S-010 AC4: maps auth codes to pt-BR and hides unknown/English text', () => {
    expect(authErrorMessage({ code: 'auth/invalid-credential' })).toBe(
      strings.authErrors['auth/invalid-credential'],
    )
    expect(authErrorMessage({ code: 'auth/weird', message: 'Firebase: Error' })).toBe(
      strings.authErrors.unknown,
    )
    expect(authErrorMessage(new Error('boom'))).toBe(strings.authErrors.unknown)
  })

  describe('emulator mode network errors', () => {
    afterEach(() => vi.unstubAllEnvs())
    const netErr = { code: 'auth/network-request-failed' }

    it('shows the "emulator not found" hint when the emulator is on', () => {
      vi.stubEnv('VITE_USE_EMULATOR', 'true')
      expect(authErrorMessage(netErr)).toBe(devStrings.emulatorNotFound)
      expect(authErrorMessage({ code: 'auth/invalid-credential' })).toBe(
        strings.authErrors['auth/invalid-credential'],
      )
    })

    it('keeps the generic offline message outside emulator mode', () => {
      vi.stubEnv('VITE_USE_EMULATOR', 'false')
      expect(authErrorMessage(netErr)).toBe(strings.authErrors['auth/network-request-failed'])
    })
  })
})

describe('isSessionDead', () => {
  const failing = (code: string) => ({ getIdToken: () => Promise.reject({ code }) })

  it.each([
    'auth/invalid-refresh-token',
    'auth/user-token-expired',
    'auth/invalid-user-token',
    'auth/user-not-found',
    'auth/user-disabled',
    'auth/id-token-revoked',
  ])('stale session: %s means the session is dead', async (code) => {
    expect(await isSessionDead(failing(code))).toBe(true)
  })

  it('offline: network-request-failed keeps the cached session (ADR-0004)', async () => {
    expect(await isSessionDead(failing('auth/network-request-failed'))).toBe(false)
  })

  it('a hanging token refresh times out and keeps the session', async () => {
    expect(await isSessionDead({ getIdToken: () => new Promise(() => undefined) }, 20)).toBe(false)
  })

  it('a working token keeps the session', async () => {
    expect(await isSessionDead({ getIdToken: () => Promise.resolve('t') })).toBe(false)
  })
})

describe('watchAuth with a dead session', () => {
  it('S-159 AC5: signs out and reports null', async () => {
    let listener: (u: unknown) => void = () => undefined
    vi.mocked(onAuthStateChanged).mockImplementation(((_a: unknown, l: (u: unknown) => void) => {
      listener = l
      return () => undefined
    }) as never)
    const cb = vi.fn()
    watchAuth(cb)
    listener({
      uid: 'u1',
      displayName: 'A',
      email: 'a@x.test',
      getIdToken: () => Promise.reject({ code: 'auth/invalid-user-token' }),
    })
    await vi.waitFor(() => expect(cb).toHaveBeenCalledWith(null))
    expect(fbSignOut).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledTimes(1)
  })
})
